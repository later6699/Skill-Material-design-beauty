# Word / PPT / 视频 / 网页动效及其他介质落地手册

本手册说明如何把 Material Design 令牌落到具体介质中。**本 Skill 只管“视觉与动效规范”，不管“用什么底层工具改文件”**——底层操作工具由对应领域专用 Skill 决定，必须优先遵守其硬性工作流。

## 0. 全局路由、文件与内容铁律

1. **领域 Skill 优先协同**
   - 本地 Word（`.docx` / `.doc`）：先加载并严格遵循 `workbuddy-docx`（按其分流使用指定读写通道）。**严禁自行使用 `python-docx` 创建或修改本地 Word 文档**。
   - 本地 PPT（`.pptx` / `.ppt`）：先加载并严格遵循 `workbuddy-pptx` 的创建、编辑、渲染与检查工作流。不要绕开它去手撕 zip XML 或使用其未允许的库。
   - Excel / 表格台账：先加载 `workbuddy-sheetagent`（或指定表格 skill）；思维导图加载 `workbuddy-xmind`。
   - 数据看板、工作台、收集表：加载 `workbuddy-html` 并遵守其数据与存储规则；纯静态展示页/品牌官网可直接编写 HTML。
   - AI 视频 / 图像生成：加载多模态生成相关 skill（如 `buddy-multimodal-generation`）与 `VideoGen` / `ImageGen` 工具规范，按其参数边界执行。
2. **内容保真（美化为内容服务）**
   - 不篡改事实、数据、结论、专有名词；不为“版面好看”删掉用户要求保留的段落、要点或数据。
   - 内容过多导致拥挤时，优先级为：**合理分组 > 拆成多页/附录/折叠详情 > 精简纯修饰性废话（不损原意时）> 微调字号**；绝不靠缩到 10pt 小字或 11pt 投影片挤下所有内容。
   - 不改写用户指定的风格、品牌色、校徽色、企业 VI、学校/期刊模板、公文格式或明确指定的颜色。仅在用户未指定的留白、圆角、阴影、动效曲线、对比度细节处补充 Material 规范。
3. **文件与缓存路径**
   - 所有交付文件、预览图、中间渲染文件、下载资源默认写到当前工作区或用户指定目录；不在系统盘新建文档/缓存/备份。
   - 调用脚本时避免在用户主目录产生临时缓存：
     - Python 脚本运行时设置环境变量 `PYTHONDONTWRITEBYTECODE=1`，避免生成 `__pycache__`；`TEMP`/`TMP`/`TMPDIR` 可指向项目目录下的临时文件夹。
     - 若调用 LibreOffice 把 Office 转 PDF 做预览，附加 `-env:UserInstallation=file://<项目目录>/tmp/lo-profile`（目录需先建或确保可写），把 npm/pip 缓存也指向项目目录。

---

## 1. Word（.docx）适配要点

> 再次强调：以下所有修改均通过 `workbuddy-docx` 规定的工具/接口完成（样式设置、单元格属性、段落属性、分节等），不用 python-docx。

### 1.1 场景分级（先判断文档性质，决定“Material 浓度”）
- **严格模板类**（党政公文 GB/T 9704、学校毕业论文模板、期刊投稿 LaTeX/Word 模板、红头文件、合同标准范本）：
  - **模板优先**：页边距、红头、字体（如标题小标宋/黑体、正文仿宋_GB2312 或宋体、行距 28 磅等）、字号（三号/四号/小四）一律不动！
  - 仅在模板未约束的地方用 Material：内嵌数据图表的配色序列、图表坐标轴/网格线浅灰化、附录表格的细线与内边距优化、页码字体统一。不强行加紫色、圆角卡片或阴影。
- **一般商务/研究/总结/方案/报告/说明书（无硬模板）**：完整应用下方 Material 文档规范。

### 1.2 页面与版心
- A4 纵向（21×29.7cm），页边距建议上 2.54cm、下 2.54cm、左 2.6cm、右 2.6cm（版心宽约 15.8cm）；横向宽表页单独分节。
- 页眉距顶端 1.5cm、页脚距底端 1.5cm；正文左右对齐（中文正文两端对齐视觉整齐，英文单词间距异常时改左对齐）。

### 1.3 字体与段落样式（改样式，不改散兵游勇式局部格式）
- **必须绑定真正的内置标题样式（Heading 1 / 2 / 3 或“标题 1/2/3”）**，并设置正确大纲级别，使导航窗格、交叉引用与自动目录可用。
- 默认字号/间距/色值（角色色取自所选预设的 **light** 角色，印刷白底文档将 `surface` 视为纯白 `#FFFFFF`）：

