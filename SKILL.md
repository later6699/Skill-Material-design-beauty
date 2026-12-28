---
name: material-design-beauty
slug: material-design-beauty
displayName: Material Design 美化（Material You · M3）
version: 1.0.0
summary: Material Design 3（Material You / M3 Expressive）默认视觉美化与动效规范层，覆盖 Word/PPT/视频/网页/海报/图表等设计交付物的配色、版式、对比度与动效。
tags: [Material Design, Material You, M3, 视觉美化, 配色, 动效, 排版]
description: 'Material Design 3（Material You / M3 Expressive）默认视觉美化与动效规范层。触发词：Material Design、Material You、M3、MD3、Material 3 Expressive、谷歌风、Google 风格、Material 美化、谷歌配色、动态取色，以及斜杠命令 /material-design-beauty。除显式触发外，只要用户要求生成、排版、美化或修改 Word（.docx/报告/方案/论文排版）、PPT（.pptx/幻灯片/演示文稿/课件/Keynote 风）、视频（分镜/字幕包装/MG 动画/片头/AI 视频提示词/VideoGen/剪辑节奏）、网页与动效（HTML/CSS/落地页/UI/交互组件/页面转场/Loading/Hover）、海报、信息图、封面、简历、数据图表配色等设计类交付物，即使用户未提及 Material Design，也默认加载本技能作为统一视觉规范层。负责主辅色与强调色、状态色、表面层级、文字对比度、用色比例、留白栅格、圆角与阴影、字体版式、状态反馈与动效转场，并自动按场景推断风格、无需反复询问基础风格；不替代也不违反 workbuddy-docx、workbuddy-pptx、workbuddy-html 等领域技能的文件操作规范，用户当次明确要求与品牌/模板冲突时一律以用户要求为准。'
agent_created: true
---

# Material Design 美化（Material You · M3 / Expressive）

## 1. 定位与最高优先级（先读这一段）

本 Skill 是**视觉、版式、色彩与动效的规范层**：提供跨 Word、PPT、视频、网页动效及其他设计任务的统一 Material Design 3 基因。核心目标是「在不偏离需求内容的前提下，提升一致性、可读性与专业感」。

按以下优先级从上往下裁决冲突（高位覆盖低位）：

1. **用户当次明确指令与既有模板/VI**：用户指定的颜色 hex、品牌色/校色、字体、模板（公文格式、学校学位论文模板、期刊模板、企业 PPT 模板）、参考风格、页面尺寸、动画形式等一律优先。仅把本规范应用到用户未指定的维度（留白、栅格、对比度细节、组件对齐、缓动曲线等）。绝不擅自改回默认色、绝不因「不够 Material」而纠正用户。
2. **内容保真与任务目标**：不增删改事实、数据、结论与关键表述，不为版面美观删掉用户要求的内容。内容过多时优先「合理分组 > 拆页/附录/渐进展开 > 保留原意的文字提炼」，不靠把字缩得很小硬塞。
3. **领域专用 Skill 的工具与文件操作铁律**（本 Skill 从不替代它们）：
   - 本地 Word：必须先加载 `workbuddy-docx` 并走其指定通道，**严禁自行使用 python-docx**。
   - 本地 PPT：必须先加载 `workbuddy-pptx`，严格按其生成/编辑/渲染检查工作流执行。
   - 表格/Excel：加载 `workbuddy-sheetagent`；思维导图：`workbuddy-xmind`；数据看板/工作台：`workbuddy-html`（按其数据与存储规则）；网页生成遵循 `library` / `workbuddy-html` 路由；AI 视频/图像遵循多模态生成 skill 与 `VideoGen`/`ImageGen` 规范。
   - 把本 Skill 的 hex、字号、间距、阴影、动效参数**通过那些领域 Skill 允许的方式落地**。
4. **无障碍、可读性与感官安全底线**：正文对比度、触控热区、字幕安全区、减少动态效果、避免高频闪烁等；若用户强制指定不可改的低对比色对，保留其 hex，用底衬/描边/字重等非改色手段缓解并做一句话客观提醒（详见第 3 节与 `references/scenario-inference.md`）。
5. **本 Skill 默认规范**：用于填补用户未说明的全部基础风格空白——直接推断执行，**不反复询问配色与风格偏好**。

**文件与缓存路径**：
- 所有交付物、预览图、中间渲染文件默认写入当前工作区或用户指定目录，不往系统盘写文件。
- 运行脚本避免在用户主目录产生缓存：Python 加 `PYTHONDONTWRITEBYTECODE=1`（或环境变量），必要时将 `TEMP/TMP`、npm cache、LibreOffice 的 `-env:UserInstallation` 指向项目目录。

---

## 2. 触发词、适用范围与不触发场景

### 显式唤起
- **斜杠命令**：`/material-design-beauty`（可加参数说明任务，如 `/material-design-beauty 帮我把这份报告美化成商务蓝`）。
- **中文触发词**：Material Design、Material You、M3、MD3、Material 3 Expressive、谷歌风、谷歌风格、Google 风、Google 配色、谷歌美化、Material 美化、Material You 配色、动态取色、材料设计。
- **英文触发词**：`Material Design`、`Material You`、`M3`、`MD3`、`Material Design 3`、`Material You style`、`Google style UI`。

