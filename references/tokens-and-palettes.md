# Material Design 色彩、组件与令牌全量参考

本文件提供完整的颜色角色表、调色板参数、组件取色规则、字体/形状/海拔/动效令牌。所有标注为「预设」的 hex 均由 Google 官方 `@material/material-color-utilities` v0.4.0 通过 HCT 生成并经 WCAG 实测，或与 `assets/tokens.json` 完全一致。

---

## 1. 色彩底层逻辑（为什么这样配色才好看）

1. **用 HCT 而非 HSL 管理明度**
   - HCT = Hue（CAM16 感知色相）+ Chroma（CAM16 彩度）+ Tone（等于 CIELAB `L*`，0=纯黑，100=纯白）。
   - HSL 的 Lightness=50% 时，黄与蓝的真实感知明度相差极大（官方示例 Tone 33~96）；HCT 的 Tone 直接对应人眼明暗与 WCAG 对比度。
   - 经验法则：前景与背景 **Tone 差 ≥ 50** 基本保证 ≥4.5:1；**Tone 差 ≥ 60**（如 T100 白字配 T40 主按钮）落在约 6.4:1 的「舒适甜区」。自定义改色后务必用脚本实测，不要只靠公式估算。
2. **角色配对（Color Roles）而非手抄色值**
   - 每组颜色固定四件套：`X`（实底/强调）、`onX`（放在 X 上的字/图标）、`XContainer`（大面积柔和容器底）、`onXContainer`（放在容器上的字/图标）。
   - 铁律：`onX` 只能放在 `X` 上，`onXContainer` 只能放在 `XContainer` 上；不要跨组混用（如把 `onSurfaceVariant` 放到 `primaryContainer` 上）。
   - 浅彩容器里要「同色深字」（`onPrimaryContainer` 配 `primaryContainer`），不要直接放纯黑字或低饱和灰字。
3. **静态基线 vs 动态生成（为什么网上 M3 紫有两套 hex）**
   - **静态基线 token（Baseline 手写规范）**：`primary=#6750A4`（白字 6.44:1）、`primaryContainer=#EADDFF`、`onPrimaryContainer=#4D3D75`（7.27:1；旧版为 `#21005D` 13.32:1）、`surface=#FEF7FF`（T98）、`onSurface=#1D1B20`（16.23:1）、`onSurfaceVariant=#49454F`（8.88:1）；深色 `primary=#D0BCFF`、`onPrimary=#381E72`（7.71:1）、`surface=#141218`、`onSurface=#E6E0E9`（14.35:1）。
   - **默认 TonalSpot 算法从种子 `#6750A4` 实时生成**：主色 T40 受彩度 36 限制变为 `#65558F`，容器 `#E9DDFF`，表面 `#FDF7FF`。两者都是官方 M3，只是来源不同。
   - 需要精确复刻 `#6750A4` 品牌紫时：直接使用静态基线 hex（固定色），或在 `generate_theme.mjs` 输出后手动替换该角色并跑 `contrast_check.py` 复核。
4. **调色板变体（Variant）参数与实测差异（重要避坑）**
   - `TonalSpot`（默认 Material You）：Primary 彩度上限 **36**，Secondary **16**，Tertiary **24** 且 CAM16 色相偏移 **+60°**，Neutral 彩度 **6**，Neutral Variant **8**。
     - **关键避坑**：若把鲜艳的 `#1A73E8`（HCT 彩度约 65）直接喂给 `TonalSpot`，主色 T40 会被压成偏灰的石板蓝 `#435E91`；若把中性灰 `#3C4043` 喂给 `TonalSpot`，因彩度上限固定 36 反而会算出蓝青色 `#1B6585`。
     - 本 Skill 的解法：`google-blue` 预设保留 `tonal` 的表面与辅色体系，但用 `primaryChroma: 60` 覆盖主色梯，使 T40 精确产出鲜亮的 `#005BC0`（白字 6.45:1）；`ink-neutral` 预设改用 `variant: neutral`（Primary 彩度 12），产出沉稳墨石灰 `#536069`。
   - `Vibrant`：主色尽量拉满色域彩度（饱和度高、视觉冲击强），Tertiary 色相偏移约 +30°；适合活动海报、年轻品牌、局部强调，不建议直接做长文阅读页的大面积主色。
   - `Neutral`：低彩灰阶（Primary C=12），适合金融、法律、政务、极简高端。
   - `Content` / `Fidelity`：主色与容器忠实保留种子色本身明度/彩度特征（`Content` 容器常为种子原色；`Fidelity` 第三色不随意偏转）；适合严格品牌 VI 或壁纸内容取色，但**必须跑对比度审查**确认所有角色配对（官方库会用对比度算法解算 on 色）。
   - CAM16 的 +60° 色相旋转在感知空间极其和谐（实测 TonalSpot T90 容器）：紫→干枯玫瑰粉 `#FFD9E3`、蓝→兰花粉紫 `#FBD7FC`、苔绿→晴空蓝 `#BFE9F8`、暖陶→奶油黄 `#F8E0A6`、蔷薇粉→杏子色 `#FFDCC0`。这就是第三色好看又不打架的原因。
