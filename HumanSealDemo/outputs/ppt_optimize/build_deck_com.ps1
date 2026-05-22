$ErrorActionPreference = "Stop"

$out = "D:\qq.file\第一组_优化版.pptx"
$preview = "E:\HumanSealDemo\outputs\ppt_optimize\preview"
New-Item -ItemType Directory -Force -Path $preview | Out-Null

$ppLayoutBlank = 12
$msoTrue = -1
$msoFalse = 0
$shapeRoundRect = 5
$shapeOval = 9
$shapeLine = 20
$shapeRightArrow = 33
$shapeChevron = 52

function RGBHex($hex) {
  $hex = $hex.TrimStart("#")
  $r = [Convert]::ToInt32($hex.Substring(0,2),16)
  $g = [Convert]::ToInt32($hex.Substring(2,2),16)
  $b = [Convert]::ToInt32($hex.Substring(4,2),16)
  return $r + ($g -shl 8) + ($b -shl 16)
}

$C = @{
  ink="1F2933"; muted="5D6673"; paper="FFF9EC"; blue="2563EB"; blue2="DBEAFE";
  green="16A34A"; green2="DCFCE7"; amber="F59E0B"; amber2="FEF3C7";
  red="DC2626"; red2="FEE2E2"; line="D7DEE8"; white="FFFFFF";
  lilac="EEE7FF"; violet="7C3AED"; slate="0F172A"
}

function AddText($slide, $text, $x, $y, $w, $h, $size, $color, $bold=$false, $align=1) {
  $sh = $slide.Shapes.AddTextbox(1, $x, $y, $w, $h)
  $sh.TextFrame.TextRange.Text = $text
  $sh.TextFrame.MarginLeft = 0
  $sh.TextFrame.MarginRight = 0
  $sh.TextFrame.MarginTop = 0
  $sh.TextFrame.MarginBottom = 0
  $sh.TextFrame.WordWrap = $msoTrue
  $sh.TextFrame.TextRange.Font.NameFarEast = "Microsoft YaHei"
  $sh.TextFrame.TextRange.Font.Name = "Microsoft YaHei"
  $sh.TextFrame.TextRange.Font.Size = [int][Math]::Round([double]$size)
  $sh.TextFrame.TextRange.Font.Color.RGB = RGBHex $color
  $sh.TextFrame.TextRange.Font.Bold = $(if ($bold) { $msoTrue } else { $msoFalse })
  $sh.TextFrame.TextRange.ParagraphFormat.Alignment = $align
  return $sh
}

function AddBox($slide, $x, $y, $w, $h, $fill, $line=$null) {
  $sh = $slide.Shapes.AddShape($shapeRoundRect, $x, $y, $w, $h)
  $sh.Fill.ForeColor.RGB = RGBHex $fill
  $sh.Line.ForeColor.RGB = RGBHex $(if ($line) { $line } else { $C.line })
  $sh.Line.Weight = 1
  return $sh
}

function AddPill($slide, $text, $x, $y, $w, $fill, $color) {
  $sh = AddBox $slide $x $y $w 19 $fill $fill
  AddText $slide $text ($x+4) ($y+4) ($w-8) 10 7 $color $true 2 | Out-Null
}

function AddKickerTitle($slide, $kicker, $title, $sub) {
  AddText $slide $kicker.ToUpper() 45 24 170 14 7.3 $C.blue $true | Out-Null
  $ln = $slide.Shapes.AddLine(45, 52, 90, 52)
  $ln.Line.ForeColor.RGB = RGBHex $C.amber
  $ln.Line.Weight = 3
  AddText $slide $title 45 62 700 32 18.2 $C.ink $true | Out-Null
  if ($sub) { AddText $slide $sub 46 97 740 22 8.6 $C.muted | Out-Null }
}

function AddFooter($slide, $n) {
  AddText $slide "PhishGuard AI / HumanSeal" 45 510 200 12 5.5 "8A93A3" | Out-Null
  AddText $slide ("{0:D2}" -f $n) 895 506 35 14 6.3 "8A93A3" $true 3 | Out-Null
}

function AddBg($slide) {
  $slide.Background.Fill.ForeColor.RGB = RGBHex $C.paper
  $a = $slide.Shapes.AddShape($shapeOval, -45, 500, 170, 70)
  $a.Fill.ForeColor.RGB = RGBHex "FDE68A"
  $a.Fill.Transparency = 0.28
  $a.Line.Visible = $msoFalse
  $b = $slide.Shapes.AddShape($shapeOval, 835, -35, 190, 88)
  $b.Fill.ForeColor.RGB = RGBHex "BFDBFE"
  $b.Fill.Transparency = 0.22
  $b.Line.Visible = $msoFalse
}