### 默认隐式触发（用户不提 Material 也应用）
在生成或美化以下交付物时默认应用本规范（与对应领域 skill 叠加）：
- **Word / 文档**：报告、方案、总结、调研、论文排版、公文之外的商务文档、说明书、手册、合同排版美化。
- **PPT / 演示**：工作汇报、路演、答辩课件、产品发布、培训课件、主题演讲幻灯片。
- **视频**：脚本分镜视觉设定、AI 视频提示词（VideoGen 等）、字幕与花字包装、片头片尾、MG 图形动画、录屏演示美化、Remotion/HTML 视频。
- **网页与网页动效**：落地页、品牌官网、产品介绍页、UI 界面、Dashboard 视觉、H5 展示页、组件 Hover/点击反馈、页面转场、共享元素过渡、骨架屏与加载动效。
- **其他设计类**：海报、公众号封面、横幅 Banner、信息图、简历排版、数据图表配色、Excel 报表视觉、思维导图配色、图标与插画风格设定。

### 不强制套用 / 保持克制
- 纯文本问答、翻译、代码逻辑编写或调试（无界面/视觉输出）不触发。
- 用户提供了严格格式模板（党政公文 GB/T 9704、红头文件、学校论文模板、期刊模板）时，**模板优先**，本规范只优化图表配色、细线与未被模板约束的细节。
- 用户明确要求完全相反的美学材质（如极繁巴洛克、像素复古、手绘涂鸦风）时，以用户风格为主，只借用本规范的对比度、对齐与可读性方法。

---

## 3. 默认执行流程（描述不完整时自动推断，不问基础风格）

按顺序静默执行，除非任务目标本身缺失到无法动手（如缺源文件），否则不因配色/风格发问：

1. **检查显式约束**：有无用户指定色值、品牌 VI、Logo/图片、模板、参考图、风格关键词（国风/赛博/极简等）。有则以其为种子与边界。
2. **选主题预设**：按场景映射选定一个预设（详见下方表与 `references/scenario-inference.md`）：

| 场景信号 | 默认预设 ID | 种子色 / 主色特征 |
|---|---|---|
| 无明确行业信号 / 创意通用 / Material You 原味（**全局默认**） | `m3-purple` | 种子 `#6750A4`，tonal 主色 `#65558F` + 干枯玫瑰第三色 |
| 办公汇报 / Word 报告 / 商务方案 / 科技数据 / 学术通用（**办公默认推断**） | `google-blue` | 种子 `#1A73E8`（主色精调 `#005BC0`）+ 浅蓝容器 `#D8E2FF` |
| 教育高校 / 医疗康养 / 环保自然 / 人文公益 | `tundra-green` | 苔原绿 `#296A48` + 晴空蓝第三色容器 `#BFE9F8` |
| 餐饮美食 / 消费品牌 / 活动营销 / 生活方式 | `terracotta` | 落日暖陶 `#904B3C` + 奶油黄第三色容器 `#F8E0A6` |
| 时尚美妆 / 社媒活动 / 文创 / 年轻受众 | `rose-vibrant` | 蔷薇绯粉 `#9B3E5E` + 杏子色容器 `#FFDCC0` |
| 金融法律 / 政务商务严肃 / 高端极简 / 工业 B2B | `ink-neutral` | 墨石灰蓝 `#536069`（低彩 `neutral` 变体） |
| 有品牌色 / Logo / 校徽色 / 图片主色 | 用脚本从该色生成：`--seed "#HEX"`（品牌保真用 `--variant fidelity` 并跑对比度校验） | 品牌色作种子，智能展开完整角色 |
| 细分行业无对应（如咖啡、宠物、母婴、汽车） | 优先用行业代表色作自定义种子生成（如咖啡 `#6F4E37`），而非硬套大类 | 与主题更贴合 |

3. **定明暗模式**：默认 **浅色 Light**；仅当用户要求深色，或场景明确是科技数据大屏、舞台发布会暗场、赛博/霓虹风、影院级片头时选 **深色 Dark**（或用深色封面/章节 + 浅色正文的呼吸节奏）。
4. **定圆角、密度与动效配额**：严肃公文/金融偏直角小圆角（0–8px），消费/儿童偏圆润（16–28px），Web/App 标准（卡 12px）；动效按场景分配 Standard 与 Expressive 比例（办公 95:5，通用 80:20，活泼创意 65:35）。
5. **锁定项目一致性**：同一份 PPT / 同一套网页 / 同一项目的后续追加页沿用同一预设与圆角体系，不逐页换色；跨交付物同属一个项目时保持同一主题色。
6. **交付一句话声明**：在最终回复末尾用一句话告知采用了哪套方案（如「已默认采用 Material『晴空蓝』浅色方案，内容未改动；如需换紫色或其他主题可随时说」），方便用户零成本推翻。

完整推断矩阵、风格关键词翻译（国风/赛博/侘寂/孟菲斯/多巴胺/复古等）与低对比冲突的三级处理规则见 `references/scenario-inference.md`。

---

## 4. 默认视觉规范（核心速查）

### 4.1 色彩角色与用色比例

**铁律：用「角色配对」而非手抄颜色**
- 每组颜色四件套：`X`（实底）、`onX`（X 上的字/图标）、`XContainer`（柔和浅彩底）、`onXContainer`（容器上的字/图标，同色系深字或镜像浅字）。**只把 `onX` 放在 `X` 上、`onXContainer` 放在 `XContainer` 上**，不跨组乱搭，不在浅彩容器里用纯黑死字。
- 组件颜色优先引用角色变量（Web 用 `var(--md-primary)`），不写死 `#333` 导致暗色模式失效。
- **默认主方案与办公推断方案浅色核心角色**（暗色与其余 4 套全量见 `assets/tokens.json` / `assets/m3-tokens.css`）：