5. **Tonal Palette 同明度台阶的收敛现象**
   - 同色相低彩度的 Secondary 与高彩度的 Primary 在 T90（或 T100/T0 极值）可能算出相近甚至相同的 hex（如暖陶预设中 `primaryContainer` 与 `secondaryContainer` 都为 `#FFDAD3`）。这是色域物理边界所致，不是错误；组件区分应依赖各自角色配对与实底 T40 的差异。
6. **彩度与情绪的分配**
   - 算法保证「和谐与可读」，不自动保证「惊艳」。需要惊艳时：手工微调高亮色对（让高光向邻近色相偏移，如蓝提光偏电青、红提光偏暖粉，避免 RGB 直线插值发灰发浑），或引入 Vibrant 第三色小面积点睛。

---

## 2. 内置 6 套主题预设完整角色速查

> 全量字段（含 `surfaceDim/Bright`、反色组、全部 Tonal 梯子）见 `assets/tokens.json`；直接可用的 CSS 变量见 `assets/m3-tokens.css`。
> 除基础角色外，每套预设均含 `error`（官方）及经有界和谐与自动对比度求解的 `success` / `warning` / `info` 四件套角色。

### 2.1 `m3-purple` — M3 基线紫（全局默认）
- 种子 `#6750A4`，`tonal`；适用：Material You 原味、品牌创意、通用展示、无特定场景时的默认。
- 文字配对最低对比度：浅色 6.44:1 / 深色 7.18:1（全部 ≥AA，正文达 AAA）。

| 角色 | 浅色 Light | 深色 Dark |
|---|---|---|
| primary / onPrimary | `#65558F` / `#FFFFFF` | `#CFBDFE` / `#36275D` |
| primaryContainer / onPrimaryContainer | `#E9DDFF` / `#4D3D75` | `#4D3D75` / `#E9DDFF` |
| secondary / onSecondary | `#625B71` / `#FFFFFF` | `#CBC2DB` / `#332D41` |
| secondaryContainer / onSecondaryContainer | `#E8DEF8` / `#4A4458` | `#4A4458` / `#E8DEF8` |
| tertiary（强调） / onTertiary | `#7E5260` / `#FFFFFF` | `#EFB8C8` / `#4A2532` |
| tertiaryContainer / onTertiaryContainer | `#FFD9E3` / `#633B48` | `#633B48` / `#FFD9E3` |
| surface / onSurface | `#FDF7FF` / `#1D1B20` | `#141218` / `#E6E0E9` |
| surfaceContainerLowest | `#FFFFFF` | `#0F0D13` |
| surfaceContainerLow | `#F8F2FA` | `#1D1B20` |
| surfaceContainer | `#F2ECF4` | `#211F24` |
| surfaceContainerHigh | `#ECE6EE` | `#2B292F` |
| surfaceContainerHighest | `#E6E0E9` | `#36343A` |
| onSurfaceVariant / outlineVariant | `#49454E` / `#CAC4CF` | `#CAC4CF` / `#49454E` |
| inverseSurface / inverseOnSurface | `#322F35` / `#F5EFF7` | `#E6E0E9` / `#322F35` |
| error / onError | `#BA1A1A` / `#FFFFFF` | `#FFB4AB` / `#690005` |
| errorContainer / onErrorContainer | `#FFDAD6` / `#93000A` | `#93000A` / `#FFDAD6` |


### 2.2 `google-blue` — 谷歌晴空蓝（办公/汇报默认推断）
- 种子 `#1A73E8`，`tonal` + `primaryChroma: 60`；适用：Word 报告、PPT 商务汇报、科技数据、学术论文图表、官网。
- 文字配对最低对比度：浅色 6.45:1 / 深色 7.18:1。