| 样式名 | 中文字体（Windows 通用） | 西文/数字 | 字号与字重 | 行距与段距 | 文字颜色角色 |
|---|---|---|---|---|---|
| 文档标题 Title | 微软雅黑 / 思源黑体 | Arial / Roboto | 26pt 加粗（报告封面可 28–32pt） | 1.2 倍；段后 12pt | `onSurface`（稳重）或 `primary`（品牌感） |
| 副标题 Subtitle | 微软雅黑 | Arial | 14pt 常规 | 1.3 倍；段后 18pt | `onSurfaceVariant` |
| 标题 1 Heading 1 | 微软雅黑 | Arial | 18pt 加粗 | 1.3 倍；段前 18pt 段后 8pt，与下段同页 | `primary`（清晰锚点）或 `onSurface` |
| 标题 2 Heading 2 | 微软雅黑 | Arial | 14pt 加粗 | 1.35 倍；段前 14pt 段后 6pt，与下段同页 | `onSurface` |
| 标题 3 Heading 3 | 微软雅黑 | Arial | 12pt 加粗 | 1.4 倍；段前 10pt 段后 4pt，与下段同页 | `onSurface` |
| 正文 Normal | 微软雅黑 / 等线（宋体亦可，全篇统一） | Arial / Roboto | 11pt（或中文习惯小四 12pt）常规 | 1.5 倍（小四可用 1.4–1.5 倍或固定 22–24 磅）；段后 6pt；首行缩进按文体（商务报告可不缩进靠段距，传统公文缩进 2 字符） | `onSurface` |
| 图注/表注 Caption | 微软雅黑 | Arial | 9pt（或 9.5pt） | 1.3 倍；图注段后 10pt，表注置于表上方时段后 4pt | `onSurfaceVariant` |

- 字体颜色禁止纯黑 `#000000` 压正文（用 `onSurface` 深灰，打印锐利又不死沉）；不要用 Word 默认蓝色下划线超链接破坏版面——保留超链接功能但可将文字色设为 `primary`、去掉或保留细下划线（全文统一）。

### 1.4 表格美化（Material 数据表）
- 清除 Word 默认“网格表”彩色斜线/粗黑全框线；不使用竖向分割线（或极浅 0.5pt），主要靠**水平细线 + 留白**组织行列（现代瑞士/ Material 表格风）。
- 具体参数：
  - **表头**：底纹填 `primaryContainer`（如晴空蓝 `#D8E2FF`、M3 紫 `#E9DDFF`），文字用 `onPrimaryContainer` **加粗 10.5pt**；若想更商务强对比，可用 `primary` 实底 + `onPrimary` 白字加粗，但全篇表头只选一种方案。
  - **表身**：10.5pt `onSurface`；白底（打印首选）或隔行斑马纹 `surfaceContainerLow`（二选一，浅色斑马纹在屏幕上更清爽，打印也省墨）。
  - **边框**：表头顶部可选 1pt `primary` 细线 + 底部 1pt `primary`；内部行间 0.5pt `outlineVariant` 水平线；左右外框线设为无。
  - **内边距**：单元格上下 ≥0.12cm、左右 ≥0.18cm；垂直对齐设为居中。
  - **对齐与分页**：文字列左对齐、数字列右对齐（或小数点对齐）、短标签列居中；表头行勾选“在各页顶端以标题行形式重复出现”；勾选/取消“允许跨页断行”——短行数据表建议**取消允许跨页断行**防半行撕裂。

### 1.5 Callout 提示框与引用块（1×1 无边框表格法）
Word 段落底纹不支持圆角，直接用普通段落底纹会很方硬。用 1 行 1 列无边框表格模拟 Material Callout：
1. 插入 1×1 表格，宽度适配版心（或栏宽），设置无边框（或四边 0.5pt 同色浅边框）。
2. 单元格底纹填容器色：信息用 `primaryContainer` 或 `infoContainer`、成功用 `successContainer`、提醒用 `warningContainer`、风险用 `errorContainer`。
3. 仅设置单元格**左边框**为 2.5–3pt 实线，颜色取对应的实色角色（`primary` / `success` / `warning` / `error`）作为左侧强调条。
4. 单元格边距：上 0.2cm、下 0.2cm、左 0.32cm、右 0.3cm；内部文字用对应 `on...Container` 色（10.5–11pt），首行可加粗关键词（如“核心结论：”）。
5. 表格前后各留 6pt 间距；提示框跨页时取消“允许跨页断行”。

### 1.6 图表、图片与封面
- 图表系列色顺序（浅色文档）：`primary` → `tertiary` → `secondary`（若与主色太接近可换 `info`）→ `success` → `warning` → `outline`。用 Python 读取 `assets/tokens.json` 当前预设的 `roles` 取 hex 喂给图表，保证和正文主题同色。
- 图表细节：删除外框线；只保留浅水平网格线（`outlineVariant`，0.5pt）；坐标轴文字用 `onSurfaceVariant`；柱/条图直接标注关键数据值（`onSurface`），减少读者来回对照图例；饼图 ≤5 块、不使用 3D 立体饼图与爆炸阴影。
- 黑白/激光打印兼容：给相邻系列使用不同深浅 Tonal（如 T40 主色与 T80 浅彩）或在柱端/线端直接标标签，避免只靠色相区分。
- 插图：图片宽度对齐版心（全宽 15.8cm）或统一分栏宽度，保持原始纵横比不拉伸；图片与图注间距 4pt；多图并列时上下边缘对齐。
- 封面：大面积留白（≥60%），左对齐标题组 + 顶部或底部一条主色几何色块/胶囊色条点缀；避免花哨渐变艺术字、阴影字和剪贴画。页眉页脚在封面隐藏（首页不同/独立分节）。
- 目录：使用 Word 自动目录域；目录样式设为 `onSurface` 文字、`onSurfaceVariant` 点线前导符，一级目录加粗。

---

## 2. PowerPoint（.pptx）适配要点

