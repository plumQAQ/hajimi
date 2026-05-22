const messageInput = document.getElementById("messageInput");
const receivePanel = document.getElementById("receivePanel");

const humanSendBtn = document.getElementById("humanSendBtn");
const aiApprovedBtn = document.getElementById("aiApprovedBtn");
const agentSendBtn = document.getElementById("agentSendBtn");

let latestSignedMessage = null;


humanSendBtn.addEventListener("click", () => {
    const message = messageInput.value.trim();

    if (!message) {
        alert("请先输入要发送的消息！");
        return;
    }

    sendSignedMessage(message, "human");
});


aiApprovedBtn.addEventListener("click", async () => {
    const originalMessage = messageInput.value.trim();

    if (!originalMessage) {
        alert("请先输入希望 AI 辅助优化的原始消息！");
        return;
    }

    showGlobalLoading("DeepSeek 正在辅助润色消息...");

    try {
        const response = await fetch("/api/ai/polish", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                message: originalMessage
            })
        });

        const data = await response.json();

        hideGlobalLoading();

        if (!response.ok) {
            throw new Error(data.detail || "AI 润色失败");
        }

        showAIConfirmModal(
            data.original_message,
            data.polished_message
        );

    } catch (error) {
        hideGlobalLoading();
        alert(error.message);
    }
});


agentSendBtn.addEventListener("click", async () => {
    const task = messageInput.value.trim();

    if (!task) {
        alert("请输入希望 AI 代理执行的任务意图！");
        return;
    }

    showGlobalLoading("DeepSeek Agent 正在自动生成并准备发送消息...");

    try {
        const response = await fetch("/api/ai/agent-generate", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                task: task
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "AI Agent 生成失败");
        }

        hideGlobalLoading();

        // AI Agent 生成后自动发送，不再进行人工确认
        await sendSignedMessage(data.agent_message, "agent");

    } catch (error) {
        hideGlobalLoading();
        alert(error.message);
    }
});


async function sendSignedMessage(message, mode) {
    receivePanel.classList.add("active");
    receivePanel.innerHTML = `
        <p class="loading-title">Sending message...</p>
        <p class="loading-desc">正在生成消息安全标签与数字签名</p>
    `;

    try {
        const response = await fetch("/api/send", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                message: message,
                mode: mode
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "发送失败");
        }

        latestSignedMessage = data;
        renderReceivedMessage(data);

    } catch (error) {
        receivePanel.innerHTML = `
            <p class="error-title">Send Failed</p>
            <p class="error-desc">${escapeHtml(error.message)}</p>
        `;
    }
}


function renderReceivedMessage(data) {
    receivePanel.classList.add("active");

    receivePanel.innerHTML = `
        <div class="message-card">
            <div class="message-top">
                <span class="security-badge ${data.badge_class}">
                    ${escapeHtml(data.security_label)}
                </span>
                <span class="timestamp">
                    ${escapeHtml(data.timestamp)}
                </span>
            </div>

            <div class="received-message">
                ${escapeHtml(data.message)}
            </div>

            <div class="message-detail">
                <strong>发送模式：</strong>
                ${escapeHtml(data.mode_name)}
            </div>

            <div class="message-detail">
                <strong>可信等级：</strong>
                ${escapeHtml(data.trust_level)}
            </div>

            <div class="signature-row success-signature">
                <strong>数字签名：</strong>
                Digital Signature Verified
            </div>

            <div class="signature-row success-signature">
                <strong>完整性状态：</strong>
                Message Intact
            </div>

            <div class="message-description">
                ${escapeHtml(data.description)}
            </div>

            <div class="verify-button-group">
                <button class="verify-btn normal-verify-btn" onclick="verifyOriginalMessage()">
                    验证原始消息
                </button>

                <button class="verify-btn tamper-verify-btn" onclick="simulateTamperedMessage()">
                    模拟攻击者篡改消息
                </button>
            </div>

            <div id="verifyResultBox"></div>
        </div>
    `;
}


async function verifyOriginalMessage() {
    if (!latestSignedMessage) {
        alert("当前没有可验证的消息。");
        return;
    }

    const verifyResultBox = document.getElementById("verifyResultBox");
    verifyResultBox.innerHTML = `
        <div class="verify-loading">
            正在验证原始消息的数字签名...
        </div>
    `;

    const result = await requestVerification({
        message: latestSignedMessage.message,
        mode: latestSignedMessage.mode,
        timestamp: latestSignedMessage.timestamp,
        signature: latestSignedMessage.signature
    });

    renderVerificationResult(result, latestSignedMessage.message, false);
}