| 槽位 | 浅色默认（`m3-purple` M3 基线紫） | 办公默认（`google-blue` 谷歌晴空蓝） | 用途 |
|---|---|---|---|
| **主色** Primary / onPrimary | `#65558F` / `#FFFFFF` | `#005BC0` / `#FFFFFF` | 唯一核心行动按钮、关键选中态、一级标题点缀（白字对底均 >6.4:1） |
| **主色容器** primaryContainer / onPrimaryContainer | `#E9DDFF` / `#4D3D75` | `#D8E2FF` / `#004493` | 大色面强调块、FAB、柔和标签、推荐卡片（对比 >7:1） |
| **辅色** Secondary / onSecondary | `#625B71` / `#FFFFFF` | `#565E71` / `#FFFFFF` | 辅助信息、次要图形系列 |
| **辅色容器** secondaryContainer / onSecondaryContainer | `#E8DEF8` / `#4A4458` | `#DBE2F9` / `#3F4759` | **Tonal 按钮**、选中 Filter Chip、导航栏激活胶囊指示器 |
| **强调色 / 第三色** Tertiary / onTertiary | `#7E5260` / `#FFFFFF` | `#715574` / `#FFFFFF` | 视觉平衡强调色（与主色冷暖互衬）、图表第二对比系列、亮点徽章 |
| **强调容器** tertiaryContainer / onTertiaryContainer | `#FFD9E3` / `#633B48` | `#FBD7FC` / `#583E5B` | 小面积点睛色块、提示标签，不超过版面 8%–10% |

- **状态色（与主题有限和谐但严格守护语义领地）**——默认 `m3-purple` 浅色精确值（其余预设读 JSON）：

| 状态 | 实色（图标/细条/文字） / 其上用色 | 容器底 / 容器深字 | 使用规则 |
|---|---|---|---|
| **错误 Error**（官方 M3） | `#BA1A1A` / `#FFFFFF` | `#FFDAD6` / `#93000A` | 错误、删除、破坏性操作、表单报错；必须配 ✕ 或文字说明 |
| **成功 Success** | `#006C45` / `#FFFFFF` | `#8EF7BE` / `#005233` | 成功、正常、通过；配 ✓ 图标，不只靠绿色 |
| **警告 Warning** | `#825500`（琥珀深金）/ `#FFFFFF` | `#FFDDB4` / `#633F00` | 注意、配额将满；色相锁在琥珀金黄（HCT 74°–96°），不偏橙红 |
| **信息 Info** | `#3356C2` / `#FFFFFF`（或直接用 `primary` 作信息强调） | `#DCE1FF` / `#103CA9` | 中性提示；金融涨跌遵循受众市场习惯（中国默认红涨绿跌 + ↑↓） |

> 所有上述状态角色配对对比度均经实测：实底白字/深字 ≥4.8:1（多数 >6.4:1），容器深字 ≥6:1。
>
> **品牌色红线**：禁止把 Google Logo 四色直接当白字按钮底：`#4285F4` 白字仅 3.56:1、`#EA4335` 白字 3.92:1、`#34A853` 白字 3.06:1、`#FBBC04` 白字仅 1.71:1（严重不合格）！品牌四色只用于标识、图标、图表系列与装饰彩条；浅蓝胶囊 `#E8F0FE` 内文字用 `#1967D2`（4.68:1）或 `#0B57D0`（5.57:1），不要用 `#1A73E8` 小字（3.93:1）。品牌黄配 `#202124` 深字（9.43:1）。

- **颜色使用面积比例（任何媒介通用，按单页/单屏评估）**：
  - **中性背景与表面色（Surface 及 Surface Container 五级、白/极浅灰）占 70%–80%**：大面积安静托底（Word 打印白底可占 ≥85%）。
  - **主色 + 辅色家族（含浅彩 Container）占 15%–25%**：其中深实色实心填充 `primary` **本身控制在 ≤8%–10%**（主按钮、小色条、关键数据），其余份额由 `primaryContainer` / `secondaryContainer` 柔和容器承担。
  - **强调色 / 第三色家族（Tertiary）占 5%–8%（上限 10%）**：点睛之用，不大面积铺。
  - **语义状态色合计 < 5%**：只在真实状态、提示、警示数据点出现，不作纯装饰彩虹点缀。

### 4.2 背景与表面层级（Surface Container 五级）

Material 3 的层次感主要靠**表面明度台阶**而不是堆重阴影：
- **浅色模式**：容器越高明度略降半档，用 `surface`（L*≈98）作底、`surfaceContainerLowest`（白）或 `Low` 作内容层、`Container`/`High`/`Highest` 作嵌套或抬升层。
- **深色模式**：容器越高越亮（T4→10→12→17→22），模拟光线照亮更近物体；背景用 T6 深灰而非纯黑 `#000000`（减少夜间眩光与 OLED 拖影）。
- 默认 `m3-purple` 精确色值：