> 先加载并严格按 `workbuddy-pptx` 的官方工作流生成/编辑与渲染验证；下面给出的是喂给它的设计参数与页面配方。严禁 python-pptx 之外或之内违反该 skill 规则的私自改包行为（总之完全听 `workbuddy-pptx` 的）。

### 2.1 画幅、安全边距与统一基准线
- 默认 **16:9**（13.333 × 7.5 英寸 = 33.867 × 19.05 cm）；用户给模板或指定 4:3、竖版海报尺寸时完全从其尺寸。
- 安全边距（16:9）：左 0.6in、右 0.6in、上 0.45in、下 0.45in；内容可用区宽 12.13in、高 6.6in。
- **全篇位置锁定（模板化节奏）**：固定同一套母版占位，避免翻页时标题/Logo/页码上下乱跳：
  - 标题区：x=0.6in，y=0.42in，w=12.13in，h=0.85in（观点式标题左对齐，不换行成 3 行）。
  - 可选副标/眉标（Kicker，如章节小标签）：y=0.32in，12–13pt 加粗 `primary`；有眉标时主标题 y=0.62in。
  - 内容区：y=1.45in 到 y=6.75in（高 5.3in）。
  - 页脚/页码：右下角或左下角 y=7.05in，11–12pt `onSurfaceVariant`；页码右对齐 x≈12.3in。
- 12 栏隐形栅格：多卡片并排时用等宽等距栅格（如 3 卡：每卡宽约 3.88in，间距 0.24in；2 卡对比：每卡约 5.92in，间距 0.28in），所有卡片顶部与底部严格对齐。

### 2.2 字体与字号（投影可读优先）
- 字体一致性：全篇中文统一一种黑体。**在不确定播放电脑的 Windows 环境，默认用“微软雅黑”**（系统自带、替换风险最低）；明确在装有思源黑体的环境或已嵌入字体时用思源黑体。西文/数字统一 `Arial` 或 `Calibri`（整套 PPT 选一种不换）。不要混用 4 种以上字体。
- 字号下限（强制）：会议室投影正文 **≥18pt**（极限不低于 16pt），页标题 **28–32pt**，卡片小标题 **20–22pt**，注释/数据来源 **12–14pt**（用 `onSurfaceVariant` 色），封面主标题 **40–48pt**（最高 54pt），KPI 大数字 **40–54pt**。
- 字重与行距：标题 Bold，正文 Regular（中文 Office 用 400/700 两档）；标题行距 1.15–1.25，正文行距 1.25–1.35，段后距 6–8pt。正文颜色用 `onSurface`（浅底 `#1A1B20` 等），辅助说明用 `onSurfaceVariant`。
- 项目符号（Bullet）：避免默认大圆黑点配满屏长句。用简短观点句（每行尽量 ≤20–26 汉字，最多 2 行），层级最多 2 级；一级符号可用主色小方块或圆角胶囊标签替代默认圆点。

### 2.3 页面类型配方（Material 组件式构图）
1. **封面**：
   - 浅色版：`surface` 底，左对齐标题组（主标 `onSurface`、副标 `onSurfaceVariant`），右下或右侧放一个大型几何色块/圆角矩形组合（`primaryContainer` 大色面 + 小块 `primary` 或 `tertiary` 点缀，遵循 70-20-10 面积比）。
   - 深色 keynote 版：使用预设 **dark** 角色（背景 `surface` 如 `#111318`，标题 `onSurface` `#E2E2E9`，强调字 `primary` `#ADC7FF`），更有发布会质感。封面一旦用深底，章节页可延续深色、正文页用浅色（形成“深呼吸”节奏），或全篇统一，不要随机忽深忽浅。
2. **目录 / 议程页**：左侧大号标题或竖向 `primary` 色条，右侧 3–5 个圆角胶囊序号（`primaryContainer` 底 + `onPrimaryContainer` 数字）+ 条目文字（`onSurface`，22pt）。当前进行到的章节在后续过渡页高亮。
3. **章节过渡页**：`surface`（或 `primaryContainer` 浅彩整页铺底——整页浅彩是低成本高质感的大色面用法）+ 超大半透明感序号（用 `primary` 或 `onPrimaryContainer`）+ `headline-large` 标题，留白 ≥55%。
4. **标准内容页（观点标题 + 卡片组）**：
   - 标题必须是 **Action Title（结论句）**：把“市场分析”改成“下沉市场贡献了今年 72% 的新增用户”，内容仍然忠实于用户材料，只是提炼原意（若用户给的就是必须原样保留的标题文字，则原样保留）。
   - 下方放 2–4 张 `Filled Card`（`surfaceContainerLow` 底、无阴影或统一 L1 阴影、圆角小圆弧）承载并列要点；每张卡顶部一个小胶囊图标底或短色条（`primary` / `tertiary` 轮换但同排节奏一致）+ 20pt 小标 + 18pt 说明。