| 角色 | 浅色 Light | 深色 Dark |
|---|---|---|
| primary / onPrimary | `#005BC0` / `#FFFFFF` | `#ADC7FF` / `#002E68` |
| primaryContainer / onPrimaryContainer | `#D8E2FF` / `#004493` | `#004493` / `#D8E2FF` |
| secondary / onSecondary | `#565E71` / `#FFFFFF` | `#BFC6DC` / `#283041` |
| secondaryContainer / onSecondaryContainer | `#DBE2F9` / `#3F4759` | `#3F4759` / `#DBE2F9` |
| tertiary（强调） / onTertiary | `#715574` / `#FFFFFF` | `#DEBCDF` / `#402843` |
| tertiaryContainer / onTertiaryContainer | `#FBD7FC` / `#583E5B` | `#583E5B` / `#FBD7FC` |
| surface / onSurface | `#F9F9FF` / `#1A1B20` | `#111318` / `#E2E2E9` |
| surfaceContainerLowest | `#FFFFFF` | `#0C0E13` |
| surfaceContainerLow | `#F3F3FA` | `#1A1B20` |
| surfaceContainer | `#EDEDF4` | `#1E1F25` |
| surfaceContainerHigh | `#E8E7EE` | `#282A2F` |
| surfaceContainerHighest | `#E2E2E9` | `#33353A` |
| onSurfaceVariant / outlineVariant | `#44474F` / `#C4C6D0` | `#C4C6D0` / `#44474F` |
| inverseSurface / inverseOnSurface | `#2F3036` / `#F0F0F7` | `#E2E2E9` / `#2F3036` |
| error / onError | `#BA1A1A` / `#FFFFFF` | `#FFB4AB` / `#690005` |
| errorContainer / onErrorContainer | `#FFDAD6` / `#93000A` | `#93000A` / `#FFDAD6` |


### 2.3 其余 4 套核心角色速查（全量与状态色见 `assets/tokens.json`）

| 预设 ID / 适用场景 | 模式 | primary / onPrimary | primaryContainer / onContainer | tertiaryContainer / onContainer | surface / onSurface | secondaryContainer / onContainer |
|---|---|---|---|---|---|---|
| `tundra-green 苔原绿（教育/医疗/环保/人文）` | Light | `#296A48` / `#FFFFFF` | `#ADF2C6` / `#075232` | `#BFE9F8` / `#224C58` | `#F6FBF4` / `#171D19` | `#D1E8D6` / `#374B3E` |
| `tundra-green` | Dark | `#92D5AB` / `#003920` | `#075232` / `#ADF2C6` | `#224C58` / `#BFE9F8` | `#0F1511` / `#DFE4DD` | `#374B3E` / `#D1E8D6` |
| `terracotta 落日暖陶（消费/餐饮/活动/生活）` | Light | `#904B3C` / `#FFFFFF` | `#FFDAD3` / `#733426` | `#F8E0A6` / `#544519` | `#FFF8F6` / `#231917` | `#FFDAD3` / `#5D3F39` |
| `terracotta` | Dark | `#FFB4A4` / `#561F13` | `#733426` / `#FFDAD3` | `#544519` / `#F8E0A6` | `#1A110F` / `#F1DFDB` | `#5D3F39` / `#FFDAD3` |
| `rose-vibrant 蔷薇绯粉（时尚/社媒/文创）` | Light | `#9B3E5E` / `#FFFFFF` | `#FFD9E1` / `#7D2747` | `#FFDCC0` / `#613F1F` | `#FFF8F8` / `#22191B` | `#FFD9E1` / `#5B3F46` |
| `rose-vibrant` | Dark | `#FFB1C6` / `#600E30` | `#7D2747` / `#FFD9E1` | `#613F1F` / `#FFDCC0` | `#191113` / `#EFDFE1` | `#5B3F46` / `#FFD9E1` |
| `ink-neutral 墨石灰蓝（金融/法律/严肃）` | Light | `#536069` / `#FFFFFF` | `#D7E4EE` / `#3C4850` | `#D1E5F3` / `#364955` | `#FBF9F9` / `#1B1C1C` | `#DCE3E9` / `#41484D` |
| `ink-neutral` | Dark | `#BBC8D2` / `#26323A` | `#3C4850` / `#D7E4EE` | `#364955` / `#D1E5F3` | `#131314` / `#E4E2E3` | `#41484D` / `#DCE3E9` |

### 2.4 语义状态色设计原则（本 Skill 的有界和谐算法）
- **Error**：直接采用官方 M3 Error 角色（HCT 色相 25°、彩度 84，浅 `#BA1A1A` / 容器 `#FFDAD6`），保持强烈警示一致。
- **Success / Warning / Info**：锚点分别为 `#1E7E46`、`#C27D00`、`#0B6BCE`；色相仅向主题主色方向做**有界小角度偏移**，并锁死在语义领地内：
  - Success 锁在 HCT 126°–162°（纯绿到青绿，绝不偏成黄橄榄绿）
  - Warning 锁在 HCT 74°–96°（琥珀金黄，绝不偏成橙红）
  - Info 锁在 HCT 246°–278°（清晰蓝）
- 自动求解保证：状态实底上的字对比 ≥4.8:1、容器深字与容器底对比 ≥6:1、状态色作为图标/小标签前景在页面 `surface` 上 ≥4.5:1（文字配对实际均 ≥6.4:1）。
- 无障碍规则：状态传达必须「颜色 + 图标/文字/形状」双编码（如 ✓ 成功、! 警告、✕ 错误、↑/↓ 涨跌），严禁只靠红绿区分成败。