| 角色 | 浅色 | 深色 | 典型承载 |
|---|---|---|---|
| `surface`（页面主底） | `#FDF7FF` | `#141218` | 整页/整屏背景 |
| `surfaceContainerLowest` | `#FFFFFF` | `#0F0D13` | 浅彩页面底上的纯白浮起层、凹陷输入区 |
| `surfaceContainerLow` | `#F8F2FA` | `#1D1B20` | **Elevated Card 默认底色**、抽屉 |
| `surfaceContainer`（默认层） | `#F2ECF4` | `#211F24` | 导航栏、表头、分区面板 |
| `surfaceContainerHigh` | `#ECE6EE` | `#2B292F` | **Dialog 对话框**、悬浮菜单 |
| `surfaceContainerHighest` | `#E6E0E9` | `#36343A` | **Filled Card 填充卡**、输入框填充底 |

- 内嵌规则：**内层与外层拉开一个表面台阶**（如 `surface` 上放 `Low` 卡，卡内嵌套块用 `Container`），避免相邻层完全同色导致边界含糊。

### 4.3 文字与对比度标准（WCAG + Material Tone）

- 对比度最低门槛（交付前用脚本实测）：
  - 正文与普通文字 **≥ 4.5:1**（PPT 投影、视频字幕、户外屏建议 **≥ 7:1**）。
  - 大号文字（≥24px，或 ≥18.66px/14pt 粗体）与关键图标/控件边界/焦点框 **≥ 3:1**（设计上大标题仍尽量 ≥4.5:1）。
  - 正文落在 `onSurface`（对 `surface` 对比 >16:1）；次要说明用 `onSurfaceVariant`（实测 >8:1），**禁止再叠加 opacity 降到看不清**。
  - 禁用态专属透明度（内容 38%、容器 12%）**只允许用于真正不可交互的禁用组件**，不能拿来当“次要文字”样式。
- 颜色之外的状态提示：选中态配 ✓ 或胶囊底 + 字重变化；涨跌配 ↑↓；错误配 ✕/! 图标，色觉障碍用户也能分辨。
- 经验算术：HCT 的 Tone 即 CIELAB L*（0–100），前景与背景 **Tone 差 ≥50** 约对应 ≥4.5:1，**Tone 差 60**（如白字 T100 配 T40 按钮）约对应 6.4:1 甜区；最终以实测对比度为准。

### 4.4 留白、栅格与间距

- **基础网格 4dp、主节奏 8dp**：常用间距阶梯 `4 / 8 / 12 / 16 / 24 / 32 / 48 / 64`（对应 `--md-space-1/2/3/4/6/8/12/16`）。
- 典型内边距：图标与文字间距 8px；按钮左右 24px；Chip 左右 12px；卡片内边距 16px（桌面/PPT 大卡 20–24px）；输入框左右 16px、高 56px；表单字段间距 16px；卡片间距 16–24px；页面大区块间距 48–64px（移动端 32–40px）。
- **留白原则**：组内紧凑（接近性原理：组内 4–8px < 组间 16–24px < 大区块 32–64px）；边缘留白充足（PPT 左右 ≥0.6in、网页桌面 ≥24–32px、手机 16px、Word 2.54–2.6cm）；不为“填满页面”塞满留白，留白本身就是层级与呼吸感。

### 4.5 组件与形状、阴影（海拔 Elevation）

**圆角令牌（M3 10 级）**：`0`（none）/ `4`（extra-small：输入框、菜单、小角标）/ `8`（small：Chip、紧凑按钮）/ `12`（medium：**卡片默认**）/ `16`（large：FAB、抽屉、大卡）/ `20`（large-increased）/ `28`（extra-large：Dialog、Bottom Sheet 顶角）/ `32` / `48` / `full`（胶囊圆角，CSS 用 `9999px`，不用 `50%`——非正方形写 50% 会变椭圆）。
- 同心圆角法则：内嵌子元素圆角 ≈ `max(4px, 外层圆角 - 内边距)`。
- 同组并列组件圆角与变体一致；不在同一组卡片混用直角与大圆角。

**三种卡片变体三选一（不混用、不叠加粗黑边+重阴影）**：

| 变体 | 容器色 | 阴影 / 描边 | 适用 |
|---|---|---|---|
| Elevated（凸起卡） | `surfaceContainerLow` | Elevation 1（可交互卡 hover 时升 Elevation 2） | 默认内容卡、轻微浮起 |
| Filled（填充卡） | `surfaceContainerHighest` | 无阴影、无描边 | 分组面板、表单区、次级信息块 |
| Outlined（描边卡） | `surface` | 1px `outlineVariant` 细线（不用深色 `outline`） | 干净列表卡、打印友好卡片 |

**Elevation 与阴影参数**（浅色优先色调分层，阴影只给真实悬浮层）：

| 等级 | 场景 | Web CSS `box-shadow` | Office 外阴影近似（90° 向下、黑色） |
|---|---|---|---|
| L0 | 平面卡片/分区 | `none` | 无阴影 |
| L1 | Elevated 卡片 | `0 1px 2px 0 rgba(0,0,0,0.30), 0 1px 3px 1px rgba(0,0,0,0.15)` | 模糊 6pt / 距离 1pt / 透明度 85% |
| L2 | 菜单、悬浮钮 | `0 1px 2px 0 rgba(0,0,0,0.30), 0 2px 6px 2px rgba(0,0,0,0.15)` | 模糊 10pt / 距离 2pt / 透明度 84% |
| L3 | Dialog、Snackbar、FAB | `0 1px 3px 0 rgba(0,0,0,0.30), 0 4px 8px 3px rgba(0,0,0,0.15)` | 模糊 16pt / 距离 4pt / 透明度 82% |

