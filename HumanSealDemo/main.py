from datetime import datetime
import base64
import json
from pathlib import Path

from fastapi import FastAPI, Request, HTTPException
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from pydantic import BaseModel

from cryptography.exceptions import InvalidSignature
from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric.ed25519 import (
    Ed25519PrivateKey,
    Ed25519PublicKey
)

from deepseek_service import polish_message, generate_agent_message

app = FastAPI()

app.mount("/static", StaticFiles(directory="static"), name="static")
templates = Jinja2Templates(directory="templates")


# =========================
# 1. 数字签名密钥初始化
# =========================

KEY_DIR = Path("keys")
PRIVATE_KEY_PATH = KEY_DIR / "private_key.pem"
PUBLIC_KEY_PATH = KEY_DIR / "public_key.pem"


def load_or_create_keys():
    KEY_DIR.mkdir(exist_ok=True)

    if PRIVATE_KEY_PATH.exists() and PUBLIC_KEY_PATH.exists():
        private_key = serialization.load_pem_private_key(
            PRIVATE_KEY_PATH.read_bytes(),
            password=None
        )

        public_key = serialization.load_pem_public_key(
            PUBLIC_KEY_PATH.read_bytes()
        )

        return private_key, public_key

    private_key = Ed25519PrivateKey.generate()
    public_key = private_key.public_key()

    private_key_pem = private_key.private_bytes(
        encoding=serialization.Encoding.PEM,
        format=serialization.PrivateFormat.PKCS8,
        encryption_algorithm=serialization.NoEncryption()
    )

    public_key_pem = public_key.public_bytes(
        encoding=serialization.Encoding.PEM,
        format=serialization.PublicFormat.SubjectPublicKeyInfo
    )

    PRIVATE_KEY_PATH.write_bytes(private_key_pem)
    PUBLIC_KEY_PATH.write_bytes(public_key_pem)

    return private_key, public_key


PRIVATE_KEY, PUBLIC_KEY = load_or_create_keys()


# =========================
# 2. 请求体定义
# =========================

class MessageRequest(BaseModel):
    message: str
    mode: str


class VerifyRequest(BaseModel):
    message: str
    mode: str
    timestamp: str
    signature: str


class AIPolishRequest(BaseModel):
    message: str


class AIAgentRequest(BaseModel):
    task: str


# =========================
# 3. 签名辅助函数
# =========================

def build_signed_content(message: str, mode: str, timestamp: str) -> bytes:
    payload = {
        "message": message,
        "mode": mode,
        "timestamp": timestamp
    }

    canonical_text = json.dumps(
        payload,
        ensure_ascii=False,
        sort_keys=True
    )

    return canonical_text.encode("utf-8")


def sign_message(message: str, mode: str, timestamp: str) -> str:
    signed_content = build_signed_content(message, mode, timestamp)
    signature_bytes = PRIVATE_KEY.sign(signed_content)

    return base64.b64encode(signature_bytes).decode("utf-8")


def verify_signature(
    message: str,
    mode: str,
    timestamp: str,
    signature: str
) -> bool:
    signed_content = build_signed_content(message, mode, timestamp)

    try:
        signature_bytes = base64.b64decode(signature)
        PUBLIC_KEY.verify(signature_bytes, signed_content)
        return True
    except (InvalidSignature, ValueError):
        return False


# =========================
# 4. 页面路由
# =========================

@app.get("/", response_class=HTMLResponse)
def home(request: Request):
    return templates.TemplateResponse(
        request=request,
        name="index.html",
        context={}
    )


# =========================
# 5. 原有发送消息接口
# =========================

@app.post("/api/send")
def send_message(data: MessageRequest):
    message = data.message.strip()

    if not message:
        raise HTTPException(status_code=400, detail="消息不能为空")

    mode_config = {
        "human": {
            "mode_name": "Human-Sent",
            "security_label": "Human Verified",
            "trust_level": "High Trust",
            "badge_class": "badge-human",
            "description": "该消息由用户本人输入，并经过人工确认后发送。"
        },
        "ai_approved": {
            "mode_name": "AI-Assisted, Human-Approved",
            "security_label": "AI Assisted + Human Approved",
            "trust_level": "Medium-High Trust",
            "badge_class": "badge-ai",
            "description": "该消息由 AI 辅助生成，并经过人类明确确认后发送。"
        },
        "agent": {
            "mode_name": "Agent-Autonomous",
            "security_label": "Autonomous Agent Message",
            "trust_level": "Low Trust",
            "badge_class": "badge-agent",
            "description": "该消息由 AI 代理自动生成并发送，未经过逐条人工确认。"
        }
    }

    if data.mode not in mode_config:
        raise HTTPException(status_code=400, detail="未知的发送模式")

    selected_mode = mode_config[data.mode]
    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    signature = sign_message(
        message=message,
        mode=data.mode,
        timestamp=timestamp
    )

    return {
        "success": True,
        "message": message,
        "mode": data.mode,
        "mode_name": selected_mode["mode_name"],
        "security_label": selected_mode["security_label"],
        "trust_level": selected_mode["trust_level"],
        "badge_class": selected_mode["badge_class"],
        "description": selected_mode["description"],
        "timestamp": timestamp,
        "signature": signature,
        "signature_valid": True,
        "integrity_status": "Message Intact"
    }


# =========================
# 6. 数字签名验证接口
# =========================

@app.post("/api/verify")
def verify_message(data: VerifyRequest):
    is_valid = verify_signature(
        message=data.message,
        mode=data.mode,
        timestamp=data.timestamp,
        signature=data.signature
    )

    if is_valid:
        return {
            "success": True,
            "signature_valid": True,
            "verify_label": "Digital Signature Verified",
            "integrity_status": "Message Intact",
            "verify_description": "签名验证通过，说明消息内容与发送时完全一致。"
        }

    return {
        "success": True,
        "signature_valid": False,
        "verify_label": "Digital Signature Verification Failed",
        "integrity_status": "Message Tampered",
        "verify_description": "签名验证失败，说明消息内容、发送模式或时间戳至少有一项被篡改。"
    }


# =========================
# 7. DeepSeek：AI辅助润色接口
# =========================

@app.post("/api/ai/polish")
def ai_polish(data: AIPolishRequest):
    original_message = data.message.strip()

    if not original_message:
        raise HTTPException(status_code=400, detail="请输入需要 AI 辅助优化的原始消息")

    try:
        polished_message = polish_message(original_message)
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"DeepSeek 润色调用失败：{str(exc)}"
        )

    return {
        "success": True,
        "original_message": original_message,
        "polished_message": polished_message
    }


# =========================
# 8. DeepSeek：AI代理自动生成接口
# =========================

@app.post("/api/ai/agent-generate")
def ai_agent_generate(data: AIAgentRequest):
    task = data.task.strip()

    if not task:
        raise HTTPException(status_code=400, detail="请输入 AI 代理要执行的任务意图")

    try:
        agent_message = generate_agent_message(task)
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=f"DeepSeek Agent 调用失败：{str(exc)}"
        )

    return {
        "success": True,
        "task": task,
        "agent_message": agent_message
    }