### 2.5 Google 品牌四色与经典色板使用红线

**Google 品牌四色**（2015 品牌识别系统，Logo 四色）：
- 色值：蓝 `#4285F4`、红 `#EA4335`、黄 `#FBBC04`（部分旧资料写 `#FBBC05`）、绿 `#34A853`。
- **实测对比度警示（必须遵守）**：

| 背景 | 前景 | 实测对比度 | 允许用途 |
|---|---|---|---|
| `#4285F4` | `#FFFFFF` 白字 | **3.56:1** | 仅大号图标/图形/大号粗体字（≥3:1），禁作小号正文 |
| `#EA4335` | `#FFFFFF` 白字 | **3.92:1** | 满足大字 3:1，不满足小字 4.5:1；小字标签请改深红字 |
| `#34A853` | `#FFFFFF` 白字 | **3.06:1** | 仅图标/大字，**不要放白字正文** |
| `#34A853` | `#202124` 深字 | **5.27:1** | 深字可通过小字 AA |
| `#FBBC04` | `#FFFFFF` 白字 | **1.71:1（严重不合格）** | **严禁**；品牌黄必须配深字 |
| `#FBBC04` | `#202124` 深字 | **9.43:1** | 品牌黄标准文字搭档 |
| `#D2E3FC` 浅蓝 | `#174EA6` 深蓝 | **6.03:1** | 官方品牌浅蓝标签标准配对 |
| `#FAD2CF` 浅红 | `#A50E0E` 深红 | **5.69:1** | 品牌浅红标签标准配对 |
| `#FEEFC3` 浅黄 | `#7A4B00` 琥珀深字 | **6.47:1** | 品牌浅黄标签标准配对 |
| `#CEEAD6` 浅绿 | `#0D652D` 深绿 | **5.61:1** | 品牌浅绿标签标准配对 |

- 四色排序节奏 `蓝-红-黄-蓝-绿-红` 高明度黄夹在较深蓝与红之间；品牌四色适合：品牌标识、图标、图表多系列（配深字或外置标签）、分隔彩条、PPT 装饰几何条。**禁止**用品牌四色直接充当大面积页面底色。

**Google 2014 初代 Material 浓郁色板（怀旧/插画/图表点缀可用，同样注意白字对比）**：
- 靛蓝 `#3F51B5`（白字 6.87:1，可安全做白字按钮）；
- 品红强调 `#FF4081`（白字仅 3.33:1，配深字 `#1D1B20` 或仅作图形点缀）；
- 青绿 `#009688`（白字 3.67:1，小字需加深）、深橙 `#FF5722`（白字 3.16:1）、琥珀 `#FFC107`（配深字 `#202124` 达 9.88:1）。

**Workspace 经典蓝灰白（固定色板，见 `tokens.json` 的 `fixed.workspaceClassic`）**：
- 页面 `#FFFFFF`、浅灰分区 `#F8F9FA`、分隔线（装饰性）`#DADCE0`（对应 `outlineVariant`）、输入框实线 `outline` 用 `#80868B`（白底 3.68:1）；
- 主文字 `#202124`（16.10:1）、次文字 `#5F6368`（白底 6.05:1）；
- 主蓝 `#1A73E8`（白底 4.51:1，白字按钮踩线可用，小号白字按钮推荐 `#0B57D0` 6.39:1）；
- 浅蓝选中胶囊 `#E8F0FE` 内文字用 `#1967D2`（4.68:1）或 `#0B57D0`（5.57:1）——**禁止**在 `#E8F0FE` 上写 `#1A73E8`（3.93:1）或 `#4285F4`（3.11:1）小字。

---

## 3. 组件 → 颜色角色精确映射

严格按组件角色取色，不要所有组件都刷 `primary`：