5. **KPI 大数字页**：3–4 张 `surfaceContainerLow` 卡片；数值 `primary`（暗色页用暗色方案的 `primary`）44–54pt Bold 左对齐或居中（同排统一）；标签 16pt `onSurfaceVariant`；环比/同比小胶囊用 `successContainer` / `errorContainer`（中国股市红涨绿跌遵循受众习惯），配 ↑/↓ 箭头符号。
6. **对比页（Before/After、方案 A/B）**：左右两张同宽卡片；常规侧 `surfaceContainerLow`（次文字 `onSurfaceVariant`），推荐侧用 `primaryContainer`（或加 2pt `primary` 顶条 + 右上角“推荐”胶囊 `primary` 白字）形成明确视觉倾向。
7. **流程 / 时间轴 / 架构关系页**：
   - 用基础圆角矩形/胶囊形状 + 2pt 连接线手绘 Material 组件流，**少用 Office 默认 SmartArt 的立体渐变样式**。
   - 节点卡片 `primaryContainer` 底 `onPrimaryContainer` 字（关键节点实心 `primary` 白字突出）；连接线用 `outline` 或 `primary`（2–2.25pt），箭头干净小巧，节点等距排布并水平/垂直居中对齐。
8. **数据图表页**：一页聚焦 1–2 个核心图表 + 一句结论注释；删除图表外框与背景填充（透明或与卡片同色）；只留浅灰水平网格线；系列色取 `primary`、辅助对比系列取 `tertiary` 或 `secondary`、弱化背景系列用 `outlineVariant`；直接在柱/点旁标数值。图表涨跌色在中国语境遵循红涨绿跌。
9. **金句 / 总结页**：居中或左对齐大字 `headline-large` / `display-small`（32–40pt），重点短语用 `primary` 变色强调（整句不超过两处变色），下方小字署名 `onSurfaceVariant`；背景可全铺 `primaryContainer` 配 `onPrimaryContainer` 文字（对比度天然 ≥6:1）。

### 2.4 圆角与阴影在 PPT 中的具体值
- 圆角矩形半径控制：Office 圆角矩形“调整值/Adj”按短边比例计算，建议：普通内容卡片 Adj≈0.06–0.10（视觉 10–14pt 小圆角，对应 Material 12dp）、提示胶囊标签 Adj=0.5（两端全圆角）。不要用默认直角灰框，也不要给大卡调出过圆的药丸形。
- 阴影：同页卡片统一用一种深度策略——**优先平涂填充分层（无阴影）**；若用 Elevated 风格，统一施加 L1（模糊 6pt / 距离 1pt / 透明度 85% / 黑色 90° 方向）轻阴影，hover 概念在静态 PPT 中不存在所以不需加。禁止给每行字、每个图标都加外发光或重阴影。

### 2.5 PPT 切换与进入动画映射（Motion carries meaning）
- **全篇切换统一**：默认用 **“淡出”（Fade）0.4s** 或 **“平滑”（Morph）0.5–0.75s**（同一批对象跨页位移/放大/变色时用 Morph，天然实现 Material 的“物体恒常性 + 共享容器展开”！）。
- Morph 使用前提：前后页对应元素需为同一形状或设置了相同的 Morph 命名（如 `!!card1`），且形状/颜色变化幅度适中；不确认环境支持平滑（如老旧 PowerPoint 或 WPS 兼容模式导出视频）时回退为“淡出”。
- 页面内动画原则：
  - 首选 **“淡入”（Fade）** 或轻微 **“浮入”**（向上位移 ≤0.3–0.5cm + 淡入，效果选项设“轻微”）；时长 **0.25–0.4s**。
  - 按逻辑组出现（一次点击出现一组完整观点，或同组卡片设“上一动画之后”间隔 0.08–0.15s 依次淡入），不要逐字弹跳。
  - **禁用清单**：飞入横穿屏幕、随机弹跳、陀螺旋、百叶窗/擦除花哨方向、声音特效（风声、爆炸声、打字机声）。图表需要动画时用“按系列淡入”，不用线条乱飞。
- 演示者备注：不放在页面上的补充论据可写进演讲者备注（保留内容不丢失）。

---

## 3. 视频适配要点（AI 视频提示词、剪辑包装、字幕、MG 动效）

### 3.1 先识别视频任务属于哪一类
- **A. 文生视频 / 图生视频（VideoGen 等生成模型）**：Material 美学作用于**场景、光影、材质、构图、镜头运动**，由提示词传达。
  - 遵循对应生成 Skill 与 VideoGen 参数（画幅、时长、分辨率）要求。
  - **不要要求模型在画面里渲染大量精确中文小字/UI 文字**（极易乱码）；需要清晰标题和字幕时，后期用剪辑工具/HTML/Remotion 叠加。若必须画面带字，只放极短英文单词或 Logo 图形并告知用户风险。
  - **Material 场景提示词模板（按需改主色与场景名词，可直接拼入 VideoGen prompt）**：
    - 英文通用基底（浅色明亮）：`... (scene subject), designed with Google Material Design 3 aesthetic, clean geometric forms with soft rounded corners, matte paper-like surfaces in off-white and soft tinted neutral, subtle tonal layering instead of heavy shadows, accent colors of [主色，如 muted violet #6750A4 and dusty rose] used sparingly (10% accent ratio), generous negative space (over 30% clean space), soft diffused natural lighting, minimalist composition, calm and refined atmosphere, smooth gentle camera dolly-in with soft ease-out deceleration, steady camera, no shaky cam, high detail, clean color grading`
    - 深色氛围基底：把色彩部分替换为 `deep neutral charcoal surfaces (not pure black), soft lavender-grey elevated surfaces, luminous pastel [accent color] accents, soft ambient rim light, high contrast readable focal point`。
    - 中文提示词模板（适配中文优化模型）：`现代极简场景，谷歌 Material You 设计美学，圆润柔和的几何造型，低饱和度[主色名]点缀与暖白/浅灰纸感表面，色彩克制（大面积中性色，小面积强调色），柔和漫射光，细腻哑光材质，画面留白充足、构图干净呼吸感强，镜头缓慢平稳推进、柔和减速停止，无手持晃动，电影级柔和调色`。
  - 镜头运动只选一种主运动（如缓慢推轨 dolly-in 或平稳横移 tracking），不叠加翻滚、快速变焦、剧烈甩镜。