async function simulateTamperedMessage() {
    if (!latestSignedMessage) {
        alert("当前没有可验证的消息。");
        return;
    }

    const verifyResultBox = document.getElementById("verifyResultBox");
    const tamperedMessage = latestSignedMessage.message + " [Tampered by attacker]";

    verifyResultBox.innerHTML = `
        <div class="verify-loading">
            正在使用原始签名验证被篡改后的消息...
        </div>
    `;

    const result = await requestVerification({
        message: tamperedMessage,
        mode: latestSignedMessage.mode,
        timestamp: latestSignedMessage.timestamp,
        signature: latestSignedMessage.signature
    });

    renderVerificationResult(result, tamperedMessage, true);
}


async function requestVerification(payload) {
    try {
        const response = await fetch("/api/verify", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(payload)
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "验证失败");
        }

        return data;

    } catch (error) {
        return {
            signature_valid: false,
            verify_label: "Verification Request Failed",
            integrity_status: "Unknown",
            verify_description: error.message
        };
    }
}


function renderVerificationResult(result, checkedMessage, isTamperedDemo) {
    const verifyResultBox = document.getElementById("verifyResultBox");

    if (result.signature_valid) {
        verifyResultBox.innerHTML = `
            <div class="verify-result-card verify-pass">
                <h4>${escapeHtml(result.verify_label)}</h4>
                <p><strong>验证内容：</strong>${escapeHtml(checkedMessage)}</p>
                <p><strong>完整性状态：</strong>${escapeHtml(result.integrity_status)}</p>
                <p>${escapeHtml(result.verify_description)}</p>
            </div>
        `;
    } else {
        verifyResultBox.innerHTML = `
            <div class="verify-result-card verify-fail">
                <h4>${escapeHtml(result.verify_label)}</h4>
                ${isTamperedDemo ? `
                    <p><strong>攻击者修改后的内容：</strong>${escapeHtml(checkedMessage)}</p>
                ` : `
                    <p><strong>验证内容：</strong>${escapeHtml(checkedMessage)}</p>
                `}
                <p><strong>完整性状态：</strong>${escapeHtml(result.integrity_status)}</p>
                <p>${escapeHtml(result.verify_description)}</p>
            </div>
        `;
    }
}


/* =========================
   AI 人工确认弹窗
========================= */

function showAIConfirmModal(originalMessage, polishedMessage) {
    const modalHtml = `
        <div id="aiModalOverlay" class="ai-modal-overlay">
            <div class="ai-modal">
                <h2>AI 辅助结果待人工确认</h2>
                <p class="ai-modal-subtitle">
                    HumanSeal 要求：AI 可以辅助生成，但发送前必须由人类确认。
                </p>

                <div class="ai-compare-block">
                    <h3>原始输入</h3>
                    <div class="ai-text-box">
                        ${escapeHtml(originalMessage)}
                    </div>
                </div>

                <div class="ai-compare-block">
                    <h3>DeepSeek 优化后的消息</h3>
                    <div class="ai-text-box polished-box">
                        ${escapeHtml(polishedMessage)}
                    </div>
                </div>

                <div class="ai-modal-actions">
                    <button class="modal-cancel-btn" onclick="closeAIConfirmModal()">
                        取消
                    </button>
                    <button class="modal-confirm-btn" onclick="confirmAISend()">
                        人工确认并发送
                    </button>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML("beforeend", modalHtml);

    window.pendingAIPolishedMessage = polishedMessage;
}


function closeAIConfirmModal() {
    const modal = document.getElementById("aiModalOverlay");

    if (modal) {
        modal.remove();
    }

    window.pendingAIPolishedMessage = null;
}


async function confirmAISend() {
    const polishedMessage = window.pendingAIPolishedMessage;

    if (!polishedMessage) {
        alert("当前没有可确认发送的 AI 消息。");
        return;
    }

    closeAIConfirmModal();
    await sendSignedMessage(polishedMessage, "ai_approved");
}


/* =========================
   全局加载层
========================= */

function showGlobalLoading(text) {
    const loadingHtml = `
        <div id="globalLoadingOverlay" class="global-loading-overlay">
            <div class="global-loading-card">
                <div class="loading-spinner"></div>
                <p>${escapeHtml(text)}</p>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML("beforeend", loadingHtml);
}


function hideGlobalLoading() {
    const loading = document.getElementById("globalLoadingOverlay");

    if (loading) {
        loading.remove();
    }
}


function escapeHtml(text) {
    return String(text)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}