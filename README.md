# Material Design 美化（Material You · M3 / Expressive）

Material Design 3 默认视觉美化与动效规范层：为 Word、PPT、视频、网页、海报、信息图、简历、数据图表等设计类交付物提供统一的配色、表面层级、字体版式、对比度与动效规范。描述不完整时自动按场景推断风格，不反复询问基础风格。

- **SkillHub 页面**：https://skillhub.cn/skills/user_75afeb2f/material-design-beauty
- **版本**：1.0.0
- **SkillHub slug**：`material-design-beauty`（namespace：`user_75afeb2f`）

## 安装

### 方式一：通过 SkillHub（审核通过后可用）

```bash
skillhub install material-design-beauty --namespace user_75afeb2f --dir "<Agent 的 skills 目录>"
```

WorkBuddy 的 skills 目录为 `~/.workbuddy/skills/`；其他 Agent 目录见 https://skillhub.cn/install/skillhub.md 。

也可以直接把这句话发给 AI：

> 请按 https://skillhub.cn/install/skillhub.md 从 SkillHub 安装 `@user_75afeb2f/material-design-beauty` 到 `~/.workbuddy/skills/`，装好告诉我怎么用。

### 方式二：直接使用本仓库

把整个仓库克隆/下载到你的 Agent skills 目录下，目录名保持 `material-design-beauty`，确保根目录含 `SKILL.md`：

```bash
git clone https://github.com/later6699/material-design-beauty.git ~/.workbuddy/skills/material-design-beauty
```

## 使用

- 显式唤起：`/material-design-beauty`
- 隐式生效：只要让 AI 做排版、美化、生成报告/PPT/网页/海报/视频等设计类交付物，就会自动加载本规范（用户指定的品牌色、模板、VI 永远优先）。

## 目录结构

| 路径 | 说明 |
|---|---|
| `SKILL.md` | 主规范：优先级、触发词、场景推断、色彩/版式/动效速查、四大介质适配、自检清单 |
| `assets/m3-tokens.css` | 6 套预设 × 明暗全套 CSS 变量与现成组件类 |
| `assets/tokens.json` | 结构化全量设计令牌 |
| `assets/theme-gallery.html` | 离线交互式主题画廊（切换预设/明暗、实时对比度、一键复制 CSS） |
| `references/` | 调色板全表、各介质详细手册、场景推断与低对比冲突规则 |
| `scripts/generate_theme.mjs` | 由任意种子色生成官方 HCT 配色方案（Node ≥18，离线） |
| `scripts/contrast_check.py` | WCAG 对比度自检（Python 标准库，零依赖） |
| `scripts/build_assets.mjs` | 重新生成内置令牌资产 |

## 许可与归属

本技能主文档与自研资产由作者编写；`scripts/vendor/mcu.bundle.mjs` 内置 Google `@material/material-color-utilities` v0.4.0 打包引擎，采用 Apache-2.0 许可，详见 `scripts/vendor/LICENSE.txt`。Material Design 为 Google 的商标/设计规范，本技能为独立实现，与 Google 无隶属关系。