- **B. 后期包装、字幕、MG 动画、录屏演示（剪映 / AE / PR / Remotion / HTML 动画录制）**：完整应用以下像素级规范。

### 3.2 画幅、安全区与字幕规范
- 分辨率与帧率：横屏 16:9 用 1920×1080（或 3840×2160），竖屏 9:16 用 1080×1920；帧率常规口播/叙事 25 或 30fps（电影感可 24fps），UI 动效演示/游戏录屏优先 60fps。
- **竖屏安全区（1080×1920 参考，避开短视频平台 UI 遮挡）**：
  - 顶部留白 ≥160px；底部字幕与关键信息距底边 **≥320px**（避开标题文案、进度条与底部按钮）；左侧 ≥72px；右侧关键文字距右边缘 **≥180px**（避开右侧点赞/评论/分享竖列按钮）。
  - 核心标题与人物脸部放在画面中段偏上（约 y=380–1350 区间）的视觉安全核内。
- **横屏安全区**：四周留 ≥5% 边距（1920 宽左右各留 ≥96px），底部字幕基线距底边 ≥90–120px（即字幕底部 y ≤ 960–990）。
- **字幕样式（默认易读模板）**：
  - 字号（1080p）：横屏 **48–56px**，竖屏 **44–52px**；中文用思源黑体 Bold / 微软雅黑 Bold，英文 Roboto Medium/Bold。
  - 底板或描边二选一（全片统一）：
    - 柔和胶囊底板法（最 Material）：字色 `#FFFFFF` 或 `#F5EFF7` 放在半透明深灰圆角底板上（底色 `#1D1B20` 透明度 80%–88%，圆角 12px，左右内边距 20px、上下 8px），对比度稳定不受花背景影响。
    - 无底板投影/描边法：白字 `#FFFFFF` + 深灰 `#141218` 外描边（宽 3–4px，即字号约 6%–8%）+ 柔和轻微投影（模糊 4–8px、不透明度 40%）；画面很亮时描边必备。
  - 断行与时长：横屏单行 **≤20–22 个汉字**，竖屏单行 **≤14–16 个汉字**，最多 2 行；语义断句（不在词语中间换行）；每条字幕最短停留 ≥1.2s（极短语气词除外），阅读速度控制在 **8–12 字/秒**。
  - 重点词强调：只给核心名词/数字换色（浅底字幕用 `primary` 深主色；深底白字字幕用暗色方案的浅 `primary` 如 `#D0BCFF` / `#ADC7FF` 或品牌强调色），单条字幕高亮 ≤2 处，避免整句五颜六色。
- 标题条 / 人名条（Lower Third）：左下角圆角卡片（圆角 16px），用 `primaryContainer` 底 + `onPrimaryContainer` 主名 + 同族次级文字，或深色半透明卡 + 左侧 4px 主色竖条；停留 3–5s，进场 0.35s、出场 0.25s。

### 3.3 转场与动效时间轴（以 30fps 为基准，其他帧率按比例换算帧数）
- **实拍叙事镜头之间**：以**硬切**为主，遵循动作连贯、视线方向与音乐节拍；Material 转场用于**图形包装、UI 界面、卡片信息层**，不要把花哨形变强加给纪实镜头。
- 转场参数表：
  - 叠化（淡入淡出 cross-dissolve）：**8–12 帧**（0.27–0.4s）；片头黑场淡入 / 片尾淡出 **12–18 帧**（0.4–0.6s）。
  - 图形卡片擦入 / 覆盖切换：横向位移 + 圆角遮罩，**14–20 帧**（0.45–0.65s），曲线用 emphasized decelerate（快出慢落）。
  - 禁止默认滥用：闪白、震屏、画面扭曲旋转、无意义 3D 翻牌、廉价光效转场包（用户明确要求炫酷故障风/卡点快剪等风格时以用户要求为准）。
- UI / 卡片 / 文字动效参数（时长 & 曲线）：
  - 普通信息入场：透明度 0→1 + 位移 24–40px（位移方向表示来源），**9–14 帧（0.3–0.45s）**，用 emphasized decelerate 或 standard decelerate。
  - Hero 卡片 / 关键元素弹性落位：缩放 0.92→1.0 + 位移 32px，用 **spatial 弹簧参数**（如阻尼 damping ratio `0.82`–`0.86`、刚度 stiffness `180`–`260` 或时长 0.45–0.55s 的近似回弹曲线）；**透明度单独用无回弹的 ease-out（0.2s）**，绝不让透明度跟着弹簧过冲闪烁。
  - 退场：时长比入场缩短 **25%–35%**（如 6–10 帧），永久离场用 accelerate 曲线加速淡出并移出画框。
  - 列表交错入场：相邻项延迟 **1–3 帧（约 30–100ms，Web 密集列表建议 20–40ms）**，且只对首屏前 5–6 项使用，总延迟不超过 0.3s。
  - 数字 KPI 滚动：计数动画 **1.0–1.4s** 减速停稳，停稳后**定格保留 ≥1.2s** 供阅读。
