import os

from dotenv import load_dotenv
from openai import OpenAI

load_dotenv()

DEEPSEEK_API_KEY = os.getenv("DEEPSEEK_API_KEY")
DEEPSEEK_BASE_URL = os.getenv("DEEPSEEK_BASE_URL", "https://api.deepseek.com")
DEEPSEEK_MODEL = os.getenv("DEEPSEEK_MODEL", "deepseek-v4-flash")


def get_client() -> OpenAI:
    """
    创建 DeepSeek 客户端。
    DeepSeek API 兼容 OpenAI SDK 调用方式。
    """
    if not DEEPSEEK_API_KEY:
        raise RuntimeError("未配置 DEEPSEEK_API_KEY，请检查 .env 文件。")

    return OpenAI(
        api_key=DEEPSEEK_API_KEY,
        base_url=DEEPSEEK_BASE_URL
    )


def polish_message(original_message: str) -> str:
    """
    AI 辅助润色消息：
    保留原意，使表达更清楚、礼貌、适合人际通信。
    """
    client = get_client()

    response = client.chat.completions.create(
        model=DEEPSEEK_MODEL,
        messages=[
            {
                "role": "system",
                "content": (
                    "你是一个安全通信系统中的AI辅助写作模块。"
                    "你的任务是将用户原始消息润色得更清楚、礼貌、自然，"
                    "但必须严格保留原意，不得添加用户没有表达的新事实。"
                    "只输出润色后的消息正文，不要解释，不要加引号，不要使用Markdown。"
                )
            },
            {
                "role": "user",
                "content": original_message
            }
        ],
        temperature=0.4,
        max_tokens=300
    )

    result = response.choices[0].message.content

    if not result:
        raise RuntimeError("DeepSeek 未返回润色结果。")

    return result.strip()


def generate_agent_message(task_instruction: str) -> str:
    """
    AI 代理自动生成一条发送给 Bob 的消息。
    """
    client = get_client()

    response = client.chat.completions.create(
        model=DEEPSEEK_MODEL,
        messages=[
            {
                "role": "system",
                "content": (
                    "你是一个可以代表用户自动发送消息的AI Agent。"
                    "请根据用户给出的任务意图，生成一条适合直接发给 Bob 的简洁消息。"
                    "消息要自然、清楚、像即时通信中的真实文本。"
                    "只输出要发送的消息正文，不要解释，不要加引号，不要使用Markdown。"
                )
            },
            {
                "role": "user",
                "content": task_instruction
            }
        ],
        temperature=0.6,
        max_tokens=300
    )

    result = response.choices[0].message.content

    if not result:
        raise RuntimeError("DeepSeek 未返回 Agent 消息。")

    return result.strip()