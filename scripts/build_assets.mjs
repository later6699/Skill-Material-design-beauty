#!/usr/bin/env node
/**
 * 重新生成 assets/tokens.json、assets/m3-tokens.css、assets/theme-gallery.html。
 * 当修改 generate_theme.mjs 中的 PRESETS 或非颜色规范后运行：
 *   node scripts/build_assets.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PRESETS, FIXED_PALETTES, buildPresetConfig, buildAllTokens, auditRoles } from './generate_theme.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const ASSETS = path.join(ROOT, 'assets');
fs.mkdirSync(ASSETS, { recursive: true });

const SPACING = {
  0: '0px', 1: '4px', 2: '8px', 3: '12px', 4: '16px', 5: '20px', 6: '24px',
  7: '28px', 8: '32px', 10: '40px', 12: '48px', 16: '64px', 20: '80px',
};

const SHAPE = {
  none: '0px',
  'extra-small': '4px',
  small: '8px',
  medium: '12px',
  large: '16px',
  'large-increased': '20px',
  'extra-large': '28px',
  'extra-large-increased': '32px',
  'extra-extra-large': '48px',
  full: '9999px',
};

const ELEVATION_CSS = {
  0: 'none',
  1: '0 1px 2px 0 rgba(0, 0, 0, 0.30), 0 1px 3px 1px rgba(0, 0, 0, 0.15)',
  2: '0 1px 2px 0 rgba(0, 0, 0, 0.30), 0 2px 6px 2px rgba(0, 0, 0, 0.15)',
  3: '0 1px 3px 0 rgba(0, 0, 0, 0.30), 0 4px 8px 3px rgba(0, 0, 0, 0.15)',
  4: '0 2px 3px 0 rgba(0, 0, 0, 0.30), 0 6px 10px 4px rgba(0, 0, 0, 0.15)',
  5: '0 4px 4px 0 rgba(0, 0, 0, 0.30), 0 8px 12px 6px rgba(0, 0, 0, 0.15)',
};

// Office 单阴影近似（PowerPoint/Word 外层阴影：90° 向下，透明度 80~88%）
const ELEVATION_OFFICE = {
  0: '无阴影',
  1: '模糊 6pt / 距离 1pt / 角度 90° / 透明度 85% / 黑色',
  2: '模糊 10pt / 距离 2pt / 角度 90° / 透明度 84% / 黑色',
  3: '模糊 16pt / 距离 4pt / 角度 90° / 透明度 82% / 黑色',
  4: '模糊 22pt / 距离 6pt / 角度 90° / 透明度 80% / 黑色',
  5: '模糊 28pt / 距离 8pt / 角度 90° / 透明度 80% / 黑色（慎用，优先色调分层）',
};

const MOTION = {
  easing: {
    standard: 'cubic-bezier(0.2, 0, 0, 1)',
    standardDecelerate: 'cubic-bezier(0, 0, 0, 1)',
    standardAccelerate: 'cubic-bezier(0.3, 0, 1, 1)',
    emphasizedDecelerate: 'cubic-bezier(0.05, 0.7, 0.1, 1)',
    emphasizedAccelerate: 'cubic-bezier(0.3, 0, 0.8, 0.15)',
  },
  springWeb: {
    expressiveFastSpatial: { curve: 'cubic-bezier(0.42, 1.67, 0.21, 0.90)', durationMs: 350, note: '带明显过冲回弹；仅用于 transform 空间属性' },
    expressiveDefaultSpatial: { curve: 'cubic-bezier(0.38, 1.21, 0.22, 1.00)', durationMs: 500, note: 'Expressive 默认空间弹簧；仅用于 transform' },
    expressiveSlowSpatial: { curve: 'cubic-bezier(0.39, 1.29, 0.35, 0.98)', durationMs: 650, note: '大尺寸空间回弹；仅用于 transform' },
    standardFastSpatial: { curve: 'cubic-bezier(0.27, 1.06, 0.18, 1.00)', durationMs: 350, note: '微弱过冲；用于 transform' },
    standardDefaultSpatial: { curve: 'cubic-bezier(0.27, 1.06, 0.18, 1.00)', durationMs: 500, note: 'Standard 默认空间弹簧；用于 transform' },
    standardSlowSpatial: { curve: 'cubic-bezier(0.27, 1.06, 0.18, 1.00)', durationMs: 750, note: '跨大区间的平滑空间移动；用于 transform' },
    fastEffects: { curve: 'cubic-bezier(0.31, 0.94, 0.34, 1.00)', durationMs: 150, note: '无过冲；用于 opacity/color/shadow' },
    defaultEffects: { curve: 'cubic-bezier(0.34, 0.80, 0.34, 1.00)', durationMs: 200, note: '无过冲；用于 opacity/color/shadow' },
    slowEffects: { curve: 'cubic-bezier(0.34, 0.88, 0.34, 1.00)', durationMs: 300, note: '无过冲；用于 opacity/color/shadow' },
  },
  durationMs: {
    short1: 50, short2: 100, short3: 150, short4: 200,
    medium1: 250, medium2: 300, medium3: 350, medium4: 400,
    long1: 450, long2: 500, long3: 550, long4: 600,
    extraLong1: 700, extraLong2: 800, extraLong3: 900, extraLong4: 1000,
  },
  suggestedPairs: [
    { scene: '屏幕内起止（标准工具型，网页默认）', curve: 'standard', durationMs: 300 },
    { scene: '进入屏幕（标准）', curve: 'standardDecelerate', durationMs: 250 },
    { scene: '永久离开屏幕（标准）', curve: 'standardAccelerate', durationMs: 200 },
    { scene: '屏幕内起止（强调表现力）', curve: 'emphasizedDecelerate', durationMs: 500, note: '官方 Emphasized 全曲线为分段三次贝塞尔；CSS 用 standard 或弹簧空间曲线近似' },
    { scene: '进入屏幕（强调表现力）', curve: 'emphasizedDecelerate', durationMs: 400 },
    { scene: '永久离开屏幕（强调表现力）', curve: 'emphasizedAccelerate', durationMs: 200 },
  ],
};

const STATE = {
  hover: 0.08,
  focus: 0.10,
  pressed: 0.10,
  dragged: 0.16,
  disabledContent: 0.38,
  disabledContainer: 0.12,
  scrimOpacity: 0.32,
};

const TYPOGRAPHY = [
  ['display-large', 57, 64, 400, -0.25],
  ['display-medium', 45, 52, 400, 0],
  ['display-small', 36, 44, 400, 0],
  ['headline-large', 32, 40, 400, 0],
  ['headline-medium', 28, 36, 400, 0],
  ['headline-small', 24, 32, 400, 0],
  ['title-large', 22, 28, 400, 0],
  ['title-medium', 16, 24, 500, 0.15],
  ['title-small', 14, 20, 500, 0.1],
  ['body-large', 16, 24, 400, 0.5],
  ['body-medium', 14, 20, 400, 0.25],
  ['body-small', 12, 16, 400, 0.4],
  ['label-large', 14, 20, 500, 0.1],
  ['label-medium', 12, 16, 500, 0.5],
  ['label-small', 11, 16, 500, 0.5],
].map(([name, sizePx, linePx, weight, trackingPx]) => ({
  name, sizePx, linePx, weight, trackingPx,
  trackingEm: Number((trackingPx / sizePx).toFixed(4)),
  emphasizedWeight: (name.startsWith('title-small') || name.startsWith('title-medium') || name.startsWith('label')) ? 700 : 500,
}));

// 组件 -> M3 颜色角色映射（保证换主题/深色模式不错乱）
const COMPONENT_ROLES = {
  buttonFilled: { container: 'primary', label: 'onPrimary' },
  buttonTonal: { container: 'secondaryContainer', label: 'onSecondaryContainer', note: '官方 M3 Filled Tonal Button 用 secondary-container，不要用 primary-container' },
  buttonOutlined: { container: 'transparent', label: 'primary', border: 'outline' },
  buttonText: { container: 'transparent', label: 'primary' },
  buttonElevated: { container: 'surfaceContainerLow', label: 'primary', elevation: 1 },
  cardElevated: { container: 'surfaceContainerLow', text: 'onSurface', secondaryText: 'onSurfaceVariant', elevation: 1 },
  cardFilled: { container: 'surfaceContainerHighest', text: 'onSurface', elevation: 0 },
  cardOutlined: { container: 'surface', text: 'onSurface', border: 'outlineVariant', elevation: 0, note: '不要在同一张卡片上同时加粗边框和重阴影' },
  chipFilterSelected: { container: 'secondaryContainer', label: 'onSecondaryContainer', note: '选中态额外加对勾图标，不只靠颜色区分' },
  chipUnselected: { container: 'transparent', label: 'onSurfaceVariant', border: 'outline' },
  fab: { container: 'primaryContainer', icon: 'onPrimaryContainer', elevation: 3, radius: 'large(16px)' },
  navigationBar: { container: 'surfaceContainer', activeIndicator: 'secondaryContainer', activeIcon: 'onSecondaryContainer', inactiveIcon: 'onSurfaceVariant', activeText: 'onSurface' },
  textFieldFilled: { container: 'surfaceContainerHighest', text: 'onSurface', label: 'onSurfaceVariant', activeIndicator: 'primary', inactiveIndicator: 'onSurfaceVariant' },
  textFieldOutlined: { container: 'surface', text: 'onSurface', border: 'outline', focusBorder: 'primary' },
  dialog: { container: 'surfaceContainerHigh', text: 'onSurface', scrim: 'rgba(0,0,0,0.32)', radius: 'extra-large(28px)', elevation: 3 },
  bottomSheet: { container: 'surfaceContainerLow', dragHandle: 'onSurfaceVariant (38%)', radius: '顶部 28px' },
  snackbar: { container: 'inverseSurface', text: 'inverseOnSurface', action: 'inversePrimary', radius: 'extra-small(4px)' },
  progressLinear: { track: 'surfaceContainerHighest', activeIndicator: 'primary' },
  switchOn: { track: 'primary', thumb: 'onPrimary' },
  switchOff: { track: 'surfaceContainerHighest', thumb: 'outline', border: 'outline' },
  table: { headerContainer: 'surfaceContainer', headerText: 'onSurface', divider: 'outlineVariant', bodyText: 'onSurface' },
};

const tokens = buildAllTokens();
tokens.nonColor = {
  spacingPx: SPACING,
  shapeCorner: SHAPE,
  elevationCss: ELEVATION_CSS,
  elevationDp: { 0: '0dp', 1: '1dp', 2: '3dp', 3: '6dp', 4: '8dp', 5: '12dp' },
  elevationOffice: ELEVATION_OFFICE,
  motion: MOTION,
  state: STATE,
  typographyBaseline: TYPOGRAPHY,
  fontStacks: tokens.meta.fontStacks,
  officeTypographyPt: {
    word: {
      title: { pt: 26, bold: true, lineSpacing: 1.25, spaceBeforePt: 0, spaceAfterPt: 12, colorRole: 'onSurface' },
      subtitle: { pt: 14, bold: false, lineSpacing: 1.3, spaceAfterPt: 18, colorRole: 'onSurfaceVariant' },
      heading1: { pt: 18, bold: true, lineSpacing: 1.3, spaceBeforePt: 18, spaceAfterPt: 8, colorRole: 'primary' },
      heading2: { pt: 14, bold: true, lineSpacing: 1.35, spaceBeforePt: 14, spaceAfterPt: 6, colorRole: 'onSurface' },
      heading3: { pt: 12, bold: true, lineSpacing: 1.4, spaceBeforePt: 10, spaceAfterPt: 4, colorRole: 'onSurface' },
      body: { pt: 11, bold: false, lineSpacing: 1.5, spaceAfterPt: 6, colorRole: 'onSurface', note: '中文公文/传统报告可改小四 12pt；五号 10.5pt 仅用于紧凑表格注释' },
      caption: { pt: 9, bold: false, lineSpacing: 1.35, spaceBeforePt: 4, spaceAfterPt: 10, colorRole: 'onSurfaceVariant' },
      tableHeader: { pt: 10.5, bold: true, colorRole: 'onSurface' },
      tableBody: { pt: 10.5, bold: false, colorRole: 'onSurface' },
    },
    ppt: {
      coverTitle: { pt: 40, minPt: 36, maxPt: 54, bold: true, colorRole: 'onSurface' },
      pageTitle: { pt: 28, minPt: 24, maxPt: 32, bold: true, colorRole: 'onSurface', note: '使用观点式标题 Action Title' },
      sectionTitle: { pt: 36, minPt: 32, maxPt: 44, bold: true, colorRole: 'onSurface' },
      cardTitle: { pt: 20, minPt: 18, maxPt: 24, bold: true, colorRole: 'onSurface' },
      body: { pt: 18, minPt: 16, maxPt: 20, bold: false, lineSpacing: 1.3, colorRole: 'onSurface', note: '会议室投影建议 >=18pt；绝对避免大段 12pt 小字堆满一页，内容多则拆页' },
      caption: { pt: 12, minPt: 11, maxPt: 14, colorRole: 'onSurfaceVariant' },
      kpiNumber: { pt: 44, minPt: 36, maxPt: 60, bold: true, colorRole: 'primary' },
    },
    safeMargins: {
      wordCm: { top: 2.54, bottom: 2.54, left: 2.6, right: 2.6, note: '标准 A4 文档；中文公文按 GB/T 9704 用户模板优先' },
      ppt16x9Inch: { width: 13.333, height: 7.5, left: 0.6, right: 0.6, top: 0.45, bottom: 0.45 },
    },
  },
  chartSeriesOrder: ['primary', 'tertiary', 'secondary', 'info', 'success', 'neutralVariant'],
  chartRules: [
    '分类数 <=5 优先使用 primary / tertiary / secondary / outline 系列令牌色；超过 6 类改用同色相 Tonal 梯子分级或直接标注数据标签，避免彩虹色。',
    '涨跌/正负语义遵循受众文化习惯（中国金融场景默认红涨绿跌，与用户要求或既有规范保持一致）。',
    '网格线用 outlineVariant 且仅保留水平细线；数值标签用 onSurface 或 onSurfaceVariant；坐标轴文字不得浅于 onSurfaceVariant。',
  ],
};
tokens.componentRoles = COMPONENT_ROLES;

// 先写 tokens.json
fs.writeFileSync(path.join(ASSETS, 'tokens.json'), JSON.stringify(tokens, null, 2) + '\n', 'utf8');

// ---------------- 生成 m3-tokens.css ----------------
function camelToKebab(s) {
  return s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
}

function rolesCssBody(roles, indent = '  ') {
  return Object.entries(roles).map(([k, v]) => `${indent}--md-${camelToKebab(k)}: ${v};`).join('\n');
}

const presetObjects = PRESETS.map(cfg => buildPresetConfig(cfg));
for (const p of presetObjects) {
  for (const mk of ['light', 'dark']) {
    const a = auditRoles(p[mk].roles);
    if (!a.pass) throw new Error(`预设 ${p.id}.${mk} 对比度自检失败: ${JSON.stringify(a.failed)}`);
  }
}

const rootNonColor = `:root {
  /* 字体栈（无外网依赖，优先回退本机中文字体） */
  --md-font-brand: "Google Sans", "Google Sans Flex", "Roboto", "Noto Sans SC", "Source Han Sans SC", "PingFang SC", "Microsoft YaHei", "微软雅黑", sans-serif;
  --md-font-plain: "Roboto", "Google Sans Text", "Noto Sans SC", "Source Han Sans SC", "PingFang SC", "Microsoft YaHei UI", "微软雅黑", sans-serif;
  --md-font-mono: "JetBrains Mono", "Roboto Mono", "Consolas", "Courier New", monospace;

  /* Google 品牌四色与 Workspace 固定色（品牌/图表专用，角色色请用 --md-primary 等） */
  --g-blue: #4285F4; --g-red: #EA4335; --g-yellow: #FBBC04; --g-green: #34A853;
  --ws-blue: #1A73E8; --ws-blue-container: #E8F0FE; --ws-on-blue-container: #1967D2;
  --ws-bg: #F8F9FA; --ws-border: #DADCE0; --ws-text: #202124; --ws-text-secondary: #5F6368;

  /* 间距（4dp 基线，8dp 主网格） */
