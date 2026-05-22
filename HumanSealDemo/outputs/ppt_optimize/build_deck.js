const pptxgen = require("pptxgenjs");

const pptx = new pptxgen();
pptx.layout = "LAYOUT_WIDE";
pptx.author = "Codex";
pptx.subject = "AI abundant future secure human-human communications";
pptx.title = "PhishGuard AI / HumanSeal Trust Layer";
pptx.company = "HumanSealDemo";
pptx.lang = "zh-CN";
pptx.theme = {
  headFontFace: "Microsoft YaHei",
  bodyFontFace: "Microsoft YaHei",
  lang: "zh-CN",
};
pptx.defineLayout({ name: "WIDE", width: 13.333, height: 7.5 });
pptx.layout = "WIDE";

const C = {
  ink: "1F2933",
  muted: "5D6673",
  paper: "FFF9EC",
  blue: "2563EB",
  blue2: "DBEAFE",
  green: "16A34A",
  green2: "DCFCE7",
  amber: "F59E0B",
  amber2: "FEF3C7",
  red: "DC2626",
  red2: "FEE2E2",
  line: "D7DEE8",
  white: "FFFFFF",
  lilac: "EEE7FF",
  violet: "7C3AED",
};

const W = 13.333;
const H = 7.5;

function addBg(slide) {
  slide.background = { color: C.paper };
  slide.addShape(pptx.ShapeType.arc, { x: -0.6, y: 6.55, w: 2.2, h: 1.7, line: { color: "F6D98A", transparency: 100 }, fill: { color: "FDE68A", transparency: 35 }, adjustPoint: 0.25, rotate: 0 });
  slide.addShape(pptx.ShapeType.arc, { x: 11.4, y: -0.5, w: 2.7, h: 1.8, line: { color: "BFDBFE", transparency: 100 }, fill: { color: "BFDBFE", transparency: 25 }, adjustPoint: 0.25, rotate: 180 });
}

function title(slide, kicker, claim, sub) {
  slide.addText(kicker.toUpperCase(), { x: 0.62, y: 0.36, w: 2.2, h: 0.24, fontFace: "Aptos", fontSize: 8.5, bold: true, color: C.blue, charSpace: 1.1, margin: 0 });
  slide.addShape(pptx.ShapeType.line, { x: 0.62, y: 0.72, w: 0.6, h: 0, line: { color: C.amber, width: 3, beginArrowType: "none", endArrowType: "none" } });
  slide.addText(claim, { x: 0.62, y: 0.82, w: 9.7, h: 0.55, fontSize: 24, bold: true, color: C.ink, margin: 0, breakLine: false, fit: "shrink" });
  if (sub) slide.addText(sub, { x: 0.64, y: 1.34, w: 10.2, h: 0.34, fontSize: 10.5, color: C.muted, margin: 0 });
}

function footer(slide, n) {
  slide.addText("PhishGuard AI / HumanSeal", { x: 0.62, y: 7.07, w: 2.2, h: 0.18, fontSize: 6.8, color: "8A93A3", margin: 0 });
  slide.addText(String(n).padStart(2, "0"), { x: 12.25, y: 7.02, w: 0.45, h: 0.22, fontSize: 7.8, bold: true, color: "8A93A3", align: "right", margin: 0 });
}

function roundRect(slide, x, y, w, h, fill, line = C.line, radius = 0.16) {
  slide.addShape(pptx.ShapeType.roundRect, { x, y, w, h, rectRadius: radius, fill: { color: fill }, line: { color: line, width: 1 } });
}

function pill(slide, txt, x, y, w, fill, color = C.ink) {
  slide.addShape(pptx.ShapeType.roundRect, { x, y, w, h: 0.27, rectRadius: 0.12, fill: { color: fill }, line: { color: fill, transparency: 100 } });
  slide.addText(txt, { x: x + 0.04, y: y + 0.045, w: w - 0.08, h: 0.14, fontSize: 6.6, bold: true, color, align: "center", margin: 0, fit: "shrink" });
}