function AddMascot($slide, $x, $y, $s=1.0) {
  $body = $slide.Shapes.AddShape($shapeRoundRect, $x, $y, (54*$s), (66*$s))
  $body.Fill.ForeColor.RGB = RGBHex "FFFFFF"
  $body.Line.ForeColor.RGB = RGBHex $C.blue
  $body.Line.Weight = 2
  $inner = $slide.Shapes.AddShape($shapeRoundRect, ($x+12*$s), ($y+8*$s), (30*$s), (48*$s))
  $inner.Fill.ForeColor.RGB = RGBHex "EAF3FF"
  $inner.Line.Visible = $msoFalse
  $hat = $slide.Shapes.AddShape(7, ($x+8*$s), ($y-8*$s), (42*$s), (16*$s))
  $hat.Fill.ForeColor.RGB = RGBHex "8B5E3C"
  $hat.Line.Visible = $msoFalse
  foreach ($dx in @(19,35)) {
    $eye = $slide.Shapes.AddShape($shapeOval, ($x+$dx*$s), ($y+28*$s), (5*$s), (5*$s))
    $eye.Fill.ForeColor.RGB = RGBHex $C.ink
    $eye.Line.Visible = $msoFalse
  }
  $arm1 = $slide.Shapes.AddLine($x, ($y+42*$s), ($x-18*$s), ($y+54*$s)); $arm1.Line.ForeColor.RGB = RGBHex $C.ink; $arm1.Line.Weight = 1.2
  $arm2 = $slide.Shapes.AddLine(($x+54*$s), ($y+42*$s), ($x+74*$s), ($y+30*$s)); $arm2.Line.ForeColor.RGB = RGBHex $C.ink; $arm2.Line.Weight = 1.2
}

$ppt = New-Object -ComObject PowerPoint.Application
$ppt.Visible = $msoTrue
$pres = $ppt.Presentations.Add()
$pres.PageSetup.SlideWidth = 960
$pres.PageSetup.SlideHeight = 540

# 1 Cover
$s = $pres.Slides.Add(1, $ppLayoutBlank); AddBg $s
AddText $s "PhishGuard AI" 55 62 335 45 28 $C.ink $true | Out-Null
AddText $s "HumanSeal Trust Layer" 57 111 330 24 13 $C.blue $true | Out-Null
AddText $s "让 AI 丰富时代的人与人通信仍然可信" 57 148 390 34 16.5 $C.ink $true | Out-Null
AddText $s "核心观点：未来安全通信不能只证明「消息没被改」，还要证明「谁授权、为何发送、是否由代理代发」。" 58 194 405 48 10 $C.muted | Out-Null
@(
  @("AI Phishing",$C.red2,$C.red), @("Liveness",$C.green2,$C.green),
  @("Risk Detection",$C.amber2,$C.amber), @("Human Confirmation",$C.blue2,$C.blue)
) | ForEach-Object -Begin {$i=0} -Process { AddPill $s $_[0] (58+$i*98) 258 82 $_[1] $_[2]; $i++ }
AddBox $s 515 72 350 318 $C.white $C.line | Out-Null
AddText $s "思考题回应结构" 540 102 170 22 13 $C.ink $true | Out-Null
$items = @(
  @("01","哪些密码措施会继续有效","E2EE、数字签名、零知识证明、硬件密钥、后量子迁移",$C.blue2),
  @("02","哪些会失效或变弱","CAPTCHA、短信验证码、静态 KYC、仅靠内容识别的反钓鱼",$C.red2),
  @("03","未来需要什么新层","人类意图证明 + 代理来源证明 + 高风险动作确认",$C.green2)
)
for($i=0;$i -lt $items.Count;$i++){
  $y=142+$i*78; $o=$s.Shapes.AddShape($shapeOval,540,$y,38,38); $o.Fill.ForeColor.RGB=RGBHex $items[$i][3]; $o.Line.ForeColor.RGB=RGBHex $C.line
  AddText $s $items[$i][0] 549 ($y+12) 20 10 6.5 $C.ink $true 2 | Out-Null
  AddText $s $items[$i][1] 600 ($y+1) 230 18 10.6 $C.ink $true | Out-Null
  AddText $s $items[$i][2] 600 ($y+24) 230 30 7.2 $C.muted | Out-Null
}
AddMascot $s 412 356 1.15; AddFooter $s 1