${Object.entries(SPACING).map(([k, v]) => `  --md-space-${k}: ${v};`).join('\n')}

  /* 形状圆角（M3 10 级尺度；胶囊请用 --md-shape-full 而非 50%） */
${Object.entries(SHAPE).map(([k, v]) => `  --md-shape-${k}: ${v};`).join('\n')}

  /* 海拔阴影（M3 双层阴影；同层卡片优先靠表面色调差分层，阴影克制） */
${Object.entries(ELEVATION_CSS).map(([k, v]) => `  --md-elevation-${k}: ${v};`).join('\n')}

  /* 交互状态层不透明度（用 currentColor 叠加） */
  --md-state-hover: ${STATE.hover};
  --md-state-focus: ${STATE.focus};
  --md-state-pressed: ${STATE.pressed};
  --md-state-dragged: ${STATE.dragged};
  --md-state-disabled-content: ${STATE.disabledContent};
  --md-state-disabled-container: ${STATE.disabledContainer};
  --md-scrim-opacity: ${STATE.scrimOpacity};
  --md-scrim: rgba(0, 0, 0, 0.32);

  /* 动效：缓动曲线（traditional fallback，适用于所有属性） */
  --md-ease-standard: ${MOTION.easing.standard};
  --md-ease-standard-decelerate: ${MOTION.easing.standardDecelerate};
  --md-ease-standard-accelerate: ${MOTION.easing.standardAccelerate};
  --md-ease-emphasized-decelerate: ${MOTION.easing.emphasizedDecelerate};
  --md-ease-emphasized-accelerate: ${MOTION.easing.emphasizedAccelerate};

  /* 动效：M3 弹簧 Web 近似曲线（spatial 带 y>1 过冲，仅可用于 transform；effects 不过冲可用于颜色/透明度） */
  --md-spring-expressive-fast-spatial: ${MOTION.springWeb.expressiveFastSpatial.curve};
  --md-spring-expressive-spatial: ${MOTION.springWeb.expressiveDefaultSpatial.curve};
  --md-spring-expressive-slow-spatial: ${MOTION.springWeb.expressiveSlowSpatial.curve};
  --md-spring-standard-fast-spatial: ${MOTION.springWeb.standardFastSpatial.curve};
  --md-spring-standard-spatial: ${MOTION.springWeb.standardDefaultSpatial.curve};
  --md-spring-standard-slow-spatial: ${MOTION.springWeb.standardSlowSpatial.curve};
  --md-spring-fast-effects: ${MOTION.springWeb.fastEffects.curve};
  --md-spring-effects: ${MOTION.springWeb.defaultEffects.curve};
  --md-spring-slow-effects: ${MOTION.springWeb.slowEffects.curve};

  /* 动效时长 */
  --md-dur-short1: 50ms; --md-dur-short2: 100ms; --md-dur-short3: 150ms; --md-dur-short4: 200ms;
  --md-dur-medium1: 250ms; --md-dur-medium2: 300ms; --md-dur-medium3: 350ms; --md-dur-medium4: 400ms;
  --md-dur-long1: 450ms; --md-dur-long2: 500ms; --md-dur-long3: 550ms; --md-dur-long4: 600ms;
}`;

const themeBlocks = [];
presetObjects.forEach((p, idx) => {
  const baseSel = `.md-theme-${p.id}`;
  const lightSel = idx === 0 ? `:root, ${baseSel}` : baseSel;
  themeBlocks.push(`/* ${p.label} (${p.id}) · seed ${p.seed} · ${p.variant} · Light */\n${lightSel} {\n${rolesCssBody(p.light.roles)}\n}`);
});
presetObjects.forEach((p, idx) => {
  const darkBody = rolesCssBody(p.dark.roles);
  const darkSel = idx === 0 ? `:root.md-dark, .md-theme-${p.id}.md-dark` : `.md-theme-${p.id}.md-dark`;
  themeBlocks.push(`/* ${p.label} · Dark */\n${darkSel} {\n${darkBody}\n}`);
  if (idx === 0) {
    themeBlocks.push(`@media (prefers-color-scheme: dark) {\n  :root:not(.md-light) {\n${rolesCssBody(p.dark.roles, '    ')}\n  }\n}`);
  }
});

// 工具与组件样式
const typeCss = TYPOGRAPHY.map(t => {
  const isHeadline = t.name.startsWith('display') || t.name.startsWith('headline') || t.name === 'title-large';
  return `.md-type-${t.name} {
  font-family: ${isHeadline ? 'var(--md-font-brand)' : 'var(--md-font-plain)'};
  font-size: ${t.sizePx}px;
  line-height: ${t.linePx}px;
  font-weight: ${t.weight};
  letter-spacing: ${t.trackingEm}em; /* 中文正文建议 letter-spacing: 0 ~ 0.01em */
}`;
}).join('\n');

const componentCss = `
/* ---------------- 基础表面与组件 ---------------- */
.md-surface { background: var(--md-surface); color: var(--md-on-surface); }
.md-elevated-1 { background: var(--md-surface-container-low); box-shadow: var(--md-elevation-1); }
.md-elevated-2 { background: var(--md-surface-container); box-shadow: var(--md-elevation-2); }
.md-elevated-3 { background: var(--md-surface-container-high); box-shadow: var(--md-elevation-3); }