function miniIcon(slide, kind, x, y, color) {
  if (kind === "lock") {
    slide.addShape(pptx.ShapeType.arc, { x: x + 0.05, y, w: 0.22, h: 0.24, adjustPoint: 0.55, line: { color, width: 1.5 }, fill: { color: "FFFFFF", transparency: 100 }, rotate: 180 });
    slide.addShape(pptx.ShapeType.roundRect, { x, y: y + 0.18, w: 0.33, h: 0.27, rectRadius: 0.04, fill: { color }, line: { color } });
  } else if (kind === "bot") {
    slide.addShape(pptx.ShapeType.roundRect, { x, y: y + 0.1, w: 0.38, h: 0.3, rectRadius: 0.06, fill: { color }, line: { color } });
    slide.addShape(pptx.ShapeType.line, { x: x + 0.19, y: y + 0.02, w: 0, h: 0.08, line: { color, width: 1.2 } });
    slide.addShape(pptx.ShapeType.ellipse, { x: x + 0.16, y, w: 0.06, h: 0.06, fill: { color }, line: { color } });
  } else if (kind === "person") {
    slide.addShape(pptx.ShapeType.ellipse, { x: x + 0.12, y, w: 0.16, h: 0.16, fill: { color }, line: { color } });
    slide.addShape(pptx.ShapeType.arc, { x, y: y + 0.16, w: 0.4, h: 0.32, adjustPoint: 0.4, line: { color, width: 2 }, fill: { color: "FFFFFF", transparency: 100 } });
  } else {
    slide.addShape(pptx.ShapeType.diamond, { x, y, w: 0.4, h: 0.4, fill: { color }, line: { color } });
  }
}

function addMascot(slide, x, y, scale = 1) {
  const s = scale;
  slide.addShape(pptx.ShapeType.arc, { x: x + 0.13*s, y: y + 0.06*s, w: 0.78*s, h: 1.0*s, adjustPoint: 0.32, rotate: 180, fill: { color: C.white }, line: { color: C.blue, width: 2 } });
  slide.addShape(pptx.ShapeType.arc, { x: x + 0.29*s, y: y + 0.1*s, w: 0.45*s, h: 0.78*s, adjustPoint: 0.32, rotate: 180, fill: { color: "EAF3FF" }, line: { color: "EAF3FF", transparency: 100 } });
  slide.addShape(pptx.ShapeType.ellipse, { x: x + 0.38*s, y: y + 0.36*s, w: 0.06*s, h: 0.06*s, fill: { color: C.ink }, line: { color: C.ink } });
  slide.addShape(pptx.ShapeType.ellipse, { x: x + 0.62*s, y: y + 0.36*s, w: 0.06*s, h: 0.06*s, fill: { color: C.ink }, line: { color: C.ink } });
  slide.addShape(pptx.ShapeType.arc, { x: x + 0.43*s, y: y + 0.43*s, w: 0.23*s, h: 0.16*s, adjustPoint: 0.45, line: { color: C.ink, width: 1.1 }, fill: { color: C.white, transparency: 100 } });
  slide.addShape(pptx.ShapeType.line, { x: x + 0.18*s, y: y + 0.56*s, w: -0.28*s, h: 0.14*s, line: { color: C.ink, width: 1.2 } });
  slide.addShape(pptx.ShapeType.line, { x: x + 0.83*s, y: y + 0.56*s, w: 0.28*s, h: -0.2*s, line: { color: C.ink, width: 1.2 } });
  slide.addShape(pptx.ShapeType.line, { x: x + 0.4*s, y: y + 0.98*s, w: -0.1*s, h: 0.22*s, line: { color: C.ink, width: 1.2 } });
  slide.addShape(pptx.ShapeType.line, { x: x + 0.63*s, y: y + 0.98*s, w: 0.12*s, h: 0.22*s, line: { color: C.ink, width: 1.2 } });
  slide.addShape(pptx.ShapeType.trapezoid, { x: x + 0.28*s, y: y - 0.03*s, w: 0.55*s, h: 0.22*s, rotate: -6, fill: { color: "8B5E3C" }, line: { color: "8B5E3C" } });
}