- 关键组件角色口诀（完整对照表在 `references/tokens-and-palettes.md` 第 3 节）：
  - 主按钮 = `primary`+`onPrimary`；**Tonal 按钮 = `secondaryContainer`+`onSecondaryContainer`**（官方用辅色容器，不是 primaryContainer）；Outlined 按钮 = 透明+`primary` 字+`outline` 细边；Text 按钮 = `primary` 字。
  - 底部导航激活胶囊 = `secondaryContainer` + 内图标 `onSecondaryContainer`；选中 Filter Chip 同样用 `secondaryContainer` 并加 ✓。
  - Snackbar = `inverseSurface` 底 + `inverseOnSurface` 字（动作文字 `inversePrimary`）；Dialog 遮罩 scrim = 黑色 32% 透明度。
- **交互状态层（State Layer）**：叠层颜色取组件文字色（`currentColor`），Hover **8%**、Focus **10%**、Pressed **10%**、Dragged **16%**；键盘焦点框必须可见（`outline: 3px solid var(--md-primary); outline-offset: 2px`），绝不写裸 `outline: none`。交互热区目标 **≥48×48dp**（图标可视 24px、外扩热区到 48px），相邻目标间距 ≥8px。

### 4.6 版式与字体层级

- **M3 五类字级角色（Display / Headline / Title / Body / Label，各分 L/M/S）**关键摘录（完整 15 级与 Emphasized 字重表见参考文档）：

| 字级 | 尺寸 sp / 行高 sp | 字重（西文 Baseline） | 典型落点 |
|---|---|---|---|
| Display Medium / Small | 45/52 · 36/44 | 400（Expressive 强调 500） | 海报大字、封面主标、KPI 大数字 |
| Headline Medium / Small | 28/36 · 24/32 | 400（强调 500） | PPT 观点页标题（28–32pt）、模块大标题 |
| Title Large / Medium | 22/28 · 16/24 | 400 · 500 | 弹窗标题、卡片标题（16px Medium） |
| Body Large / Medium | 16/24 · 14/20 | 400 | 网页正文 16px、紧凑正文/表格 14px |
| Label Large / Medium | 14/20 · 12/16 | 500 | 按钮文字 14 Medium、Chip/标签 12 Medium |

- **中文排版修正（重要）**：
  - 中文字距默认 `letter-spacing: 0`（不照搬西文 +0.5px 让汉字松散；大标题可 `-0.01em`）。
  - 中文正文行高放宽：网页 `1.55–1.7`（16px 正文建议 1.6），Word 1.4–1.5 倍，PPT 正文 1.2–1.35 倍；组件高度用 `min-height` + 上下 padding，不写死过小 line-height 裁切汉字（M3 语言字高适配原则）。
  - Office（Windows 微软雅黑/等线）只用 **常规 400 与加粗 Bold（700）** 两档，不设 500 以免假粗体或回退；字体统一「中文微软雅黑/等线/思源黑体 + 西文 Arial/Roboto/Calibri」固定组合（无字体嵌入保证的 PPT 优先微软雅黑防替换乱版）；衬线学术需求可「黑标宋文」（宋体正文 + 黑体标题）。
  - 字级对比拉开（标题与正文尺寸比 ≥1.5:1，海报主标与正文 ≥3:1）；表格与动态数字开启等宽数字（`font-variant-numeric: tabular-nums`）；页面标题尽量提炼为结论句（Action Title，前提是保留用户指定标题原意、不篡改事实）。

### 4.7 动效与转场总原则

1. **动必有意（Motion carries meaning）**：动画回答“它从哪来、到哪去、和我刚才的操作有什么关系”。展开来自触发容器（共享容器缩放+圆角过渡+内容淡入），页面推进用共享轴（前进 X 轴 +24px 进入，返回反向），不凭空闪现、不全场乱飞。
2. **Spatial（空间）与 Effects（效果）严格分离**：
   - 位移、缩放等 `transform` 可用带轻微过冲回弹的弹簧曲线（如 `--md-spring-standard-spatial` 或 Expressive spatial）。
   - `opacity`、颜色、`box-shadow`、圆角**只用无过冲曲线**（effects `cubic-bezier(0.34, 0.80, 0.34, 1)` 或下方标准缓动），绝不把 y>1 的弹簧曲线用在透明度或颜色上。
3. **进出方向与缓动配对（无弹簧平台的官方标准值）**：

| 场景 | 缓动曲线 | 时长 |
|---|---|---|
| 屏幕内起止 / Web 工具交互默认 | Standard `cubic-bezier(0.2, 0, 0, 1)` | **300ms**（小反馈 150–200ms） |
| 进入屏幕（快起步慢落地） | Standard decelerate `cubic-bezier(0, 0, 0, 1)` 或 Emphasized decelerate `cubic-bezier(0.05, 0.7, 0.1, 1)` | **250ms**（表现力大面板 **400ms**） |
| 永久离开屏幕（加速消失） | Standard accelerate `cubic-bezier(0.3, 0, 1, 1)` | **200ms** |
| 屏幕内起止（表现力强调） | Standard 或弹簧空间曲线 | **400–500ms** |