/* 交互状态层：::after 用 currentColor 叠色，符合 M3 "状态层颜色取内容前景色" 规则 */
.md-interactive { position: relative; overflow: hidden; -webkit-tap-highlight-color: transparent; }
.md-interactive::after {
  content: ""; position: absolute; inset: 0; border-radius: inherit;
  background: currentColor; opacity: 0; pointer-events: none;
  transition: opacity 150ms var(--md-ease-standard);
}
.md-interactive:hover::after { opacity: var(--md-state-hover); }
.md-interactive:focus-visible::after { opacity: var(--md-state-focus); }
.md-interactive:active::after { opacity: var(--md-state-pressed); }
.md-interactive:focus-visible { outline: 3px solid var(--md-primary); outline-offset: 2px; }
.md-interactive:disabled, .md-interactive[aria-disabled="true"] { cursor: not-allowed; pointer-events: none; }

/* 按钮：高 40px，胶囊圆角，最小触控热区由外层或 ::before 扩展至 48px */
.md-btn {
  box-sizing: border-box; min-height: 40px; display: inline-flex; align-items: center; justify-content: center;
  gap: 8px; padding: 0 24px; border: none; cursor: pointer; text-decoration: none;
  border-radius: var(--md-shape-full); font-family: var(--md-font-plain);
  font-size: 14px; line-height: 20px; font-weight: 500; letter-spacing: 0;
  background: var(--md-primary); color: var(--md-on-primary);
  transition: transform 200ms var(--md-spring-standard-spatial), box-shadow 150ms var(--md-ease-standard);
}
.md-btn--tonal { background: var(--md-secondary-container); color: var(--md-on-secondary-container); }
.md-btn--outlined { background: transparent; color: var(--md-primary); border: 1px solid var(--md-outline); padding: 0 23px; }
.md-btn--text { background: transparent; color: var(--md-primary); padding: 0 12px; }
.md-btn--elevated { background: var(--md-surface-container-low); color: var(--md-primary); box-shadow: var(--md-elevation-1); }
.md-btn--danger { background: var(--md-error); color: var(--md-on-error); }
.md-btn--danger-tonal { background: var(--md-error-container); color: var(--md-on-error-container); }
.md-btn[aria-disabled="true"] { opacity: 0.38; }