- 片头与片尾：短视频前 3 秒是留存关键——**片头 Logo 演绎控制在 ≤1.5–2.5s**（或直接省掉长片头，先出钩子画面再在角落落 Logo）；片尾落版停留 **1.5–2.5s** 静帧方便扫码/关注。
- 声音配合：动效落位点对准音乐重拍或音效瞬态；UI 动作音效选干净短促的 soft pop / click / whoosh，音量压在人声之下（相对人声低 ≥12dB），不是每个动画都要配音。

### 3.4 屏幕录制演示的 Material 包装
- 把直录的手机/电脑窗口放进干净画布：背景用主题 `surface` 或 `primaryContainer` 浅彩纯色/极柔和同色系渐变，录屏窗口加 12–24px 圆角 + L2/L3 轻阴影；手机录屏可配简约机身外框。
- 鼠标操作反馈：点击处出现 M3 涟漪圆环（从 16px 扩散到 64–96px，透明度 0.3→0，时长 0.35s，用主色浅色），让观者看清点在哪里；鼠标移动平滑插值，避免瞬移乱跳。
- 局部聚焦：关键小按钮区域平滑放大 1.15–1.3 倍（0.4s standard spatial），周围可加 20% 暗角遮罩突出焦点，讲解完平滑缩回。

---

## 4. 网页与网页动效适配要点

### 4.1 交付形态与协同规则
- 涉及数据工作台、看板、表单收集、存储：先加载 `workbuddy-html`，按其 DataStore / 存储规则实现；将本 Skill 的 Material 令牌、配色、组件与动效应用在其视觉层。
- **单文件便携性铁律**：交付单个 `.html` 文件给用户时，把所需的 `:root` / 主题色变量与组件样式**内联复制进该 HTML 的 `<style>` 标签中**，或把 `m3-tokens.css` 复制到用户网页项目目录中用相对路径引用。**严禁**在交付给用户的 HTML 里写 `<link href="D:/tools/workbuddy-skills/.../m3-tokens.css">` 这种本机绝对路径（文件拷走或发给别人就失效）。
- 多文件前端项目（React/Vue/Vite）：可把 `m3-tokens.css` 复制进项目的 `src/styles/` 并在入口引入；框架主题配置（如 Tailwind theme、CSS Modules）映射到 `--md-*` 变量，保持语义角色命名。
- 字体加载：默认使用本机系统字体栈（已在 `--md-font-plain` 配置，零网络阻塞、离线可用）；用户要求高度还原 Google Sans / Roboto 且允许联网时，才引入 Google Fonts 链接，并保留完整中文回退栈与 `font-display: swap`。

### 4.2 布局栅格、断点与自适应结构
- 页面容器：`max-width: 1200px`（阅读/品牌页）或 `1440px`（工作台），居中；水平内边距桌面 24–32px、平板 24px、手机 16px。垂直区块间距桌面 56–72px、移动 32–40px。
- 网格系统：CSS Grid `grid-template-columns: repeat(12, minmax(0, 1fr))` + `gap: 24px`（移动 `gap: 16px`）；卡片列表用 `repeat(auto-fill, minmax(min(100%, 280px), 1fr))` 防超小屏溢出。
- 断点与导航形态（Material 自适应布局）：
  - `< 600px` 手机竖屏：单列；导航用底部 **Navigation Bar**（目的地 3–5 个）或抽屉菜单；卡片全宽；避免固定像素宽度表格撑破屏幕（表格外层套 `overflow-x: auto`）。
  - `600px – 839px` 大屏手机/小竖板：2 列卡片网格；内边距 24px。
  - `840px – 1239px` 平板/小桌面：侧边 **Navigation Rail**（宽 80–88px）+ 主内容 2–3 列。
  - `≥ 1240px` 桌面宽屏：可展开标准侧抽屉（宽 256–280px，`surfaceContainerLow`）+ 3–4 列卡片。
- 触控与点击热区：
  - 主按钮视觉高 40px，但通过 `padding` 或 `::before` 扩展确保**实际可点击热区 ≥44–48px**（纯触屏产品按 48px）；图标按钮可视图标 24px、按钮盒子 `48px × 48px`。
  - Chip 高 32px，但相邻 Chip 间距 ≥8px，触屏端可加到 36–40px 高。相邻点击目标间距 ≥8px。
  - 表单输入框高 56px，标签字号 ≥14px（避免 iOS 输入时页面自动缩放——iOS 对小于 16px 的 input 聚焦会自动放大页面！移动端 input 字号设为 **16px**）。

### 4.3 状态层、焦点与组件细节
- 所有可交互元素使用统一状态层（参考 `assets/m3-tokens.css` 的 `.md-interactive`）：
  - 用 `::after` 伪元素 `background: currentColor` 叠加 hover 8%、focus 10%、pressed 10% 不透明度，自动继承文字色（主按钮叠白 8%，描边按钮叠主色 8%），比手写死半透明黑/白更精准。