| 组件 | 容器 Container / 背景 | 文字/图标/内容 | 描边/指示器/其他 |
|---|---|---|---|
| Filled Button 主按钮 | `primary` | `onPrimary` | 圆角 full，高 40dp，文字 Label Large |
| Filled Tonal Button  tonal 按钮 | **`secondaryContainer`**（官方规范，不是 primaryContainer） | `onSecondaryContainer` | 圆角 full |
| Outlined Button | 透明 | `primary` | 1dp `outline`，圆角 full |
| Text Button | 透明 | `primary` | hover/focus 状态层 `primary` 叠色 |
| Elevated Button | `surfaceContainerLow` | `primary` | 阴影 Elevation 1 |
| Elevated Card 凸起卡 | `surfaceContainerLow` | `onSurface` / 次文 `onSurfaceVariant` | Elevation 1；圆角 12dp；hover 升 Elevation 2 |
| Filled Card 填充卡 | `surfaceContainerHighest` | `onSurface` | 无阴影；圆角 12dp |
| Outlined Card 描边卡 | `surface` | `onSurface` | 1dp `outlineVariant`（不是粗黑 `outline`）；无阴影 |
| Filter Chip 选中态 | `secondaryContainer` | `onSecondaryContainer` | 加 ✓ 前导图标，圆角 8dp（small） |
| Filter Chip 未选 | 透明 | `onSurfaceVariant` | 1dp `outline`，圆角 8dp |
| FAB 悬浮按钮 | `primaryContainer`（亦可选 surface/secondary/tertiary 容器色） | `onPrimaryContainer` | 圆角 large 16dp，Elevation 3 |
| Navigation Bar 底部导航 | `surfaceContainer` | 激活文字 `onSurface`（medium/加粗） | 激活胶囊 `secondaryContainer` + 内图标 `onSecondaryContainer`；未激活图标 `onSurfaceVariant`（描边图标，激活用填充图标） |
| Filled Text Field | `surfaceContainerHighest` | `onSurface` / 标签 `onSurfaceVariant` | 底指示线 `onSurfaceVariant`（聚焦 2dp `primary`），上圆角 4dp，高 56dp |
| Outlined Text Field | `surface`（或透明） | `onSurface` | 1dp `outline`（聚焦 2dp `primary`），圆角 4dp |
| Dialog 对话框 | `surfaceContainerHigh` | 标题 `onSurface` / 正文 `onSurfaceVariant` | 圆角 28dp（extra-large），Elevation 3，背后遮罩 scrim 黑 32% |
| Bottom Sheet | `surfaceContainerLow` | `onSurface` | 顶部圆角 28dp，拖拽柄 `onSurfaceVariant`（38% 透明度） |
| Snackbar 轻提示 | `inverseSurface` | `inverseOnSurface` | 动作按钮文字 `inversePrimary`，圆角 4dp，Elevation 3 |
| Linear Progress 进度条 | 轨道 `surfaceContainerHighest` | 进度 `primary` | 圆角 full |
| Switch 开关（开） | 轨道 `primary` | 滑块 `onPrimary` | 关态：轨道 `surfaceContainerHighest` + 描边 `outline`，滑块 `outline` |

通用禁忌：
- 不要给卡片同时加「深色粗描边 + 厚重投影」；三选一（Elevated / Filled / Outlined）即可。
- 导航栏或 App Bar 容器本身不做 hover 状态层（悬停态只落在内部可点击按钮/项上）。
- `outline`（对比更强）用于输入框边界等需要 3:1 辨识的边界；`outlineVariant`（更浅）用于装饰分割线。

---

## 4. 字体、字号与跨文化排版令牌

### 4.1 M3 15 级 Baseline 字级 + Expressive Emphasized 对照
- 基准为 Major Second（1.125）比例字阶，以 14sp 为 Body Medium 锚点。下表 `tracking` 列为西文官方 sp 值；**中文排版覆盖规则**：中文正文/标题 `letter-spacing` 设为 `0`（极密小字标题可用 `-0.01em`），不要照搬西文 +0.5px 字距导致汉字松散。

| 字级角色 Token | 尺寸 sp / 行高 sp | Baseline 字重 / tracking(sp) | Emphasized 字重（M3 Expressive） | 典型用途 |
|---|---|---|---|---|
| display-large | 57 / 64 | 400 / -0.25 | 500 | 大屏海报主数字、超短 Hero 标语 |
| display-medium | 45 / 52 | 400 / 0 | 500 | 大标题展示、封面主视觉大字 |
| display-small | 36 / 44 | 400 / 0 | 500 | PPT 封面主标（36–48pt）、章节大字 |
| headline-large | 32 / 40 | 400 / 0 | 500 | 页面大标题、PPT 章节标题 |
| headline-medium | 28 / 36 | 400 / 0 | 500 | PPT 页面观点标题（28–32pt） |
| headline-small | 24 / 32 | 400 / 0 | 500 | 卡片组主标题、Word 一级标题放大档 |
| title-large | 22 / 28 | 400 / 0 | 500 | 弹窗标题、模块标题 |
| title-medium | 16 / 24 | 500 / 0.15 | 700（或中文 500–600） | 卡片标题、列表主行 |
| title-small | 14 / 20 | 500 / 0.1 | 700（或中文 500–600） | 小模块标题、表头 |
| body-large | 16 / 24 | 400 / 0.5 | 500 | 网页正文默认 |
| body-medium | 14 / 20 | 400 / 0.25 | 500 | 紧凑 UI 正文、表格单元格 |
| body-small | 12 / 16 | 400 / 0.4 | 500 | 辅助说明（不得小于 12px 用于重要正文） |
| label-large | 14 / 20 | 500 / 0.1 | 700 | 按钮文字（高度 40dp） |
| label-medium | 12 / 16 | 500 / 0.5 | 700 | Chip 文字、徽标、标签 |
| label-small | 11 / 16 | 500 / 0.5 | 700 | 角标、最小图注（慎用，不承载关键内容） |