function bullet(slide, text, x, y, w, color = C.ink, size = 10.3) {
  slide.addShape(pptx.ShapeType.ellipse, { x, y: y + 0.06, w: 0.07, h: 0.07, fill: { color: C.blue }, line: { color: C.blue } });
  slide.addText(text, { x: x + 0.16, y, w, h: 0.33, fontSize: size, color, margin: 0.02, fit: "shrink" });
}

// Slide 1
{
  const s = pptx.addSlide(); addBg(s);
  s.addText("PhishGuard AI", { x: 0.7, y: 0.82, w: 4.5, h: 0.58, fontSize: 30, bold: true, color: C.ink, margin: 0 });
  s.addText("HumanSeal Trust Layer", { x: 0.72, y: 1.43, w: 4.65, h: 0.28, fontSize: 13.5, bold: true, color: C.blue, margin: 0 });
  s.addText("让 AI 丰富时代的人与人通信仍然可信", { x: 0.72, y: 1.88, w: 5.3, h: 0.48, fontSize: 17.2, bold: true, color: C.ink, margin: 0 });
  s.addText("核心观点：未来安全通信不能只证明“消息没被改”，还要证明“谁授权、为何发送、是否由代理代发”。", { x: 0.74, y: 2.55, w: 5.5, h: 0.62, fontSize: 11.2, color: C.muted, breakLine: false, fit: "shrink" });
  ["AI Phishing", "Liveness", "Risk Detection", "Human Confirmation"].forEach((t, i) => pill(s, t, 0.74 + i * 1.33, 3.42, 1.12, [C.red2, C.green2, C.amber2, C.blue2][i], [C.red, C.green, C.amber, C.blue][i]));
  roundRect(s, 7.0, 1.02, 4.75, 4.72, C.white, C.line);
  s.addText("思考题回应结构", { x: 7.35, y: 1.36, w: 2.4, h: 0.24, fontSize: 13.5, bold: true, color: C.ink, margin: 0 });
  const items = [
    ["01", "哪些密码措施会继续有效", "E2EE、数字签名、零知识证明、硬件密钥、后量子迁移"],
    ["02", "哪些会失效或变弱", "CAPTCHA、短信验证码、静态 KYC、仅靠内容识别的反钓鱼"],
    ["03", "未来需要什么新层", "人类意图证明 + 代理来源证明 + 高风险动作确认"],
  ];
  items.forEach((it, i) => {
    const y = 1.88 + i * 1.08;
    s.addShape(pptx.ShapeType.ellipse, { x: 7.35, y, w: 0.5, h: 0.5, fill: { color: i === 0 ? C.blue2 : i === 1 ? C.red2 : C.green2 }, line: { color: C.line } });
    s.addText(it[0], { x: 7.47, y: y + 0.17, w: 0.25, h: 0.1, fontSize: 7.3, bold: true, color: C.ink, margin: 0, align: "center" });
    s.addText(it[1], { x: 8.08, y: y + 0.02, w: 3.2, h: 0.2, fontSize: 11.2, bold: true, color: C.ink, margin: 0 });
    s.addText(it[2], { x: 8.08, y: y + 0.32, w: 3.25, h: 0.28, fontSize: 7.7, color: C.muted, margin: 0, fit: "shrink" });
  });
  addMascot(s, 5.55, 4.72, 1.05);
  footer(s, 1);
}