- 键盘可达（硬性要求）：
  - 绝不写全局 `outline: none` 而不加替代样式。统一写 `:focus-visible { outline: 3px solid var(--md-primary); outline-offset: 2px; }`。
  - 自定义 `<div onclick>` 不可访问——优先用原生 `<button>`、`<a>`、`<input>`；若必须用 div 模拟按钮，补 `role="button"`、`tabindex="0"` 与 Enter/Space 键监听。
  - 对话框（Dialog）：打开时焦点移入首个可操作控件、Tab 焦点限制在弹窗内循环（focus trap）、按 Esc 关闭、关闭后焦点还给触发它的按钮；弹窗显示时背景加 `.md-scrim`（`rgba(0,0,0,0.32)`）。
- 图片与图标：图标统一一套线性/圆角图标风格（Material Symbols Rounded 风格：笔画 2px 左右、端点圆角、视觉重量一致），不要混用线性与粗块面多种图标库；装饰图加空 `alt=""`，信息图写准确 `alt` 文本。
- 深色模式：优先通过给容器切换 `.md-dark` 或主题 class 实现；若跟随系统 `@media (prefers-color-scheme: dark)`，确保切换的是整套 `--md-*` 变量，而不是单独把某几个背景改黑（半改黑会出现黑底黑字）。深色模式下阴影辨识度弱，更依赖 `surfaceContainer` 明度台阶（T4→10→12→17→22）分层。

### 4.4 网页动效代码模板（直接可用、区分 Spatial 与 Effects）

#### 模板 A：按钮/卡片/标签的基础过渡与弹簧过渡（推荐写法）
```css
/* 1. 普通工具型交互：同一条曲线管所有属性（300ms standard） */
.ui-btn {
  transition: transform 300ms var(--md-ease-standard),
              background-color 200ms var(--md-spring-effects),
              box-shadow 200ms var(--md-ease-standard);
}
.ui-btn:active { transform: scale(0.97); }

/* 2. 关键反馈（如点赞、收藏、选中）：Spatial 与 Effects 严格分开！ */
.hero-card {
  transition:
    transform 500ms var(--md-spring-expressive-spatial), /* y>1 回弹只允许给 transform */
    opacity 200ms var(--md-spring-effects),               /* 透明度绝不过冲 */
    border-radius 200ms var(--md-ease-standard),          /* 圆角不过冲，平滑形变 */
    box-shadow 200ms var(--md-spring-effects);
}
.hero-card[aria-pressed="true"] { transform: scale(1.04); }

/* 3. 面板/弹窗进入与退出（退出更快） */
.modal-panel {
  transition: transform 350ms var(--md-ease-emphasized-decelerate),
              opacity 200ms var(--md-spring-effects);
}
.modal-panel.is-exiting {
  transform: translateY(16px) scale(0.98);
  opacity: 0;
  transition: transform 200ms var(--md-ease-standard-accelerate),
              opacity 150ms var(--md-ease-standard-accelerate);
}
```

#### 模板 B：Web Animations API（WAAPI）实现可中断弹簧位移 + 平滑改向
```js
// 位移用弹簧近似曲线，透明度用普通缓动；再次触发时先 cancel 再用当前计算样式起步，避免跳变
export function springEnter(el, { dx = 0, dy = 32 } = {}) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) {
    el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 120, fill: 'both' });
    return;
  }
  el.getAnimations().forEach(a => a.cancel());
  el.animate(
    [
      { transform: `translate(${dx}px, ${dy}px) scale(0.96)`, opacity: 0 },
      { transform: 'translate(0, 0) scale(1)', opacity: 1 }
    ],
    {
      duration: 500,
      easing: 'cubic-bezier(0.38, 1.21, 0.22, 1.00)', // 注意：opacity 若共享长曲线过冲无害，但仍建议分开
      fill: 'both'
    }
  );
}
// 更严谨的双轨分离写法（transform 走空间弹簧、opacity 走 200ms 渐显）：
export function springEnterSeparated(el, dy = 28) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) {
    el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 120 });
    return;
  }
  el.getAnimations().forEach(a => a.cancel());
  el.animate(
    [{ transform: `translateY(${dy}px)` }, { transform: 'translateY(0)' }],
    { duration: 500, easing: 'cubic-bezier(0.38, 1.21, 0.22, 1.00)' }
  );
  el.animate(
    [{ opacity: 0 }, { opacity: 1 }],
    { duration: 200, easing: 'cubic-bezier(0.34, 0.80, 0.34, 1.00)' }
  );
}
```
（注：上面注释提示了合写 keyframe 的隐患，实际使用优先调用 `springEnterSeparated`。）

#### 模板 C：共享轴（Shared Axis）页面/标签切换
```js
// 前进/下一页：新页面从右侧 +24px 淡入（decelerate 350ms），旧页面向左 -24px 淡出（accelerate 200ms）
// 返回/上一页：方向反转（新页从 -24px 进入）。位移幅度保持 16~32px 轻量，不做横穿全屏的大幅飞动。
function switchTab(inEl, outEl, forward = true) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const dir = forward ? 1 : -1;
  if (outEl) {
    outEl.animate(
      [{ opacity: 1, transform: 'translateX(0)' }, { opacity: 0, transform: `translateX(${-24 * dir}px)` }],
      { duration: reduce ? 80 : 180, easing: 'cubic-bezier(0.3, 0, 1, 1)' }
    ).onfinish = () => { outEl.hidden = true; };
  }
  inEl.hidden = false;
  inEl.animate(
    [{ opacity: 0, transform: `translateX(${24 * dir}px)` }, { opacity: 1, transform: 'translateX(0)' }],
    { duration: reduce ? 100 : 320, easing: 'cubic-bezier(0, 0, 0, 1)', delay: outEl && !reduce ? 60 : 0 }
  );
}
```