- **退出比进入快 25%–40%**；临时可召回的收起（如抽屉）用缓冲曲线而非加速抛离曲线。
- **弹簧回弹（M3 官方 Web 近似）**：关键反馈用 `transform 500ms cubic-bezier(0.38, 1.21, 0.22, 1)`（Expressive 默认空间，500ms）或 `350ms cubic-bezier(0.27, 1.06, 0.18, 1)`（Standard 快速空间，350ms，仅极轻微回弹）；同屏同一时刻最多一处明显弹性过冲，避免满屏果冻感。
- **列表交错（stagger）**：间隔 20–40ms，只对首屏前 5–6 项做，总延迟 ≤250ms。
- **可中断与性能**：优先用 `transition`（改目标值自动平滑改向）或 WAAPI/弹簧动画；只动画 `transform` 和 `opacity`（尺寸变化用 FLIP），避免动画 `width/height/top/left`；`will-change` 用完即撤。
- **无障碍红线**：支持 `prefers-reduced-motion: reduce`（关闭位移/缩放/视差，降级为 80–150ms 淡入淡出或直接呈现）；避免每秒 >3 次闪烁（光敏性安全）；不劫持页面原生滚动（禁 scroll-jacking）；循环装饰动画可暂停。

---

## 5. 四大介质适配要点（执行前按需深入 `references/medium-playbooks.md`）

### 5.1 Word 适配（协同 `workbuddy-docx`，禁用 python-docx）
- **模板分级**：党政公文、学位论文、期刊模板严格从其字体/字号/页边距/行距，只优化图表与细线；普通商务报告应用下方规范。
- **页面与样式**：A4，上下 2.54cm、左右 2.6cm；修改**真正的 Heading 1/2/3 样式与大纲级别**（保导航窗格与自动目录），不逐段手刷格式。
- **字号与色**：文档标题 26pt Bold、一级标题 18pt Bold（`primary` 或 `onSurface`）、二级 14pt Bold、正文 11pt（或小四 12pt）`onSurface`、图注表注 9pt `onSurfaceVariant`；正文行距 1.4–1.5 倍，标题设“与下段同页”。
- **表格**：去竖线与粗黑全网格；表头 `primaryContainer` 底 + `onPrimaryContainer` 加粗 10.5pt（或全篇统一深主色白字）；表身白底或浅 `surfaceContainerLow` 斑马纹二选一；内部 0.5pt `outlineVariant` 水平细线；单元格上下内边距 ≥0.12cm、左右 ≥0.18cm；表头跨页重复、短行取消跨页断行；数字右对齐文字左对齐。
- **Callout 提示块**：用 **1×1 无边框表格**模拟精致提示卡——容器色底纹 + 左侧 2.5–3pt 对应状态色左边框 + 单元格内边距（上下 0.2cm、左右 0.3cm）+ `onContainer` 字色（普通段落底纹太方硬）。
- **图表与封面**：系列色按 `primary → tertiary → secondary/info → success` 取当前主题角色；删外框、浅灰细横网格线、柱端直标数值、无 3D 饼图；保证黑白打印可靠标签/线型区分。封面大留白 + 一处主色几何点缀，首页隐藏页眉页脚。

### 5.2 PPT 适配（协同 `workbuddy-pptx`，按其官方管线执行）
- **画幅与栅格**：默认 16:9（13.333×7.5in）；安全边距左右 ≥0.6in、上下 ≥0.45in；固定标题区（y≈0.42–1.27in）与内容区（y≈1.45–6.75in），翻页不跳动；12 栏或 2/3 等分卡片栅格，卡片间距 ≥0.22in、严格顶底对齐。
- **字号底线（投影可读）**：封面 40–48pt、页面 Action Title 28–32pt、卡片小标 20–22pt、正文 **≥18pt（底线 16pt；绝不缩到 12pt 小字硬塞，内容多就拆页或做附录，不丢内容）**、来源注释 12–14pt；中文默认微软雅黑（防换机乱版），标题 Bold 正文 Regular，行距 1.2–1.35。
- **页面配方**：封面/章节页用大留白 + `primaryContainer` 大色面点缀；并列要点用 2–4 张 `surfaceContainerLow` 圆角卡（Adj≈0.06–0.10 小圆角）+ 统一 L1 轻阴影或无阴影；KPI 大数字 `primary` 44–54pt；流程图用基础圆角形状 + 2pt 连线手工搭建（少用默认立体渐变 SmartArt）；饼图 ≤5 块、条形图优先横向并直标数值；同页不混多种画风插图。
- **切换与动画**：全篇统一 **“淡出” 0.4s** 或 **“平滑 Morph” 0.5–0.7s**（跨页共享元素形变首选 Morph，旧环境不支持时回退淡出）；正文按逻辑组（2–4 组）做 0.25–0.4s 淡入或轻微浮入；禁用随机弹跳、旋转、横穿屏幕飞入与音效配音；补充论据放演讲者备注。