/* 卡片：圆角 12px，内边距 16px；不要在同一张卡上叠加重阴影和描边 */
.md-card {
  box-sizing: border-box; border-radius: var(--md-shape-medium); padding: 16px;
  background: var(--md-surface-container-low); color: var(--md-on-surface);
  box-shadow: var(--md-elevation-1); font-family: var(--md-font-plain);
  transition: box-shadow 200ms var(--md-ease-standard), transform 250ms var(--md-spring-standard-spatial);
}
.md-card--filled { background: var(--md-surface-container-highest); box-shadow: none; }
.md-card--outlined { background: var(--md-surface); box-shadow: none; border: 1px solid var(--md-outline-variant); }
.md-card--tonal { background: var(--md-primary-container); color: var(--md-on-primary-container); box-shadow: none; }
.md-card--interactive:hover { box-shadow: var(--md-elevation-2); }
.md-card--filled.md-card--interactive:hover, .md-card--outlined.md-card--interactive:hover { box-shadow: var(--md-elevation-1); }
.md-card__title { margin: 0 0 6px; font-size: 16px; line-height: 24px; font-weight: 500; letter-spacing: 0; color: inherit; }
.md-card__body { margin: 0; font-size: 14px; line-height: 1.55; color: var(--md-on-surface-variant); letter-spacing: 0; }
.md-card--tonal .md-card__body { color: var(--md-on-primary-container); }