# 2 Continue
$s = $pres.Slides.Add(2, $ppLayoutBlank); AddBg $s
AddKickerTitle $s "crypto review" "哪些密码学措施会继续站得住？" "结论：数学强度仍然有价值，但必须绑定身份、设备、上下文和可撤销授权。"
$cards = @(
  @("端到端加密","继续保护内容机密性","AI 能生成骗局，但不能直接读出强加密通道里的明文。",$C.blue,$C.blue2),
  @("数字签名 / 证书","继续证明来源与完整性","关键是从「账号签名」升级为「设备 + 人类意图签名」。",$C.green,$C.green2),
  @("零知识证明","继续降低隐私泄漏","可证明「我满足条件」，而不交出身份证和完整社交历史。",$C.violet,$C.lilac),
  @("硬件密钥 + PQC","继续作为长期根信任","抗钓鱼硬件密钥和后量子算法迁移是长期基础设施。",$C.amber,$C.amber2)
)
for($i=0;$i -lt 4;$i++){
  $x=52+$i*194; AddBox $s $x 154 162 248 $C.white $C.line | Out-Null
  $ico=$s.Shapes.AddShape($shapeOval,($x+18),177,30,30); $ico.Fill.ForeColor.RGB=RGBHex $cards[$i][3]; $ico.Line.Visible=$msoFalse
  AddText $s $cards[$i][0] ($x+56) 179 86 22 10.3 $C.ink $true | Out-Null
  AddPill $s $cards[$i][1] ($x+20) 221 122 $cards[$i][4] $cards[$i][3]
  AddText $s $cards[$i][2] ($x+20) 262 124 75 8.5 $C.muted | Out-Null
}
AddBox $s 52 432 735 42 "FFF3D6" "F3CC73" | Out-Null
AddText $s "判断标准：能否在 AI 可批量生成内容、可操控代理、可模仿人类行为的环境下，仍给通信提供可验证的边界。" 72 445 695 15 8.5 $C.ink | Out-Null
AddMascot $s 835 410 0.78; AddFooter $s 2

# 3 Failures
$s = $pres.Slides.Add(3, $ppLayoutBlank); AddBg $s
AddKickerTitle $s "failure modes" "会失效的不是密码学本身，而是「把人当作固定对象」的验证方式" "AI 与 Agent 让攻击从「猜密码」变成「伪造上下文、诱导授权、代理代办」。"
AddText $s "旧措施" 62 137 90 14 7.8 $C.muted $true | Out-Null
AddText $s "AI/Agent 下的失效原因" 243 137 180 14 7.8 $C.muted $true | Out-Null
AddText $s "保留方式" 590 137 90 14 7.8 $C.muted $true | Out-Null
$rows=@(
  @("CAPTCHA / 简单人机验证","AI 可解题、可外包、可模拟鼠标轨迹","不能再作为「人类存在」的核心证据"),
  @("短信验证码 / 邮箱链接","SIM 劫持、钓鱼代理、实时中继自动化","适合作为低风险补充，不适合作为核心认证"),
  @("静态 KYC / 一次性实名","深度伪造、合成身份、资料泄露复用","需要持续活体与行为一致性，而不是一次上传"),
  @("仅靠内容检测反钓鱼","AI 可改写语气、贴合关系、绕过黑名单","必须验证来源、意图和交易上下文")
)
for($i=0;$i -lt 4;$i++){
  $y=166+$i*63; AddBox $s 52 $y 768 42 $(if($i%2){"FFFCF4"}else{$C.white}) $C.line | Out-Null
  AddText $s $rows[$i][0] 70 ($y+14) 150 12 8.7 $C.ink $true | Out-Null
  AddText $s $rows[$i][1] 235 ($y+14) 295 12 8.2 $C.red | Out-Null
  AddText $s $rows[$i][2] 565 ($y+14) 225 12 8.2 $C.muted | Out-Null
}
AddBox $s 52 436 768 40 $C.red2 "FCA5A5" | Out-Null
AddText $s "核心缺口：旧验证回答「账号是不是你」，但未来更需要回答「这件事是不是你本人真实授权」。" 72 450 720 12 8.8 $C.red $true | Out-Null
AddMascot $s 850 180 0.8; AddFooter $s 3