// Slide 2
{
  const s = pptx.addSlide(); addBg(s); title(s, "crypto review", "哪些密码学措施会继续站得住？", "结论：数学强度仍然有价值，但必须绑定身份、设备、上下文和可撤销授权。");
  const xs = [0.72, 3.38, 6.04, 8.70];
  const data = [
    ["端到端加密", "继续保护内容机密性", "AI 能生成骗局，但不能直接读出强加密通道里的明文。", "lock", C.blue, C.blue2],
    ["数字签名 / 证书", "继续证明来源与完整性", "关键是把签名从“账号签名”升级为“设备 + 人类意图签名”。", "person", C.green, C.green2],
    ["零知识证明", "继续降低隐私泄漏", "可证明“我满足条件”而不交出身份证、社交图谱和完整历史。", "diamond", C.violet, C.lilac],
    ["硬件密钥 + PQC", "继续作为长期根信任", "抗钓鱼硬件密钥和后量子算法迁移是长期基础设施。", "lock", C.amber, C.amber2],
  ];
  data.forEach((d, i) => {
    roundRect(s, xs[i], 2.0, 2.22, 3.65, C.white, C.line);
    miniIcon(s, d[3], xs[i] + 0.25, 2.32, d[4]);
    s.addText(d[0], { x: xs[i] + 0.72, y: 2.32, w: 1.22, h: 0.28, fontSize: 12.6, bold: true, color: C.ink, margin: 0, fit: "shrink" });
    pill(s, d[1], xs[i] + 0.26, 2.9, 1.72, d[5], d[4]);
    s.addText(d[2], { x: xs[i] + 0.26, y: 3.42, w: 1.72, h: 1.25, fontSize: 9.4, color: C.muted, margin: 0.04, breakLine: false, fit: "shrink" });
  });
  roundRect(s, 0.72, 5.98, 10.2, 0.58, "FFF3D6", "F3CC73");
  s.addText("判断标准：能否在 AI 可批量生成内容、可操控代理、可模仿人类行为的环境下，仍给通信提供可验证的边界。", { x: 0.98, y: 6.17, w: 9.5, h: 0.18, fontSize: 9.5, color: C.ink, margin: 0, fit: "shrink" });
  addMascot(s, 11.35, 5.56, 0.72); footer(s, 2);
}

// Slide 3
{
  const s = pptx.addSlide(); addBg(s); title(s, "failure modes", "会失效的不是密码学本身，而是“把人当作固定对象”的验证方式", "AI 与 Agent 让攻击从“猜密码”变成“伪造上下文、诱导授权、代理代办”。");
  const rows = [
    ["CAPTCHA / 简单人机验证", "AI 可解题、可外包、可模拟鼠标轨迹", "不能再作为“人类存在”的核心证据"],
    ["短信验证码 / 邮箱链接", "SIM 劫持、钓鱼代理、实时中继自动化", "适合作为低风险补充，不适合作为核心认证"],
    ["静态 KYC / 一次性实名", "深度伪造、合成身份、资料泄露复用", "需要持续活体与行为一致性，而不是一次上传"],
    ["仅靠内容检测反钓鱼", "AI 可改写语气、贴合关系、绕过黑名单", "必须验证来源、意图和交易上下文"],
  ];
  s.addText("旧措施", { x: 0.85, y: 1.87, w: 1.0, h: 0.18, fontSize: 8.5, bold: true, color: C.muted, margin: 0 });
  s.addText("AI/Agent 下的失效原因", { x: 3.35, y: 1.87, w: 2.3, h: 0.18, fontSize: 8.5, bold: true, color: C.muted, margin: 0 });
  s.addText("保留方式", { x: 8.15, y: 1.87, w: 1.0, h: 0.18, fontSize: 8.5, bold: true, color: C.muted, margin: 0 });
  rows.forEach((r, i) => {
    const y = 2.22 + i * 0.88;
    roundRect(s, 0.72, y, 10.65, 0.58, i % 2 ? "FFFCF4" : C.white, C.line);
    s.addText(r[0], { x: 0.95, y: y + 0.18, w: 2.0, h: 0.16, fontSize: 9.8, bold: true, color: C.ink, margin: 0, fit: "shrink" });
    s.addText(r[1], { x: 3.15, y: y + 0.18, w: 4.2, h: 0.16, fontSize: 9.2, color: C.red, margin: 0, fit: "shrink" });
    s.addText(r[2], { x: 7.8, y: y + 0.18, w: 3.15, h: 0.16, fontSize: 9.2, color: C.muted, margin: 0, fit: "shrink" });
  });
  roundRect(s, 0.72, 6.05, 10.65, 0.55, C.red2, "FCA5A5");
  s.addText("核心缺口：旧验证回答“账号是不是你”，但未来更需要回答“这件事是不是你本人真实授权”。", { x: 1.0, y: 6.23, w: 9.9, h: 0.16, fontSize: 9.6, bold: true, color: C.red, margin: 0, fit: "shrink" });
  addMascot(s, 11.65, 2.3, 0.78); footer(s, 3);
}