#### 模板 D：IntersectionObserver 首屏入场（只播一次、无滚动劫持）
```js
const io = new IntersectionObserver(entries => {
  for (const e of entries) {
    if (!e.isIntersecting) continue;
    e.target.classList.add('is-inview'); // 配合 CSS: opacity 0->1 + translateY(20px->0)，420ms emphasized-decelerate
    io.unobserve(e.target);              // 只播一次，来回滚动不反复闪
  }
}, { threshold: 0.12 });
document.querySelectorAll('[data-reveal]').forEach(el => io.observe(el));
```

#### 模板 E：轻量 Material 涟漪（可选，仅用于核心按钮/卡片点击点反馈）
```js
function attachRipple(btn) {
  btn.classList.add('md-ripple-host'); // position: relative; overflow: hidden;
  btn.addEventListener('pointerdown', e => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = btn.getBoundingClientRect();
    const size = Math.max(r.width, r.height) * 2.2;
    const ink = document.createElement('span');
    ink.style.cssText = `position:absolute;pointer-events:none;border-radius:50%;` +
      `width:${size}px;height:${size}px;left:${e.clientX - r.left - size/2}px;top:${e.clientY - r.top - size/2}px;` +
      `background:currentColor;opacity:0.12;transform:scale(0);`;
    btn.appendChild(ink);
    ink.animate(
      [{ transform: 'scale(0)', opacity: 0.12 }, { transform: 'scale(1)', opacity: 0 }],
      { duration: 380, easing: 'cubic-bezier(0.2, 0, 0, 1)' }
    ).onfinish = () => ink.remove();
  });
}
```

#### 动效性能与降级清单
- 优先动画 `transform` 与 `opacity`；避免直接动画 `width/height/top/left/margin`（会触发整页 reflow）。需要平滑改变卡片尺寸/位置时用 **FLIP**（记录 First 位置 → 应用最终布局 → 记录 Last → 用反向 `transform: translate(dx,dy) scale(sx,sy)` 做 Invert → Play 播放 transform 归零），并注意 scale 形变时内部文字失真可通过给内层反向缩放解决。
- `will-change: transform` 只在动画开始前加、结束后 `remove`，不常驻几百个元素。
- 列表首次入场 stagger 20–40ms（前 6 项以内），不要给 100 行长列表逐项延迟导致最后一行 3 秒后才出现。
- `prefers-reduced-motion: reduce` 下关闭空间位移/缩放/视差，改为 80–150ms 纯淡入淡出或直接呈现；图片轮播若自动播放提供暂停按钮。
- 骨架屏与 Loading：骨架块背景 `var(--md-surface-container)`，扫光动画 1.4s 低幅度；Progress 线性条用 `primary` 在 `surfaceContainerHighest` 上滑动，不用花哨彩虹 spinner。

---

## 5. 其他常见设计介质速查

1. **简历 / CV**：
   - 内容清晰与机器可读（ATS）优先：单栏或左 2.8cm 右主栏双栏，姓名 22–26pt Bold，章节标题 12–13pt Bold（`primary` 或 `onSurface` + 底部 0.75pt `outlineVariant` 细线），正文 10–11pt `onSurface`、行距 1.35–1.45。
   - 不用深色满版底、不用技能进度条“熟练度 80%”（主观且无信息量）、图标克制。黑白打印测试必须清晰。
2. **海报 / 公众号封面 / 横幅 Banner**：
   - 主标题与正文/副标字号比 ≥3:1（如 96px 主标配 28–32px 副标），主标题字数精简放大，一个视觉焦点。
   - 用大面积浅彩圆角色面（圆角 24–48px）作标题承载板或分割版面，强调色（Tertiary）点缀小标签；留白 ≥30%。中文字务必后期在排版工具中加（AI 生图只做底图并预留干净留白区）。
3. **信息图 / 数据长图**：
   - 纵向单线叙事流，每节一个编号胶囊（`primaryContainer` + `onPrimaryContainer`）+ 小标题 + 图表/说明；固定栅格与左右边距，图表全部扁平 2D，刻度从 0 起（条形图严禁截断 Y 轴夸大差异）。
4. **Excel / 数据表格美化**（经 `workbuddy-sheetagent` 执行）：
   - 表头 `primaryContainer` 底 + `onPrimaryContainer` 加粗（或 `primary` 底白字），冻结首行首列，自动筛选；隐藏多余默认网格线，改浅灰细边框（`outlineVariant`）或仅下框线。
   - 数据条（Data Bars）用 `primary` 同色系浅色；色阶用单色 Tonal（T90→T40）代替刺眼红黄绿三色阶；涨/跌用国内红涨绿跌或用户指定习惯，并确保文字数字本身可读（条件格式只给浅底深字配对）。
5. **思维导图**（经 `workbuddy-xmind` 执行）：
   - 中心主题实心 `primary` 白字圆角胶囊，一级分支用 Tonal 浅彩分支卡片（`primaryContainer` / `secondaryContainer` / `tertiaryContainer` 轮换，保持同一分支的子节点同色），连线用 `outlineVariant`，文字用各容器对应的 `onContainer` 保证可读；不要每个节点随机彩虹色。