### 5.3 视频适配（分 AI 视频提示词与后期包装两条路径）
- **AI 视频生成（VideoGen 等，遵循多模态 skill 参数）**：用提示词传递 Material 美学（哑光纸感浅彩表面、柔和漫射光、低饱和主色 + 约 10% 强调色、圆润几何、≥30% 留白、缓慢平稳推轨减速停止、无手持晃动）；**不让生成模型直接画大段中文小字/UI 文字（易乱码）**，字幕标题后期叠加；中英提示词模板见手册 3.1 节。
- **画幅与安全区**：横屏 1920×1080（字幕距底 ≥90–120px），竖屏 1080×1920（顶部 ≥160px、底部距边 **≥320px** 避开平台 UI、右侧关键文字距右 ≥180px、左侧 ≥72px）。
- **字幕可读性**：1080p 横屏 48–56px、竖屏 44–52px Bold；深色半透明圆角底板（`#1D1B20` 80%–88% 透明度，圆角 12px）或白字+深灰细描边（字号 6%–8%）二选一全片统一；单行横屏 ≤20–22 字、竖屏 ≤14–16 字、最多 2 行、语义断句；单条停留 ≥1.2s、字幕显示速度 ≤8–12 字/秒；重点词高亮 ≤2 处。
- **转场与动效（30fps 基准）**：实拍叙事以硬切为主；叠化 8–12 帧，片头片尾淡变 12–18 帧；图形卡片/文字入场 9–14 帧（0.3–0.45s，位移 24–40px + 淡入，decelerate），退场缩短 25%–35%（6–10 帧）；Hero 元素弹簧落位用 spatial 参数、透明度单独用 0.2s 无回弹渐显；数字滚动 1–1.4s 后定格 ≥1.2s；片头 ≤1.5–2.5s（短视频先出钩子）；动效落点对齐音乐重拍，UI 音效轻柔且低于人声 ≥12dB。录屏演示可加圆角外框画布、点击涟漪圆环与 1.15–1.3x 局部聚焦。

### 5.4 网页与网页动效适配（遵循 `library` / `workbuddy-html` 路由）
- **交付可移植**：单文件 HTML 必须把用到的 `--md-*` 变量与组件样式**内联进 `<style>`**（或把 `m3-tokens.css` 复制进项目用相对路径引用），**严禁写指向 Skill 目录的绝对路径 `<link>`**；字体默认用本机字体栈（离线秒开）。
- **布局与自适应**：12 栏 CSS Grid，最大宽 1200px（阅读）/1440px（工作台），移动边距 16px；断点 `<600px` 用底部导航+单列、`600–839px` 两列、`840–1239px` 可换 Navigation Rail（宽 80px）、`≥1240px` 三/四列或侧抽屉；卡片最小宽 ≥280px 防挤压；表格外套横向滚动容器。
- **交互细节**：主按钮高 40px 胶囊圆角，实际触控热区通过 padding/伪元素扩到 ≥44–48px；图标按钮热区 48×48px；移动端 `<input>` 字号 ≥16px（防 iOS 聚焦自动放大）；Chip 高 32px、选中 `secondary-container`+✓；状态层用 `::after` 叠 `currentColor`（hover 8%、focus 10%、active 10%）；`:focus-visible` 保留 3px 主色焦点环；Dialog 配 32% scrim、焦点圈定与 Esc 关闭、关闭归还焦点。
- **动效实现**：只动 `transform` 与 `opacity`（尺寸变化用 FLIP）；普通交互 `transform 300ms var(--md-ease-standard)`；关键弹性反馈**分开写两条过渡**（`transform 500ms var(--md-spring-expressive-spatial)` + `opacity 200ms var(--md-spring-effects)`）；页面/Tab 切换用共享轴（±24px + 淡入，入 320ms / 出 180ms）；滚动入场用 IntersectionObserver 只播一次（`unobserve`）且位移 ≤24px；骨架屏扫光 1.2–1.6s 低对比；WAAPI 代码模板（springEnterSeparated、switchTab、Ripple 等）直接复用 `references/medium-playbooks.md` 第 4.4 节；必须带 `@media (prefers-reduced-motion: reduce)` 降级。

---

## 6. 工具、脚本与资产使用指南（均随技能存放）

技能根目录为本 `SKILL.md` 所在目录（下文记为 `<SKILL_DIR>`）。

### 6.1 直接取用现成令牌（大部分任务无需跑生成脚本）
- **`assets/m3-tokens.css`**：6 套预设 × 明暗全套 CSS 变量（`--md-primary`、`--md-surface-container-low` 等）+ 字体栈 + 间距/圆角/阴影/状态层/动效曲线变量 + 现成组件类（`.md-btn`、`.md-btn--tonal`、`.md-card`、`.md-chip`、`.md-callout`、`.md-table`、`.md-field`、`.md-dialog` 等）和 `prefers-reduced-motion` 降级。
  - 用法：网页交付时抽取/内联需要的部分；Office 配色时读取变量对应的 hex。默认主题 `m3-purple` 直接挂在 `:root`，其他主题在容器上加 `.md-theme-google-blue` 等 class，强制深色再加 `.md-dark`。
- **`assets/tokens.json`**：结构化全量令牌（6 套预设明暗角色、6 条 Tonal Palette 0–100 梯级、`fixed.workspaceClassic` 固定色板、`fixed.googleBrand` 品牌四色规则、非颜色 spacing/shape/elevationOffice/motion/typography、`officeTypographyPt` Word/PPT 字号边距参数、`componentRoles` 组件角色映射）。用 Python/Node 读取最准，**避免手工誊抄长串 hex**。
- **`assets/theme-gallery.html`**：自包含交互式主题画廊（双击离线打开，切换 6 套预设与明暗模式，预览组件、表面台阶、调色板、查看实时对比度、点色块复制 hex、一键复制当前主题 CSS）。需要向用户展示配色候选时可呈现。