// Slide 4
{
  const s = pptx.addSlide(); addBg(s); title(s, "proposal", "HumanSeal：在人与人通信上增加一层“可验证的人类意图”", "目标不是替代加密，而是在加密之上补上 AI 时代缺失的来源、授权与风险语义。");
  const x0 = 0.95, y0 = 2.02;
  const nodes = [
    ["1", "Human Presence", "活体 + 设备安全区\n证明“此刻有人在场”", C.blue2, C.blue],
    ["2", "Intent Receipt", "关键动作二次确认\n证明“我理解并授权”", C.green2, C.green],
    ["3", "Agent Provenance", "代理身份 / 权限 / 日志\n证明“AI 代办边界”", C.amber2, C.amber],
    ["4", "Risk Oracle", "关系、金额、异常路径\n给出风险分级与阻断", C.red2, C.red],
  ];
  nodes.forEach((n, i) => {
    const x = x0 + i * 2.8;
    roundRect(s, x, y0, 2.2, 2.28, C.white, n[5]);
    s.addShape(pptx.ShapeType.ellipse, { x: x + 0.18, y: y0 + 0.22, w: 0.34, h: 0.34, fill: { color: n[4] }, line: { color: n[5] } });
    s.addText(n[0], { x: x + 0.29, y: y0 + 0.33, w: 0.12, h: 0.08, fontSize: 6.5, bold: true, color: n[5], align: "center", margin: 0 });
    s.addText(n[1], { x: x + 0.64, y: y0 + 0.25, w: 1.25, h: 0.23, fontSize: 10.3, bold: true, color: C.ink, margin: 0, fit: "shrink" });
    s.addText(n[2], { x: x + 0.25, y: y0 + 0.95, w: 1.7, h: 0.72, fontSize: 8.5, color: C.muted, margin: 0.03, breakLine: false, fit: "shrink" });
    if (i < 3) s.addShape(pptx.ShapeType.rightArrow, { x: x + 2.28, y: y0 + 0.92, w: 0.35, h: 0.25, fill: { color: "CBD5E1" }, line: { color: "CBD5E1" } });
  });
  roundRect(s, 1.35, 5.35, 9.9, 0.68, C.ink, C.ink);
  s.addText("输出结果：一条可验证通信凭证 = 消息完整性 + 发送者身份 + 人类意图 + 代理权限 + 风险等级", { x: 1.75, y: 5.58, w: 9.15, h: 0.18, fontSize: 10.2, bold: true, color: C.white, margin: 0, fit: "shrink" });
  addMascot(s, 11.48, 5.2, 0.78); footer(s, 4);
}