/* Chip：官方圆角 8px（small），选中态用 secondary-container + 对勾（不只靠颜色） */
.md-chip {
  box-sizing: border-box; height: 32px; display: inline-flex; align-items: center; gap: 6px;
  padding: 0 12px; border-radius: var(--md-shape-small); border: 1px solid var(--md-outline);
  background: transparent; color: var(--md-on-surface-variant); font-size: 13px; font-weight: 500;
  cursor: pointer; font-family: var(--md-font-plain);
}
.md-chip--selected { background: var(--md-secondary-container); color: var(--md-on-secondary-container); border-color: transparent; }

/* 表单：Filled 与 Outlined */
.md-field {
  box-sizing: border-box; width: 100%; height: 56px; padding: 0 16px;
  border: none; border-bottom: 1px solid var(--md-on-surface-variant);
  border-radius: 4px 4px 0 0; background: var(--md-surface-container-highest);
  color: var(--md-on-surface); font-size: 16px; font-family: var(--md-font-plain); outline: none;
  transition: border-color 150ms var(--md-ease-standard), box-shadow 150ms var(--md-ease-standard);
}
.md-field:focus { border-bottom: 2px solid var(--md-primary); padding-bottom: 1px; }
.md-field--outlined { border: 1px solid var(--md-outline); border-radius: var(--md-shape-extra-small); background: var(--md-surface); }
.md-field--outlined:focus { border: 2px solid var(--md-primary); padding: 0 15px; }

/* 弹窗、遮罩、Snackbar */
.md-dialog { background: var(--md-surface-container-high); color: var(--md-on-surface); border-radius: var(--md-shape-extra-large); box-shadow: var(--md-elevation-3); padding: 24px; }
.md-snackbar { background: var(--md-inverse-surface); color: var(--md-inverse-on-surface); border-radius: var(--md-shape-extra-small); box-shadow: var(--md-elevation-3); padding: 14px 16px; }
.md-snackbar a, .md-snackbar button { color: var(--md-inverse-primary); font-weight: 500; background: none; border: none; }

/* Callout 提示块（Word/PPT 圆角提示卡的直接参照） */
.md-callout { border-radius: var(--md-shape-medium); padding: 12px 16px; border-left: 4px solid var(--md-primary); background: var(--md-primary-container); color: var(--md-on-primary-container); font-size: 14px; line-height: 1.55; }
.md-callout--success { background: var(--md-success-container); color: var(--md-on-success-container); border-left-color: var(--md-success); }
.md-callout--warning { background: var(--md-warning-container); color: var(--md-on-warning-container); border-left-color: var(--md-warning); }
.md-callout--error { background: var(--md-error-container); color: var(--md-on-error-container); border-left-color: var(--md-error); }
.md-callout--info { background: var(--md-info-container); color: var(--md-on-info-container); border-left-color: var(--md-info); }

/* 表格：水平细分割线，禁止粗黑全网格；数字用等宽数字 */
.md-table { width: 100%; border-collapse: collapse; font-family: var(--md-font-plain); font-size: 14px; color: var(--md-on-surface); font-variant-numeric: tabular-nums; }
.md-table th { background: var(--md-surface-container); color: var(--md-on-surface); font-weight: 500; text-align: left; padding: 12px 14px; border-bottom: 1px solid var(--md-outline-variant); }
.md-table td { padding: 12px 14px; border-bottom: 1px solid var(--md-outline-variant); color: var(--md-on-surface); }
.md-table tbody tr:hover { background: var(--md-surface-container-low); }

/* 导航胶囊指示器 */
.md-nav-item { display: inline-flex; flex-direction: column; align-items: center; gap: 4px; padding: 8px 16px; border-radius: var(--md-shape-small); color: var(--md-on-surface-variant); font-size: 12px; font-weight: 500; cursor: pointer; }
.md-nav-item--active { color: var(--md-on-surface); font-weight: 700; }
.md-nav-item--active .md-nav-pill { background: var(--md-secondary-container); color: var(--md-on-secondary-container); }
.md-nav-pill { display: inline-flex; align-items: center; justify-content: center; height: 32px; min-width: 56px; padding: 0 16px; border-radius: var(--md-shape-full); transition: background 200ms var(--md-ease-standard), transform 300ms var(--md-spring-standard-spatial); }