- 中文字重注意：Windows 微软雅黑/等线实际只有 Regular（400）与 Bold（700）两档，写 `500` 可能被合成伪粗体或回退为 400。在 Word/PPT 等 Office 环境直接用**常规 400 / 加粗（Bold 700）**两档控制层级，不设置 500；网页环境若系统无 Medium 字重也优先 400/700 对比。
- 行高：西文 UI 用官方 linePx；中文方块字笔画密，网页中文正文行高建议 **1.55–1.7**（在官方 linePx 基础上适当放宽，尤其 Body 16px 建议 `line-height: 1.6` 即 25.6px），大标题 1.2–1.3；Word 正文 1.4–1.6 倍行距（或固定值按模板），PPT 正文 1.2–1.35。
- 2026 语言字高（Language Height）适配：M3 已引入 small/medium/large/extra-large 书写系统字高概念，CJK 汉字视觉字身偏高。组件垂直方向**不要写死会导致中文裁切的固定 line-height: 1 或小高度 padding**，用 `min-height` + 对称 `padding` 让文字自适应。
- 数字对齐：表格、KPI、计时器一律开启等宽数字（CSS `font-variant-numeric: tabular-nums`，或选用支持 tnum 的字体），避免数字跳动错位。
- 字体栈（本机优先，无外网阻塞）：
  - 网页品牌标题 `--md-font-brand`：`"Google Sans", "Google Sans Flex", "Roboto", "Noto Sans SC", "Source Han Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif`
  - 网页正文 `--md-font-plain`：`"Roboto", "Google Sans Text", "Noto Sans SC", "Source Han Sans SC", "PingFang SC", "Microsoft YaHei UI", "Microsoft YaHei", sans-serif`
  - Office（Windows 无联网字体保证时）：中文 `微软雅黑` / `等线`（标题微软雅黑 Bold、正文微软雅黑或等线），西文 `Arial` / `Calibri` / `Segoe UI`；若确认目标机器装有思源黑体/Noto Sans CJK 或嵌入字体，再用 `思源黑体`。
  - 需衬线学术感（如论文正文/人文报告）：中文宋体/思源宋体（`"Noto Serif SC", "Source Han Serif SC", "宋体"`）作正文，标题仍可用黑体形成「黑标宋文」经典层级。

---

## 5. 形状、圆角、间距与海拔阴影令牌

### 5.1 形状圆角 10 级尺度（M3 2025/2026 更新版）
| Token | 值 | 典型组件 |
|---|---|---|
| `none` | 0 | 全出血媒体、工具栏分隔、印刷公文表格 |
| `extra-small` | 4dp/px | 输入框、菜单、Snackbar、Tooltip |
| `small` | 8dp/px | Chip（官方默认）、小按钮、紧凑卡片角 |
| `medium` | 12dp/px | **卡片默认**、小方按钮、标准容器 |
| `large` | 16dp/px | FAB、侧边抽屉、扩展按钮、强调容器 |
| `large-increased` | 20dp/px | Expressive 强调容器（不用直接跳满胶囊时的过渡档） |
| `extra-large` | 28dp/px | Dialog 对话框、Bottom Sheet 顶角、大型搜索框 |
| `extra-large-increased` | 32dp/px | Expressive Hero 大容器 |
| `extra-extra-large` | 48dp/px | Expressive 超大主视觉容器 |
| `full` | 完全圆角（CSS 写 `9999px`，**不要写 `50%`**——非正方形会成椭圆！） | 按钮、Badge、筛选胶囊、导航激活指示器、进度条 |

- **同心圆角法则（内嵌和谐）**：内部子元素圆角 ≈ `max(4px, 外层圆角 - 内边距)`；若外层 28px、内边距 16px，内层用 12px 视觉最服帖。胶囊形子元素可直接用 `full`。
- 动画变形（shape morph）时，圆角终值写实际数值（如高度的一半 `20px`），不写 `9999px`，避免弹簧过冲被极值截断导致顿挫；颜色/透明度动画始终用非过冲曲线。

### 5.2 间距与栅格
- 基础 4dp 网格、主节奏 8dp：间距令牌 0 / 4 / 8 / 12 / 16 / 24 / 32 / 48 / 64（对应 `--md-space-0/1/2/3/4/6/8/12/16`）。
- 组件内部常用：图标与文字间距 8px，按钮水平 padding 24px（文字按钮 12px），Chip 水平 padding 12–16px，卡片内边距 16px（PPT/桌面大卡可 20–24px），表单字段间距 16px，卡片组间距 16px，页面区块间距 32–64px。
- 触控目标：交互热区 ≥48×48dp（WCAG 2.5.8 最低 24px，Material 推荐 48dp；Web 桌面可 40–44px 高配合视觉外扩热区），相邻触控目标间距 ≥8dp。