// Slide 5
{
  const s = pptx.addSlide(); addBg(s); title(s, "security workflow", "高风险通信不直接放行，而是进入“风险分级 + 人类确认”流程", "把原稿里的 Risk Detection / Human Confirmation 变成可解释的安全闭环。");
  const lanes = [
    ["普通聊天", "端到端加密 + 来源签名", "静默通过", C.green2, C.green],
    ["链接 / 文件", "信誉、沙箱、来源一致性", "提醒或隔离", C.amber2, C.amber],
    ["转账 / 改密 / 授权", "金额、关系、代理权限、异常设备", "必须 HumanSeal 确认", C.red2, C.red],
  ];
  lanes.forEach((l, i) => {
    const y = 2.02 + i * 1.15;
    roundRect(s, 0.82, y, 10.4, 0.78, C.white, C.line);
    s.addShape(pptx.ShapeType.ellipse, { x: 1.06, y: y + 0.19, w: 0.38, h: 0.38, fill: { color: l[3] }, line: { color: l[4] } });
    s.addText(String(i + 1), { x: 1.2, y: y + 0.32, w: 0.1, h: 0.07, fontSize: 6.2, bold: true, color: l[4], align: "center", margin: 0 });
    s.addText(l[0], { x: 1.68, y: y + 0.22, w: 1.45, h: 0.18, fontSize: 11.3, bold: true, color: C.ink, margin: 0, fit: "shrink" });
    s.addText(l[1], { x: 3.55, y: y + 0.22, w: 3.0, h: 0.18, fontSize: 9.2, color: C.muted, margin: 0, fit: "shrink" });
    pill(s, l[2], 7.15, y + 0.25, 2.25, l[3], l[4]);
  });
  const stages = [
    ["收到消息", "Verify"],
    ["识别动作", "Classify"],
    ["计算风险", "Score"],
    ["人类确认", "Confirm"],
    ["生成凭证", "Seal"],
  ];
  stages.forEach((st, i) => {
    const x = 1.0 + i * 2.15;
    s.addShape(pptx.ShapeType.chevron, { x, y: 5.52, w: 1.55, h: 0.5, fill: { color: i < 3 ? C.blue2 : C.green2 }, line: { color: C.line } });
    s.addText(st[0], { x: x + 0.14, y: 5.66, w: 1.0, h: 0.12, fontSize: 7.6, bold: true, color: C.ink, margin: 0, fit: "shrink" });
    s.addText(st[1], { x: x + 0.14, y: 5.83, w: 0.95, h: 0.1, fontSize: 5.8, color: C.muted, margin: 0, fit: "shrink" });
  });
  addMascot(s, 11.55, 2.85, 0.78); footer(s, 5);
}

// Slide 6
{
  const s = pptx.addSlide(); addBg(s); title(s, "market fit", "与现有方案相比，PhishGuard AI 的差异在于“通信语境安全”", "不只做聊天助手，也不只做杀毒；重点保护人和人之间的授权边界。");
  const cols = ["方案类型", "解决什么", "AI 时代短板", "我们的补位"];
  const rows = [
    ["传统杀毒/反诈", "恶意链接、病毒样本", "对定制化社工攻击反应慢", "把关系、动作、金额纳入风险判断"],
    ["普通 MFA", "登录认证", "无法证明某次转账/授权的真实意图", "关键动作生成 Intent Receipt"],
    ["企业 DLP", "数据外泄", "偏组织内部，不覆盖日常人际通信", "个人/家庭/小团队也可使用"],
    ["AI 聊天助手", "内容理解与问答", "可能本身成为代理攻击入口", "记录代理来源、权限与可撤销日志"],
  ];
  const x = [0.75, 2.75, 5.0, 7.72];
  const w = [1.65, 1.88, 2.35, 2.75];
  cols.forEach((c, i) => {
    roundRect(s, x[i], 1.95, w[i], 0.42, C.ink, C.ink);
    s.addText(c, { x: x[i] + 0.08, y: 2.08, w: w[i] - 0.16, h: 0.09, fontSize: 6.6, bold: true, color: C.white, margin: 0, align: "center", fit: "shrink" });
  });
  rows.forEach((r, ri) => {
    const y = 2.48 + ri * 0.78;
    r.forEach((cell, ci) => {
      roundRect(s, x[ci], y, w[ci], 0.52, ri % 2 ? "FFFCF4" : C.white, C.line);
      s.addText(cell, { x: x[ci] + 0.08, y: y + 0.15, w: w[ci] - 0.16, h: 0.14, fontSize: ci === 0 ? 7.5 : 7.0, bold: ci === 0, color: ci === 3 ? C.blue : C.muted, margin: 0, fit: "shrink", align: ci === 0 ? "center" : "left" });
    });
  });
  roundRect(s, 0.75, 5.92, 10.0, 0.55, C.green2, "86EFAC");
  s.addText("定位一句话：为 AI 时代的人际通信提供“可验证信任层”，让安全判断从看内容升级为看来源、权限和意图。", { x: 1.02, y: 6.1, w: 9.45, h: 0.16, fontSize: 9.6, bold: true, color: C.green, margin: 0, fit: "shrink" });
  addMascot(s, 11.35, 5.34, 0.78); footer(s, 6);
}