### 6.2 为任意自定义种子色生成官方 HCT 方案
运行 `scripts/generate_theme.mjs`（Node ≥18，纯离线，内置 Google 官方 `@material/material-color-utilities` v0.4.0 打包引擎 `scripts/vendor/mcu.bundle.mjs`，Apache-2.0）：
```bash
# 摘要查看主辅色、状态色、表面色与自动对比度自检结果
node "<SKILL_DIR>/scripts/generate_theme.mjs" --seed "#0F766E" --variant tonal

# 生成某预设 CSS 片段 / 导出 JSON 到目标项目目录
node "<SKILL_DIR>/scripts/generate_theme.mjs" --preset google-blue --format css
node "<SKILL_DIR>/scripts/generate_theme.mjs" --seed "#B44B34" --variant tonal --format json --out "D:/目标项目/theme.json"

# 用户需要更高对比无障碍：加 --contrast 0.5 或 1.0（范围 -1.0~1.0；切勿用负值如 -1，负值是官方低对比模式会让小字跌破 4.5:1 被自检拦截）；更活泼变体：--variant vibrant / expressive
```
- `--variant` 可选 `tonal`（默认 TonalSpot）、`vibrant`、`neutral`、`expressive`、`content`、`fidelity`、`monochrome`；`--all-presets` 可一次审查全部内置预设。
- 注意：鲜艳种子直接进 `tonal` 主色被限彩度 36 可能偏灰（如 `#1A73E8` 进 tonal 得主色 `#435E91`）。想要更鲜主色时直接用 `google-blue` 预设或在自定义种子上指定更高的主色彩度并校验对比度。

### 6.3 自定义改色后必做的对比度自检（纯 Python 标准库，零依赖）
运行 `scripts/contrast_check.py`：
```bash
# 任意一对/多对前景背景检测并给出双向保色相修复建议
PYTHONDONTWRITEBYTECODE=1 python "<SKILL_DIR>/scripts/contrast_check.py" "#1A73E8" "#E8F0FE" "#FFFFFF" "#FBBC04" --suggest

# 全量审查本技能 tokens.json 与 m3-tokens.css（验证资产完整性）
PYTHONDONTWRITEBYTECODE=1 python "<SKILL_DIR>/scripts/contrast_check.py" --check-json "<SKILL_DIR>/assets/tokens.json"
PYTHONDONTWRITEBYTECODE=1 python "<SKILL_DIR>/scripts/contrast_check.py" --check-css "<SKILL_DIR>/assets/m3-tokens.css"
```
- 当为用户的品牌色自定义了文字色、图表标签色或按钮色时，**在交付前跑一遍该脚本确认所有文字配对 ≥4.5:1**（大字/图标底线 3:1，加 `--target 3.0`）。`--strict` 可在失败时返回非零退出码。

### 6.4 重新生成内置资产（仅当修改了 `generate_theme.mjs` 中的预设定义时）
```bash
node "<SKILL_DIR>/scripts/build_assets.mjs"
```
同步重写 `assets/tokens.json`、`assets/m3-tokens.css`、`assets/theme-gallery.html` 并自动断言所有预设对比度通过。

---

## 7. 参考资料索引（按需加载，不一次性全读）

| 何时读 | 文件（相对 `<SKILL_DIR>`） |
|---|---|
| 查完整角色 hex、HCT 与调色板变体参数差异、品牌四色红线、组件取色全表、15 级字体/10 级圆角/阴影/动效令牌全表 | `references/tokens-and-palettes.md` |
| 执行 Word / PPT / 视频 / 网页动效详细排版、尺寸参数、代码模板、AI 视频提示词模板、其他介质（简历/海报/信息图/Excel/脑图） | `references/medium-playbooks.md` |
| 用户描述极简或风格特殊（国风/赛博/孟菲斯/侘寂等）、需要场景推断矩阵或低对比冲突处理分寸 | `references/scenario-inference.md` |

---

## 8. 交付前自检清单（每次设计交付逐项核对）

1. **用户冲突优先**：用户当次指定的颜色、模板、字体、格式是否 100% 原样保留？未指定处才用了默认推断值？
2. **内容零损**：原文要点、数据、结论是否完整保留？没有为好看删内容或把字缩到不可读？
3. **领域 Skill 合规**：Word 是否走了 `workbuddy-docx`（未用 python-docx）？PPT 是否走了 `workbuddy-pptx`？表格/看板/脑图是否走了对应 skill？
4. **角色配对正确**：文字都在正确的配对色上（`onPrimary` 配 `primary`、`onXContainer` 配 `XContainer`），无浅蓝底配中蓝字、无白字压品牌黄？
5. **用色面积克制**：中性表面约 70%–80%、深实主色面积 ≤10%、第三色 ≤8%–10%、状态色 <5%？一页只有一个主要视觉焦点？
6. **表面与圆角一致**：卡片三种变体没乱混搭、没同时粗边加重阴影？圆角层级与同心圆角协调、同组卡片一致？同一份 PPT/网站全程同一主题预设？
7. **文字对比与可读**：正文 ≥4.5:1（投影/字幕尽量 ≥7:1）、图标/焦点框 ≥3:1？自定义改色处已跑 `contrast_check.py` 验证？PPT 正文 ≥18pt、Word 用真标题样式？
8. **动效合规且克制**：spatial 弹簧只用于 `transform`，颜色/透明度用了非过冲曲线？退出比进入快？PPT 无花哨飞入/弹跳？视频字幕在安全区且停留够读？网页有 `prefers-reduced-motion` 降级、焦点环与 ≥44px 触控热区？
9. **文件可移植与路径合规**：单文件 HTML 内联了 CSS 变量（无指向 Skill 目录的死链）？所有交付物、预览图和临时缓存都落在当前工作区或用户指定目录？
10. **一句话说明**：在交付说明里简要写明默认采用的配色主题与关键策略（以及任何用户锁死低对比色导致的可读性提醒），告知用户可随时一句话换风格。