/* 动效工具类 */
.md-trans-standard { transition: transform 300ms var(--md-ease-standard), opacity 200ms var(--md-ease-standard); }
.md-trans-enter { transition: transform 350ms var(--md-ease-emphasized-decelerate), opacity 200ms var(--md-spring-effects); }
.md-trans-exit { transition: transform 200ms var(--md-ease-standard-accelerate), opacity 150ms var(--md-ease-standard-accelerate); }

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 80ms !important;
    scroll-behavior: auto !important;
  }
}
`;

const cssText = `/**
 * Material Design 3 美化令牌与基础组件样式（由 scripts/build_assets.mjs 自动生成，请勿手改 hex）
 * 用法：
 *   1. 默认主题 m3-purple（M3 基线紫）直接作用于 :root；暗色跟随系统（除非 <html class="md-light">）。
 *   2. 切换主题：在容器或 <html> 上加 class="md-theme-google-blue"（或 tundra-green / terracotta / rose-vibrant / ink-neutral）。
 *   3. 强制深色：给同一容器再加 class="md-dark"；强制浅色加 class="md-light"（默认主题下生效）。
 */
${rootNonColor}

${themeBlocks.join('\n\n')}

${typeCss}

${componentCss}`;

fs.writeFileSync(path.join(ASSETS, 'm3-tokens.css'), cssText, 'utf8');

// ---------------- 生成自包含 theme-gallery.html ----------------
function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// 画廊用纯内联普通 CSS 变量（不依赖外链，file:// 直接双击可开）
const galleryData = {};
for (const p of presetObjects) {
  galleryData[p.id] = {
    label: p.label, scene: p.scene, seed: p.seed, variant: p.variant,
    light: { roles: p.light.roles, palettes: p.light.tonalPalettes },
    dark: { roles: p.dark.roles, palettes: p.dark.tonalPalettes },
  };
}
const galleryJson = JSON.stringify(galleryData);

const galleryHtml = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Material Design 美化 Skill · 令牌与主题画廊</title>
<style>
${cssText}
* { box-sizing: border-box; }
body { margin: 0; background: var(--md-surface); color: var(--md-on-surface); font-family: var(--md-font-plain); }
.wrap { max-width: 1160px; margin: 0 auto; padding: 32px 24px 64px; }
.topbar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 16px; margin-bottom: 24px; }
h1 { font-family: var(--md-font-brand); font-size: 30px; line-height: 38px; font-weight: 500; margin: 0; letter-spacing: 0; }
.sub { margin: 6px 0 0; font-size: 14px; color: var(--md-on-surface-variant); }
.controls { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; margin-bottom: 20px; }
.tab-btn { height: 36px; padding: 0 16px; border-radius: var(--md-shape-full); border: 1px solid var(--md-outline-variant); background: transparent; color: var(--md-on-surface-variant); font-size: 13px; font-weight: 500; cursor: pointer; transition: all 200ms var(--md-ease-standard); }
.tab-btn.active { background: var(--md-secondary-container); color: var(--md-on-secondary-container); border-color: transparent; }
.preset-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 10px; margin-bottom: 28px; }
.preset-card { border: 1.5px solid var(--md-outline-variant); border-radius: 16px; padding: 12px; cursor: pointer; background: var(--md-surface-container-lowest); color: var(--md-on-surface); text-align: left; transition: transform 250ms var(--md-spring-standard-spatial), border-color 150ms, box-shadow 200ms; }
.preset-card:hover { transform: translateY(-2px); box-shadow: var(--md-elevation-1); }
.preset-card.active { border-color: var(--md-primary); box-shadow: 0 0 0 3px var(--md-primary-container); }
.pc-swatches { display: flex; height: 28px; border-radius: 999px; overflow: hidden; margin-bottom: 10px; }
.pc-swatches span { flex: 1; }
.pc-name { font-size: 14px; font-weight: 500; margin-bottom: 2px; }
.pc-scene { font-size: 11px; color: var(--md-on-surface-variant); line-height: 1.4; }
.section-title { font-size: 18px; font-weight: 500; margin: 28px 0 12px; letter-spacing: 0; }
.surface-steps { display: grid; grid-template-columns: repeat(5, 1fr); gap: 10px; margin-bottom: 24px; }
.surface-step { padding: 14px 12px; border-radius: 12px; font-size: 12px; }
.surface-step code { display: block; margin-top: 6px; font-family: var(--md-font-mono); font-size: 11px; opacity: 0.85; }
.grid-2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 16px; }
.row { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; margin-top: 14px; }
.kpi { font-family: var(--md-font-brand); font-size: 38px; font-weight: 500; color: var(--md-primary); line-height: 1.1; margin: 6px 0; }
.pal-row { display: grid; grid-template-columns: repeat(13, minmax(0,1fr)); gap: 4px; margin-bottom: 14px; }
.pal-cell { border: none; background: none; padding: 0; cursor: pointer; text-align: center; }
.pal-chip { display: block; height: 36px; border-radius: 6px; border: 1px solid var(--md-outline-variant); transition: transform 150ms var(--md-ease-standard); }
.pal-cell:hover .pal-chip { transform: scale(1.1); }
.pal-label { display: block; font-size: 10px; font-family: var(--md-font-mono); color: var(--md-on-surface-variant); margin-top: 3px; }
.copy-toast { position: fixed; left: 50%; bottom: 24px; transform: translateX(-50%) translateY(80px); opacity: 0; transition: transform 300ms var(--md-spring-standard-spatial), opacity 200ms var(--md-spring-effects); z-index: 99; font-size: 13px; }
.copy-toast.show { transform: translateX(-50%) translateY(0); opacity: 1; }
table { width: 100%; }
.mono { font-family: var(--md-font-mono); font-size: 12px; }
@media (max-width: 640px) { .pal-row { grid-template-columns: repeat(7, minmax(0,1fr)); } .surface-steps { grid-template-columns: repeat(2,1fr); } }
</style>
</head>
<body>
<div class="wrap">
  <div class="topbar">
    <div>
      <h1>Material Design 美化 · 令牌画廊</h1>
      <p class="sub" id="themeDesc"></p>
    </div>
    <div class="row" style="margin:0">
      <button class="md-btn md-btn--outlined md-interactive" id="darkToggle">切换深色模式</button>
      <button class="md-btn md-interactive" id="exportCss">复制当前主题 CSS</button>
    </div>
  </div>

  <div class="controls" id="presetList" style="display:grid" ></div>

  <div class="section-title">表面层级 · Surface Container 阶梯（不靠重阴影，靠明度台阶分层）</div>
  <div class="surface-steps" id="surfaceSteps"></div>

  <div class="grid-2">
    <div class="md-card">
      <div class="md-card__title">按钮家族 · 胶囊与层级配额</div>
      <p class="md-card__body">Filled / Tonal / Outlined / Text 各司其职，每屏主按钮只有一个视觉重心。</p>
      <div class="row">
        <button class="md-btn md-interactive">主要操作</button>
        <button class="md-btn md-btn--tonal md-interactive">次要操作</button>
        <button class="md-btn md-btn--outlined md-interactive">描边按钮</button>
        <button class="md-btn md-btn--text md-interactive">文字按钮</button>
      </div>
      <div class="row">
        <span class="md-chip md-chip--selected">✓ 已选中筛选</span>
        <span class="md-chip">未选标签</span>
        <button class="md-chip md-interactive">可点击 Chip</button>
      </div>
    </div>
    <div class="md-card md-card--filled">
      <div class="md-card__title">填充卡片 + 语义状态色（与主题有限和谐但守护语义）</div>
      <div class="kpi" id="kpiNum">+24.8%</div>
      <div class="row" style="margin-top:8px">
        <span id="badgeSuccess" style="padding:4px 10px;border-radius:8px;font-size:12px;font-weight:500">运行正常</span>
        <span id="badgeWarning" style="padding:4px 10px;border-radius:8px;font-size:12px;font-weight:500">配额将至</span>
        <span id="badgeError" style="padding:4px 10px;border-radius:8px;font-size:12px;font-weight:500">同步失败</span>
      </div>
      <div style="margin-top:12px;font-size:13px;color:var(--md-on-surface-variant)">数字使用 tabular-nums 等宽数字，长文本正文保持 onSurface 高对比。</div>
    </div>
  </div>

  <div class="grid-2" style="margin-top:16px">
    <div class="md-card md-card--outlined">
      <div class="md-card__title">导航指示器与表单状态层</div>
      <div class="row" style="background:var(--md-surface-container);border-radius:12px;padding:8px;justify-content:space-around">
        <div class="md-nav-item md-nav-item--active"><span class="md-nav-pill">首页</span><span>概览</span></div>
        <div class="md-nav-item"><span class="md-nav-pill">文档</span><span>项目</span></div>
        <div class="md-nav-item"><span class="md-nav-pill">数据</span><span>分析</span></div>
      </div>
      <div style="margin-top:14px"><input class="md-field" value="Material You 输入框状态" aria-label="示例输入框"></div>
    </div>
    <div style="display:flex;flex-direction:column;gap:10px">
      <div class="md-callout"><strong>提示 Info：</strong>浅色容器配同色相深字（T90 配 T30），视觉温润不刺眼。</div>
      <div class="md-callout md-callout--success"><strong>成功 Success：</strong>所有状态色对对比度均 ≥ 6:1。</div>
      <div class="md-callout md-callout--warning"><strong>警告 Warning：</strong>守住琥珀黄色相领地（HCT 74°~96°），不被主题色染成橙色。</div>
      <div class="md-callout md-callout--error"><strong>错误 Error：</strong>沿用官方 M3 Error 角色（HCT 色相 25°、彩度 84）。</div>
    </div>
  </div>

  <div class="section-title">五条色调调色板（点击任意色块复制 Hex）</div>
  <div class="md-card md-card--outlined" id="palettesBox"></div>

  <div class="section-title">当前角色令牌与对比度自检表</div>
  <div class="md-card md-card--outlined" style="padding:0;overflow:auto">
    <table class="md-table" id="rolesTable"></table>
  </div>
</div>

<div class="md-snackbar copy-toast" id="toast">已复制</div>

<script>
const DATA = ${galleryJson};
const DEFAULT_ID = 'm3-purple';
let currentId = DEFAULT_ID;
let dark = false;
const KEY_TONES = new Set([30, 40, 80, 90]);

function hexToRgb(h) {
  const n = parseInt(h.replace('#',''), 16);
  return [(n>>16)&255, (n>>8)&255, n&255];
}
function lin(v) { v/=255; return v<=0.04045 ? v/12.92 : Math.pow((v+0.055)/1.055, 2.4); }
function lum(h) { const c = hexToRgb(h); return 0.2126*lin(c[0]) + 0.7152*lin(c[1]) + 0.0722*lin(c[2]); }
function cr(a,b) { const l1=lum(a), l2=lum(b); return (Math.max(l1,l2)+0.05)/(Math.min(l1,l2)+0.05); }

function applyVars() {
  const m = DATA[currentId][dark ? 'dark' : 'light'];
  for (const [k,v] of Object.entries(m.roles)) {
    const kebab = k.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
    document.documentElement.style.setProperty('--md-' + kebab, v);
  }
  const meta = DATA[currentId];
  document.getElementById('themeDesc').textContent = meta.label + ' · 种子色 ' + meta.seed + ' · 调色板变体 ' + meta.variant + ' · ' + (dark ? '深色模式（Tone 镜像）' : '浅色模式') + ' · ' + meta.scene;
  document.getElementById('darkToggle').textContent = dark ? '切换浅色模式' : '切换深色模式';

  document.querySelectorAll('.preset-card').forEach(el => {
    const active = el.dataset.id === currentId;
    el.classList.toggle('active', active);
  });

  const r = m.roles;
  const steps = [['Lowest', r.surfaceContainerLowest], ['Low', r.surfaceContainerLow], ['默认 Container', r.surfaceContainer], ['High', r.surfaceContainerHigh], ['Highest', r.surfaceContainerHighest]];
  document.getElementById('surfaceSteps').innerHTML = steps.map(([n,h]) =>
    '<div class="surface-step" style="background:' + h + ';color:' + r.onSurface + '">' + n + '<code>' + h + '</code></div>'
  ).join('');

  const setBadge = (id, bg, fg) => { const el = document.getElementById(id); el.style.background = r[bg]; el.style.color = r[fg]; };
  setBadge('badgeSuccess', 'successContainer', 'onSuccessContainer');
  setBadge('badgeWarning', 'warningContainer', 'onWarningContainer');
  setBadge('badgeError', 'errorContainer', 'onErrorContainer');

  const names = [['primary','Primary 主色'], ['secondary','Secondary 辅色'], ['tertiary','Tertiary 第三色'], ['neutral','Neutral 中性灰'], ['neutralVariant','Neutral Variant 变体灰']];
  const tones = [0,10,20,30,40,50,60,70,80,90,95,99,100];
  document.getElementById('palettesBox').innerHTML = names.map(([key,label]) =>
    '<div style="margin-bottom:12px"><div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:6px"><strong style="font-weight:500">' + label + '</strong><span class="mono" style="color:var(--md-on-surface-variant)">点击复制</span></div>' +
    '<div class="pal-row">' + tones.map(t => {
      const h = m.palettes[key][t];
      return '<button class="pal-cell" data-hex="' + h + '" title="' + label + ' Tone ' + t + ': ' + h + '"><span class="pal-chip" style="background:' + h + '"></span><span class="pal-label" style="' + (KEY_TONES.has(t)?'font-weight:700;color:var(--md-on-surface)':'') + '">' + t + '</span></button>';
    }).join('') + '</div></div>'
  ).join('');

  const pairs = [
    ['onPrimary','primary','主按钮白字'],['onPrimaryContainer','primaryContainer','主色容器文字'],
    ['onSecondaryContainer','secondaryContainer','辅色容器文字'],['onTertiaryContainer','tertiaryContainer','第三色容器文字'],
    ['onSurface','surface','正文/页面底'],['onSurfaceVariant','surface','次要文字/页面底'],
    ['onSurfaceVariant','surfaceContainerHighest','次要文字/最高层表面'],
    ['onSuccessContainer','successContainer','成功文字'],['onWarningContainer','warningContainer','警告文字'],
    ['onErrorContainer','errorContainer','错误文字'],['inverseOnSurface','inverseSurface','反色 Snackbar']
  ];
  document.getElementById('rolesTable').innerHTML = '<thead><tr><th>配对</th><th>前景</th><th>背景</th><th>对比度</th><th>结论</th></tr></thead><tbody>' +
    pairs.map(([fg,bg,label]) => {
      const ratio = cr(r[fg], r[bg]);
      return '<tr><td>' + label + '</td><td class="mono">' + r[fg] + '</td><td class="mono">' + r[bg] + '</td><td class="mono">' + ratio.toFixed(2) + ':1</td><td style="color:' + (ratio>=4.5?r.success:r.error) + ';font-weight:500">' + (ratio>=7?'AAA':(ratio>=4.5?'AA 达标':'未达标')) + '</td></tr>';
    }).join('') + '</tbody>';
}

// 渲染预设选择卡（用内联 hex 预览每张卡自身配色，不被当前主题染色）
const presetListEl = document.getElementById('presetList');
presetListEl.className = 'preset-grid';
presetListEl.innerHTML = Object.entries(DATA).map(([id, p]) => {
  const r = p.light.roles;
  return '<button type="button" class="preset-card" data-id="' + id + '">' +
    '<div class="pc-swatches"><span style="background:' + r.primary + '"></span><span style="background:' + r.primaryContainer + '"></span><span style="background:' + r.secondaryContainer + '"></span><span style="background:' + r.tertiary + '"></span><span style="background:' + r.tertiaryContainer + '"></span></div>' +
    '<div class="pc-name">' + p.label + '</div><div class="pc-scene">' + p.scene + '</div></button>';
}).join('');
presetListEl.addEventListener('click', e => {
  const card = e.target.closest('.preset-card');
  if (!card) return;
  currentId = card.dataset.id;
  applyVars();
});

document.getElementById('darkToggle').addEventListener('click', () => { dark = !dark; applyVars(); });

let toastTimer = null;
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
}
function copyText(txt, label) {
  const done = ok => showToast(ok ? ('已复制 ' + label + '：' + (txt.length > 42 ? txt.slice(0,42) + '…' : txt)) : '复制受限，请手动复制：' + txt);
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(txt).then(() => done(true)).catch(() => fallback());
  } else fallback();
  function fallback() {
    try {
      const ta = document.createElement('textarea');
      ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      done(document.execCommand('copy'));
      document.body.removeChild(ta);
    } catch (e) { done(false); }
  }
}
document.getElementById('palettesBox').addEventListener('click', e => {
  const b = e.target.closest('[data-hex]');
  if (b) copyText(b.dataset.hex, '色票');
});
document.getElementById('exportCss').addEventListener('click', () => {
  const r = DATA[currentId][dark ? 'dark' : 'light'].roles;
  const lines = Object.entries(r).map(([k,v]) => '  --md-' + k.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase() + ': ' + v + ';');
  const txt = (dark ? '.md-dark {' : ':root {') + '\\n' + lines.join('\\n') + '\\n}';
  copyText(txt, currentId + (dark ? ' Dark CSS' : ' Light CSS'));
});
applyVars();
</script>
</body>
</html>
`;

fs.writeFileSync(path.join(ASSETS, 'theme-gallery.html'), galleryHtml, 'utf8');
console.log('已生成 assets/tokens.json, assets/m3-tokens.css, assets/theme-gallery.html');