# 4 Proposal
$s = $pres.Slides.Add(4, $ppLayoutBlank); AddBg $s
AddKickerTitle $s "proposal" "HumanSeal：在人与人通信上增加一层「可验证的人类意图」" "目标不是替代加密，而是在加密之上补上 AI 时代缺失的来源、授权与风险语义。"
$nodes=@(
  @("1","Human Presence","活体 + 设备安全区`n证明「此刻有人在场」",$C.blue2,$C.blue),
  @("2","Intent Receipt","关键动作二次确认`n证明「我理解并授权」",$C.green2,$C.green),
  @("3","Agent Provenance","代理身份 / 权限 / 日志`n证明「AI 代办边界」",$C.amber2,$C.amber),
  @("4","Risk Oracle","关系、金额、异常路径`n给出风险分级与阻断",$C.red2,$C.red)
)
for($i=0;$i -lt 4;$i++){
  $x=70+$i*202; AddBox $s $x 158 158 162 $C.white $nodes[$i][4] | Out-Null
  $o=$s.Shapes.AddShape($shapeOval,($x+18),178,26,26); $o.Fill.ForeColor.RGB=RGBHex $nodes[$i][3]; $o.Line.ForeColor.RGB=RGBHex $nodes[$i][4]
  AddText $s $nodes[$i][0] ($x+27) 187 8 8 5.8 $nodes[$i][4] $true 2 | Out-Null
  AddText $s $nodes[$i][1] ($x+54) 181 92 18 9.1 $C.ink $true | Out-Null
  AddText $s $nodes[$i][2] ($x+20) 231 118 47 7.8 $C.muted | Out-Null
  if($i -lt 3){ $arr=$s.Shapes.AddShape($shapeRightArrow,($x+166),220,28,18); $arr.Fill.ForeColor.RGB=RGBHex "CBD5E1"; $arr.Line.Visible=$msoFalse }
}
AddBox $s 98 389 712 50 $C.ink $C.ink | Out-Null
AddText $s "输出结果：一条可验证通信凭证 = 消息完整性 + 发送者身份 + 人类意图 + 代理权限 + 风险等级" 128 406 660 14 9.2 $C.white $true | Out-Null
AddMascot $s 835 384 0.78; AddFooter $s 4

# 5 Workflow
$s = $pres.Slides.Add(5, $ppLayoutBlank); AddBg $s
AddKickerTitle $s "security workflow" "高风险通信不直接放行，而是进入「风险分级 + 人类确认」流程" "把原稿里的 Risk Detection / Human Confirmation 变成可解释的安全闭环。"
$lanes=@(
  @("普通聊天","端到端加密 + 来源签名","静默通过",$C.green2,$C.green),
  @("链接 / 文件","信誉、沙箱、来源一致性","提醒或隔离",$C.amber2,$C.amber),
  @("转账 / 改密 / 授权","金额、关系、代理权限、异常设备","必须 HumanSeal 确认",$C.red2,$C.red)
)
for($i=0;$i -lt 3;$i++){
  $y=154+$i*83; AddBox $s 62 $y 750 56 $C.white $C.line | Out-Null
  $o=$s.Shapes.AddShape($shapeOval,82,($y+14),28,28); $o.Fill.ForeColor.RGB=RGBHex $lanes[$i][3]; $o.Line.ForeColor.RGB=RGBHex $lanes[$i][4]
  AddText $s ([string]($i+1)) 92 ($y+24) 8 8 5.8 $lanes[$i][4] $true 2 | Out-Null
  AddText $s $lanes[$i][0] 130 ($y+17) 140 13 10 $C.ink $true | Out-Null
  AddText $s $lanes[$i][1] 292 ($y+18) 250 13 8.3 $C.muted | Out-Null
  AddPill $s $lanes[$i][2] 598 ($y+18) 160 $lanes[$i][3] $lanes[$i][4]
}
$stages=@(@("收到消息","Verify"),@("识别动作","Classify"),@("计算风险","Score"),@("人类确认","Confirm"),@("生成凭证","Seal"))
for($i=0;$i -lt 5;$i++){
  $x=78+$i*155; $ch=$s.Shapes.AddShape($shapeChevron,$x,412,112,36); $ch.Fill.ForeColor.RGB=RGBHex $(if($i -lt 3){$C.blue2}else{$C.green2}); $ch.Line.ForeColor.RGB=RGBHex $C.line
  AddText $s $stages[$i][0] ($x+12) 421 75 10 7.2 $C.ink $true | Out-Null
  AddText $s $stages[$i][1] ($x+12) 435 70 8 5.6 $C.muted | Out-Null
}
AddMascot $s 845 250 0.82; AddFooter $s 5