### 5.3 表面层级与海拔阴影
- **优先用 Surface Container 明度差分层，而不是到处加投影**：
  - 浅色：页面底 `surface`（L*≈97.9）→ 卡槽 Lowest `#FFFFFF`（纯白“浮”在最浅彩底上）→ Low（L*≈96）→ 默认 Container（L*≈94）→ High（L*≈92）→ Highest（L*≈90）。浅色模式下容器越高越灰/越深半档。
  - 深色：页面底 `surface`（L*≈6，`#141218` 系）→ Lowest（最暗 T4）→ Low（T10）→ 默认 Container（T12）→ High（T17）→ Highest（T22）。深色模式下容器越亮越浮起，像光照近处物体，符合物理直觉。
  - 因为浅色 `surface` 放在 T98（而非纯白 T100）、深色放在 T6（而非纯黑 T0），上下都留出了「更亮一层」和「更暗一层」的空间；同时避免纯白刺眼和纯黑夜间眩光（深色正文 `#E6E0E9` 配 `#141218` 为 14.35:1 而非刺眼 21:1）。
- **Elevation 0–5（dp、CSS 双层阴影、Office 单层外阴影近似）**：

| 等级 | dp 概念 | 典型场景 | CSS box-shadow | Office 外阴影参数（角度 90°，黑色） |
|---|---|---|---|---|
| 0 | 0dp | Filled/Outlined 卡、平面分区 | `none` | 无阴影 |
| 1 | 1dp | Elevated 卡片、悬浮按钮默认 | `0 1px 2px 0 rgba(0,0,0,0.30), 0 1px 3px 1px rgba(0,0,0,0.15)` | 模糊 6pt / 距离 1pt / 透明 85% |
| 2 | 3dp | 菜单、Elevated 卡 hover | `0 1px 2px 0 rgba(0,0,0,0.30), 0 2px 6px 2px rgba(0,0,0,0.15)` | 模糊 10pt / 距离 2pt / 透明 84% |
| 3 | 6dp | Dialog（容器用 `surfaceContainerHigh`）、FAB、Snackbar | `0 1px 3px 0 rgba(0,0,0,0.30), 0 4px 8px 3px rgba(0,0,0,0.15)` | 模糊 16pt / 距离 4pt / 透明 82% |
| 4 | 8dp | 抽屉、大型浮层 | `0 2px 3px 0 rgba(0,0,0,0.30), 0 6px 10px 4px rgba(0,0,0,0.15)` | 模糊 22pt / 距离 6pt / 透明 80% |
| 5 | 12dp | 拖拽中临时抬升 | `0 4px 4px 0 rgba(0,0,0,0.30), 0 8px 12px 6px rgba(0,0,0,0.15)` | 模糊 28pt / 距离 8pt / 透明 80% |

> 注意：在 PPT/Word 中，纸面打印与浅底阅读场景能不投影就不投影，靠浅灰/浅彩容器色 + 留白分层最干净。

---

## 6. 交互状态与动效全量令牌

### 6.1 交互状态层（State Layers）
- 状态层颜色取该组件的「内容前景色」（即文字/`on` 色，如按钮白字状态层就是白 8%，描边按钮字是主色状态层就是主色 8%），用伪元素或叠层覆盖实现，不改原角色 token。
- 不透明度：Hover **8%（0.08）**、Focus **10%（0.10）**、Pressed **10%（0.10）**、Dragged **16%（0.16）**。
- 禁用态：容器 `onSurface` 12% 底（或整组 12% 视觉灰化）+ 内容 38% 不透明度；**38% 透明度只能用于真正禁用/不可交互组件，绝不可拿来放正文次要文字**（那会对比度不达标）。
- 选中态不能只靠颜色变化：加填充图标切换（描边→填充）、胶囊背景、对勾或字重变化。焦点态必须有高可见焦点框（CSS `outline: 3px solid var(--md-primary); outline-offset: 2px;`）。
- 状态一致性：同一时刻只显示一个主状态层（hover 离开回到 focus 状态层）；不可交互的容器（App Bar、纯展示卡片）不加 hover 态。

### 6.2 动效曲线与时长（官方 M3 规范核对值）
**A. 弹簧 Web 近似（M3 Expressive 推荐，可中断、物理感）**
来源：`m3.material.io/styles/motion/overview/specs` 官方 Web 换算表。