// Slide 7
{
  const s = pptx.addSlide(); addBg(s); title(s, "roadmap", "未来增长路线：从反钓鱼助手升级为通信信任基础设施", "先降低用户被骗概率，再沉淀可验证凭证，最终成为人类与 Agent 共存的信任协议。");
  const phases = [
    ["阶段 1", "个人防护", "浏览器/聊天插件\n风险提示 + 链接隔离", C.blue2, C.blue],
    ["阶段 2", "HumanSeal 凭证", "高风险动作确认\n生成可验证意图收据", C.green2, C.green],
    ["阶段 3", "Agent 权限中心", "AI 代办授权、日志\n权限撤销与审计", C.amber2, C.amber],
    ["阶段 4", "开放信任协议", "跨平台 SDK/API\n与 E2EE、PQC 共存", C.lilac, C.violet],
  ];
  phases.forEach((p, i) => {
    const x = 0.86 + i * 2.65;
    s.addShape(pptx.ShapeType.line, { x: 1.8 + i * 2.65, y: 2.48, w: i < 3 ? 1.58 : 0, h: 0, line: { color: C.line, width: 2 } });
    s.addShape(pptx.ShapeType.ellipse, { x: x + 0.7, y: 2.2, w: 0.56, h: 0.56, fill: { color: p[3] }, line: { color: p[4], width: 1.3 } });
    s.addText(String(i + 1), { x: x + 0.91, y: 2.39, w: 0.1, h: 0.07, fontSize: 6.5, bold: true, color: p[4], align: "center", margin: 0 });
    roundRect(s, x, 3.05, 1.95, 1.55, C.white, p[4]);
    pill(s, p[0], x + 0.24, 3.28, 0.72, p[3], p[4]);
    s.addText(p[1], { x: x + 0.26, y: 3.74, w: 1.4, h: 0.18, fontSize: 11.5, bold: true, color: C.ink, margin: 0, fit: "shrink" });
    s.addText(p[2], { x: x + 0.26, y: 4.08, w: 1.45, h: 0.36, fontSize: 7.2, color: C.muted, margin: 0, breakLine: false, fit: "shrink" });
  });
  roundRect(s, 0.9, 5.68, 10.05, 0.72, C.ink, C.ink);
  s.addText("最终目标：AI 可以很强，但每一次重要通信都能回答三个问题：谁在说？谁授权？这件事风险多高？", { x: 1.25, y: 5.94, w: 9.25, h: 0.18, fontSize: 10.4, bold: true, color: C.white, margin: 0, fit: "shrink" });
  addMascot(s, 11.42, 5.32, 0.78); footer(s, 7);
}

(async () => {
  await pptx.writeFile({ fileName: "E:/HumanSealDemo/outputs/ppt_optimize/第一组_优化版.pptx" });
})();