# 6 Market Fit
$s = $pres.Slides.Add(6, $ppLayoutBlank); AddBg $s
AddKickerTitle $s "market fit" "与现有方案相比，PhishGuard AI 的差异在于「通信语境安全」" "不只做聊天助手，也不只做杀毒；重点保护人和人之间的授权边界。"
$xs=@(55,198,360,556); $ws=@(120,138,170,198); $cols=@("方案类型","解决什么","AI 时代短板","我们的补位")
for($i=0;$i -lt 4;$i++){ AddBox $s $xs[$i] 150 $ws[$i] 30 $C.ink $C.ink | Out-Null; AddText $s $cols[$i] ($xs[$i]+5) 159 ($ws[$i]-10) 8 6.6 $C.white $true 2 | Out-Null }
$rows=@(
  @("传统杀毒/反诈","恶意链接、病毒样本","对定制化社工攻击反应慢","把关系、动作、金额纳入风险判断"),
  @("普通 MFA","登录认证","无法证明某次转账/授权的真实意图","关键动作生成 Intent Receipt"),
  @("企业 DLP","数据外泄","偏组织内部，不覆盖日常人际通信","个人/家庭/小团队也可使用"),
  @("AI 聊天助手","内容理解与问答","可能本身成为代理攻击入口","记录代理来源、权限与可撤销日志")
)
for($r=0;$r -lt 4;$r++){
  $y=188+$r*56
  for($ci=0;$ci -lt 4;$ci++){
    AddBox $s $xs[$ci] $y $ws[$ci] 38 $(if($r%2){"FFFCF4"}else{$C.white}) $C.line | Out-Null
    AddText $s $rows[$r][$ci] ($xs[$ci]+6) ($y+12) ($ws[$ci]-12) 10 $(if($ci -eq 0){7.0}else{6.6}) $(if($ci -eq 3){$C.blue}elseif($ci -eq 0){$C.ink}else{$C.muted}) ($ci -eq 0) $(if($ci -eq 0){2}else{1}) | Out-Null
  }
}
AddBox $s 55 428 720 42 $C.green2 "86EFAC" | Out-Null
AddText $s "定位一句话：为 AI 时代的人际通信提供「可验证信任层」，让安全判断从看内容升级为看来源、权限和意图。" 75 442 680 12 8.7 $C.green $true | Out-Null
AddMascot $s 835 402 0.78; AddFooter $s 6

# 7 Roadmap
$s = $pres.Slides.Add(7, $ppLayoutBlank); AddBg $s
AddKickerTitle $s "roadmap" "未来增长路线：从反钓鱼助手升级为通信信任基础设施" "先降低用户被骗概率，再沉淀可验证凭证，最终成为人类与 Agent 共存的信任协议。"
$phases=@(
  @("阶段 1","个人防护","浏览器/聊天插件`n风险提示 + 链接隔离",$C.blue2,$C.blue),
  @("阶段 2","HumanSeal 凭证","高风险动作确认`n生成可验证意图收据",$C.green2,$C.green),
  @("阶段 3","Agent 权限中心","AI 代办授权、日志`n权限撤销与审计",$C.amber2,$C.amber),
  @("阶段 4","开放信任协议","跨平台 SDK/API`n与 E2EE、PQC 共存",$C.lilac,$C.violet)
)
for($i=0;$i -lt 4;$i++){
  $x=70+$i*190
  if($i -lt 3){ $ln=$s.Shapes.AddLine(($x+90),181,($x+210),181); $ln.Line.ForeColor.RGB=RGBHex $C.line; $ln.Line.Weight=2 }
  $o=$s.Shapes.AddShape($shapeOval,($x+64),160,40,40); $o.Fill.ForeColor.RGB=RGBHex $phases[$i][3]; $o.Line.ForeColor.RGB=RGBHex $phases[$i][4]
  AddText $s ([string]($i+1)) ($x+78) 174 10 9 6.2 $phases[$i][4] $true 2 | Out-Null
  AddBox $s $x 225 140 112 $C.white $phases[$i][4] | Out-Null
  AddPill $s $phases[$i][0] ($x+18) 242 56 $phases[$i][3] $phases[$i][4]
  AddText $s $phases[$i][1] ($x+20) 277 100 14 10.2 $C.ink $true | Out-Null
  AddText $s $phases[$i][2] ($x+20) 303 100 26 6.8 $C.muted | Out-Null
}
AddBox $s 75 410 725 52 $C.ink $C.ink | Out-Null
AddText $s "最终目标：AI 可以很强，但每一次重要通信都能回答三个问题：谁在说？谁授权？这件事风险多高？" 100 429 680 12 9.3 $C.white $true | Out-Null
AddMascot $s 835 390 0.78; AddFooter $s 7

if (Test-Path $out) { Remove-Item -LiteralPath $out -Force }
$pres.SaveAs($out)
$pres.Export($preview, "PNG", 1280, 720)
$pres.Close()
$ppt.Quit()
Write-Output $out