| Token 名 | CSS cubic-bezier | 配套时长 | 允许动画的属性 |
|---|---|---|---|
| Expressive fast spatial | `cubic-bezier(0.42, 1.67, 0.21, 0.90)` | 350ms | **仅限 transform**（y=1.67 大幅过冲，勿用于透明度/颜色） |
| Expressive default spatial | `cubic-bezier(0.38, 1.21, 0.22, 1.00)` | 500ms | **仅限 transform**（点赞、选中回弹、Hero 展开） |
| Expressive slow spatial | `cubic-bezier(0.39, 1.29, 0.35, 0.98)` | 650ms | **仅限 transform**（大尺寸面板形变） |
| Standard fast spatial | `cubic-bezier(0.27, 1.06, 0.18, 1.00)` | 350ms | **仅限 transform**（微弱回弹） |
| Standard default spatial | `cubic-bezier(0.27, 1.06, 0.18, 1.00)` | 500ms | **仅限 transform**（默认通用空间移动，最常用） |
| Standard slow spatial | `cubic-bezier(0.27, 1.06, 0.18, 1.00)` | 750ms | **仅限 transform**（长距离跨屏移动） |
| Fast effects | `cubic-bezier(0.31, 0.94, 0.34, 1.00)` | 150ms | opacity / color / background-color / box-shadow |
| Default effects | `cubic-bezier(0.34, 0.80, 0.34, 1.00)` | 200ms | opacity / color / background-color / box-shadow |
| Slow effects | `cubic-bezier(0.34, 0.88, 0.34, 1.00)` | 300ms | opacity / color / background-color / box-shadow |

- **最重要铁律（Spatial 与 Effects 分离）**：凡控制点 y > 1 的 spring spatial 曲线**只写进 `transform` 的 transition/animation**；`opacity`、颜色、圆角、阴影**必须**使用 effects 曲线或下方非过冲 easing。否则会出现颜色超调失真、透明度和色值计算异常。

**B. 经典 Easing + Duration（不可中断过渡、颜色动画、PPT/视频及不支持弹簧的平台 fallback）**
来源：`m3.material.io/styles/motion/easing-and-duration` 官方规范。

- Standard 组：`standard = cubic-bezier(0.2, 0, 0, 1)`、`standard-decelerate = cubic-bezier(0, 0, 0, 1)`、`standard-accelerate = cubic-bezier(0.3, 0, 1, 1)`。
- Emphasized 组：`emphasized-decelerate = cubic-bezier(0.05, 0.7, 0.1, 1)`、`emphasized-accelerate = cubic-bezier(0.3, 0, 0.8, 0.15)`；完整 `emphasized` 是三段曲线（Android path `M 0,0 C 0.05,0 0.133333,0.06 0.166666,0.4 C 0.208333,0.82 0.25,1 1,1`），纯 CSS 不便直写时用 standard `cubic-bezier(0.2, 0, 0, 1)` 或弹簧 Web 曲线替代。

| 场景（屏幕位置与进出关系） | 推荐曲线 | 时长 |
|---|---|---|
| 屏幕内起止（工具型、Web 组件默认） | Standard `cubic-bezier(0.2,0,0,1)` | **300ms** |
| 进入屏幕（快速起步、柔和停稳） | Standard decelerate `cubic-bezier(0,0,0,1)` | **250ms**（大型面板 300–350ms） |
| 永久离开屏幕（不再返回，快速加速消失） | Standard accelerate `cubic-bezier(0.3,0,1,1)` | **200ms** |
| 临时隐藏可召回（如侧边抽屉收起） | Standard（不用 accelerate，给人「还在那」的感觉） | 250–300ms |
| 屏幕内起止（表现力场景） | Emphasized（或 standard 代） | **500ms** |
| 进入屏幕（表现力场景） | Emphasized decelerate `cubic-bezier(0.05,0.7,0.1,1)` | **400ms** |
| 永久离开屏幕（表现力场景） | Emphasized accelerate `cubic-bezier(0.3,0,0.8,0.15)` | **200ms** |

- Duration 令牌：short1 50 / short2 100 / short3 150 / short4 200ms；medium1 250 / medium2 300 / medium3 350 / medium4 400ms；long1–4 450 / 500 / 550 / 600ms；extraLong1–4 700–1000ms（仅限无人为触发的大型环境过渡，日常 UI 勿用超过 600ms）。
- 进出时长不对称原则：**退出/消失永远比进入/出现快约 25%–40%**（用户注意力在新内容，不愿等旧内容慢吞吞离开）。
- 交错 stagger：列表项延迟 20–40ms/项，最多首屏前 5–6 项做，累计延迟不超过 250ms。

**C. 无障碍与感官安全底线**
- 始终提供 `@media (prefers-reduced-motion: reduce)` 降级（PPT 可提示设置「减少动态效果」版方案，视频字幕避免大位移）。
- 禁止每秒超过 3 次的闪烁或强烈明暗交替（光敏性癫痫风险）。
- 禁止网页滚动劫持（`preventDefault` 拦截原生滚轮强制播片）、自动循环的大幅晃动/视差背景。
- 过渡目标可中断：优先使用 CSS `transition`（改目标值自动从当前状态重定向）或基于弹簧的 WAAPI/JS 动画，少用一播到底不可打断的长 keyframes。
