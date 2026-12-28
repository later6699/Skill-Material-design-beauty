#!/usr/bin/env node
/**
 * Material Design 3 配色与角色令牌生成器（离线、官方 HCT 精度）
 *
 * 内置 Google 官方 @material/material-color-utilities v0.4.0 单文件打包
 * （scripts/vendor/mcu.bundle.mjs，Apache-2.0），无需 npm install 或联网。
 *
 * 用法：
 *   node scripts/generate_theme.mjs                              # 默认种子色摘要 + 对比度自检
 *   node scripts/generate_theme.mjs --seed "#1A73E8" --variant tonal
 *   node scripts/generate_theme.mjs --preset google-blue --mode dark --format css
 *   node scripts/generate_theme.mjs --seed "#B44B34" --contrast 0.5 --format json --out D:/out/theme.json
 *   node scripts/generate_theme.mjs --format summary --all-presets
 *
 * 参数：
 *   --seed <hex>         种子色，默认 #6750A4
 *   --preset <id>        使用内置预设：m3-purple | google-blue | tundra-green | terracotta | rose-vibrant | ink-neutral
 *   --variant <name>     tonal(默认) | vibrant | neutral | expressive | content | fidelity | monochrome
 *   --mode <mode>        light | dark | both（默认 both）
 *   --contrast <num>     对比度等级 -1.0 ~ 1.0（默认 0；0.5 为中高对比推荐无障碍使用；负值 -1 为官方低对比模式，会让小字跌破 4.5:1，仅用户明确要求低对比柔和风时谨慎使用并留意自检提示）
 *   --format <fmt>       summary | json | css（默认 summary）
 *   --all-presets        一次性处理全部内置预设
 *   --out <path>         将结果写入指定文件（建议写到目标项目目录）
 *   --strict             若任何关键文字/组件配对对比度不达标，进程退出码为 1
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const mcu = await import(pathToFileURL(path.join(__dirname, 'vendor', 'mcu.bundle.mjs')).href);

const {
  Hct, TonalPalette, Contrast, Blend, SchemeTonalSpot, SchemeVibrant, SchemeNeutral,
  SchemeExpressive, SchemeContent, SchemeFidelity, SchemeMonochrome, MaterialDynamicColors,
  hexFromArgb, argbFromHex, lstarFromArgb, redFromArgb, greenFromArgb, blueFromArgb,
} = mcu;

export const VARIANT_CLASSES = {
  tonal: SchemeTonalSpot,
  vibrant: SchemeVibrant,
  neutral: SchemeNeutral,
  expressive: SchemeExpressive,
  content: SchemeContent,
  fidelity: SchemeFidelity,
  monochrome: SchemeMonochrome,
};

export const PRESETS = [
  {
    id: 'm3-purple',
    label: 'M3 基线紫',
    scene: '全局默认 / Material You 基因 / 品牌创意 / 通用产品',
    seed: '#6750A4',
    variant: 'tonal',
  },
  {
    id: 'google-blue',
    label: '谷歌晴空蓝',
    scene: '办公文档 / 商务汇报 / 科技数据 / 学术正式（办公场景默认推断）',
    seed: '#1A73E8',
    variant: 'tonal',
    primaryChroma: 60,
  },
  {
    id: 'tundra-green',
    label: '苔原绿',
    scene: '教育 / 医疗健康 / 环保自然 / 人文社科',
    seed: '#3B6B4F',
    variant: 'tonal',
  },
  {
    id: 'terracotta',
    label: '落日暖陶',
    scene: '消费品牌 / 餐饮美食 / 活动营销 / 生活方式',
    seed: '#B44B34',
    variant: 'tonal',
  },
  {
    id: 'rose-vibrant',
    label: '蔷薇绯粉',
    scene: '时尚美妆 / 社交媒体 / 文创活动 / 年轻受众',
    seed: '#B34A6E',
    variant: 'tonal',
    primaryChroma: 50,
  },
  {
    id: 'ink-neutral',
    label: '墨石灰蓝',
    scene: '金融法律 / 政务严肃 / 高端极简 / 工业专业',
    seed: '#3C4043',
    variant: 'neutral',
  },
];

// 固定品牌/经典色板：不走动态色算法，用于品牌保真与商务蓝灰场景
export const FIXED_PALETTES = {
  workspaceClassic: {
    label: 'Google Workspace 经典蓝灰（固定色板）',
    light: {
      primary: '#1A73E8', onPrimary: '#FFFFFF',
      primaryContainer: '#E8F0FE', onPrimaryContainer: '#1967D2',
      primaryContainerStrongText: '#0B57D0',
      secondary: '#5F6368', onSecondary: '#FFFFFF',
      secondaryContainer: '#F1F3F4', onSecondaryContainer: '#202124',
      surface: '#FFFFFF', onSurface: '#202124', onSurfaceVariant: '#5F6368',
      surfaceContainerLowest: '#FFFFFF', surfaceContainerLow: '#F8F9FA',
      surfaceContainer: '#F1F3F4', surfaceContainerHigh: '#F8F9FA', surfaceContainerHighest: '#F1F3F4',
      outline: '#80868B', outlineVariant: '#DADCE0',
      error: '#D93025', onError: '#FFFFFF', errorContainer: '#FCE8E6', onErrorContainer: '#A50E0E',
      success: '#188038', onSuccess: '#FFFFFF', successContainer: '#CEEAD6', onSuccessContainer: '#0D652D',
      warning: '#E37400', onWarning: '#202124', warningContainer: '#FEEFC3', onWarningContainer: '#7A4B00',
    },
    usage: [
      '主按钮配白字用 #1A73E8（4.51:1 刚过线）时，若文字小于 14px 建议主按钮改用 #0B57D0（6.39:1）更稳。',
      '浅蓝胶囊 #E8F0FE 内的文字必须用 #1967D2（4.68:1）或更高对比的 #0B57D0（5.57:1），不可复用 #1A73E8（3.93:1）。',
      '#5F6368 在白底 6.05:1、#F8F9FA 上 5.74:1，适合次要文字；正文首选 #202124（16.10:1）。',
    ],
  },
  googleBrand: {
    label: 'Google 品牌四色（仅作识别、图标、图表、点缀）',
    colors: {
      blue: '#4285F4', red: '#EA4335', yellow: '#FBBC04', green: '#34A853',
      lightBlue: '#D2E3FC', darkBlue: '#174EA6', lightRed: '#FAD2CF',
      lightYellow: '#FEEFC3', lightGreen: '#CEEAD6',
    },
    pairings: [
      { bg: '#4285F4', fg: '#FFFFFF', note: '仅适合大号图标/图形/大字号粗体（3.56:1 满足非文字 3:1 与大字 3:1），勿放小号正文' },
      { bg: '#EA4335', fg: '#FFFFFF', note: '3.92:1：满足大字与图形 3:1，不满足小字 4.5:1' },
      { bg: '#FBBC04', fg: '#202124', note: '9.43:1：品牌黄必须配深字，严禁配白字' },
      { bg: '#34A853', fg: '#202124', note: '5.27:1：品牌绿配深字可过小字 AA；白字仅 3.06:1 不可作正文' },
      { bg: '#D2E3FC', fg: '#174EA6', note: '品牌浅蓝底 + 深蓝字：高可读品牌标签' },
      { bg: '#FAD2CF', fg: '#A50E0E', note: '品牌浅红底 + 深红字：警示标签' },
      { bg: '#FEEFC3', fg: '#7A4B00', note: '品牌浅黄底 + 琥珀深字：提醒标签' },
      { bg: '#CEEAD6', fg: '#0D652D', note: '品牌浅绿底 + 深绿字：正向标签' },
    ],
  },
};

// 语义状态色锚点与 HCT 色相安全领地（防止和谐算法把警告黄转成橙色、把绿转成黄绿）
const STATUS_SPEC = [
  { name: 'success', anchor: '#1E7E46', lo: 126, hi: 162, maxShift: 14, chromaCap: 60 },
  { name: 'warning', anchor: '#C27D00', lo: 74, hi: 96, maxShift: 12, chromaCap: 78 },
  { name: 'info', anchor: '#0B6BCE', lo: 246, hi: 278, maxShift: 12, chromaCap: 62 },
];

export function normalizeHex(input) {
  let s = String(input || '').trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(s)) s = s.split('').map(c => c + c).join('');
  if (!/^[0-9a-fA-F]{6}$/.test(s)) throw new Error(`无效颜色值: ${input}（应为 #RRGGBB）`);
  return '#' + s.toUpperCase();
}

function getArgbForRole(scheme, roleName) {
  const raw = MaterialDynamicColors[roleName];
  const dc = typeof raw === 'function' ? raw.call(MaterialDynamicColors) : raw;
  if (!dc) throw new Error(`未知 MaterialDynamicColors 角色: ${roleName}`);
  return dc.getArgb(scheme);
}

function ratio(hexA, hexB) {
  const t1 = lstarFromArgb(argbFromHex(normalizeHex(hexA)));
  const t2 = lstarFromArgb(argbFromHex(normalizeHex(hexB)));
  return Contrast.ratioOfTones(t1, t2);
}

export function toneOf(hex) {
  return lstarFromArgb(argbFromHex(normalizeHex(hex)));
}

export function contrastRatio(hexA, hexB) {
  return ratio(hexA, hexB);
}

const hexU = argb => hexFromArgb(argb).toUpperCase();

function buildTonalGroup(palette, isDark, labelPrefix = '') {
  const tAct = isDark ? 80 : 40;
  const tOnAct = isDark ? 20 : 100;
  const tC = isDark ? 30 : 90;
  const tOnC = isDark ? 90 : 30;
  return {
    group: {
      color: hexU(palette.tone(tAct)),
      onColor: hexU(palette.tone(tOnAct)),
      container: hexU(palette.tone(tC)),
      onContainer: hexU(palette.tone(tOnC)),
    },
    prefix: labelPrefix,
  };
}

// 带自动对比度护栏的组生成：solid 角色对 >= minOnColor（默认 4.8），container 对 >= minOnContainer（默认 6.0）
function buildSafeGroup(palette, isDark, minOnColor = 4.8, minOnContainer = 6.0) {
  let tAct = isDark ? 80 : 40;
  const tOnAct = isDark ? 20 : 100;
  while (ratio(hexU(palette.tone(tOnAct)), hexU(palette.tone(tAct))) < minOnColor) {
    if (isDark && tAct >= 95) break;
    if (!isDark && tAct <= 15) break;
    tAct += isDark ? 1 : -1;
  }
  const tC = isDark ? 30 : 90;
  let tOnC = isDark ? 90 : 30;
  while (ratio(hexU(palette.tone(tOnC)), hexU(palette.tone(tC))) < minOnContainer) {
    if (isDark && tOnC >= 99) break;
    if (!isDark && tOnC <= 5) break;
    tOnC += isDark ? 1 : -1;
  }
  return {
    color: hexU(palette.tone(tAct)),
    onColor: hexU(palette.tone(tOnAct)),
    container: hexU(palette.tone(tC)),
    onContainer: hexU(palette.tone(tOnC)),
  };
}

function boundedSemanticHue(anchorHue, primaryHue, lo, hi, maxShift) {
  const diff = ((primaryHue - anchorHue + 540) % 360) - 180;
  const shift = Math.max(-maxShift, Math.min(maxShift, diff));
  let h = (anchorHue + shift + 360) % 360;
  if (lo <= hi) {
    h = Math.max(lo, Math.min(hi, h));
  }
  return h;
}

const ROLE_MAP = {
  primary: ['primary', 'onPrimary', 'primaryContainer', 'onPrimaryContainer'],
  secondary: ['secondary', 'onSecondary', 'secondaryContainer', 'onSecondaryContainer'],
  tertiary: ['tertiary', 'onTertiary', 'tertiaryContainer', 'onTertiaryContainer'],
};

const FLAT_ROLES = [
  'primary', 'onPrimary', 'primaryContainer', 'onPrimaryContainer',
  'secondary', 'onSecondary', 'secondaryContainer', 'onSecondaryContainer',
  'tertiary', 'onTertiary', 'tertiaryContainer', 'onTertiaryContainer',
  'error', 'onError', 'errorContainer', 'onErrorContainer',
  'surface', 'surfaceDim', 'surfaceBright',
  'surfaceContainerLowest', 'surfaceContainerLow', 'surfaceContainer', 'surfaceContainerHigh', 'surfaceContainerHighest',
  'onSurface', 'onSurfaceVariant', 'outline', 'outlineVariant',
  'inverseSurface', 'inverseOnSurface', 'inversePrimary',
  'background', 'onBackground', 'surfaceTint',
];

export function buildModeScheme(options, isDark) {
  const seedHex = normalizeHex(options.seed || '#6750A4');
  const variant = options.variant || 'tonal';
  const Cls = VARIANT_CLASSES[variant];
  if (!Cls) throw new Error(`不支持的变体 ${variant}，可选：${Object.keys(VARIANT_CLASSES).join(', ')}`);
  const contrastLevel = Number(options.contrast || 0);
  const hct = Hct.fromInt(argbFromHex(seedHex));
  const scheme = new Cls(hct, isDark, contrastLevel);

  const out = {};
  for (const r of FLAT_ROLES) {
    out[r] = hexU(getArgbForRole(scheme, r));
  }

  const palettes = {
    primary: scheme.primaryPalette,
    secondary: scheme.secondaryPalette,
    tertiary: scheme.tertiaryPalette,
    neutral: scheme.neutralPalette,
    neutralVariant: scheme.neutralVariantPalette,
    error: scheme.errorPalette,
  };

  // 支持可选主色彩度覆盖（用于 google-blue 等更鲜明的品牌主色，同时保留官方表面色与错误色）
  if (typeof options.primaryChroma === 'number') {
    palettes.primary = TonalPalette.fromHueAndChroma(hct.hue, options.primaryChroma);
    const g = buildSafeGroup(palettes.primary, isDark, 4.8, 6.0);
    out.primary = g.color;
    out.onPrimary = g.onColor;
    out.primaryContainer = g.container;
    out.onPrimaryContainer = g.onContainer;
    out.surfaceTint = out.primary;
  }

  // 内置 M3 错误色 + 有界和谐的成功/警告/信息色（保证语义色相与对比度）
  const status = {
    error: {
      color: out.error, onColor: out.onError,
      container: out.errorContainer, onContainer: out.onErrorContainer,
    },
  };
  const onSurface = out.onSurface;
  const surfaceBg = out.surface;
  for (const spec of STATUS_SPEC) {
    const anchorHct = Hct.fromInt(argbFromHex(spec.anchor));
    const hue = boundedSemanticHue(anchorHct.hue, hct.hue, spec.lo, spec.hi, spec.maxShift);
    const chroma = Math.min(anchorHct.chroma, spec.chromaCap);
    const pal = TonalPalette.fromHueAndChroma(hue, chroma);
    let tAct = isDark ? 80 : 40;
    const tOnAct = isDark ? 20 : 100;
    // 同时保证白/深字在按钮上可读，且状态色本身作为前景/图标在 surface 上 >= 4.5
    while ((ratio(hexU(pal.tone(tOnAct)), hexU(pal.tone(tAct))) < 4.8 ||
            ratio(hexU(pal.tone(tAct)), surfaceBg) < 4.5)) {
      if (isDark && tAct >= 92) break;
      if (!isDark && tAct <= 20) break;
      tAct += isDark ? 1 : -1;
    }
    const tC = isDark ? 30 : 90;
    let tOnC = isDark ? 90 : 30;
    while (ratio(hexU(pal.tone(tOnC)), hexU(pal.tone(tC))) < 6.0) {
      if (isDark && tOnC >= 99) break;
      if (!isDark && tOnC <= 5) break;
      tOnC += isDark ? 1 : -1;
    }
    const group = {
      color: hexU(pal.tone(tAct)),
      onColor: hexU(pal.tone(tOnAct)),
      container: hexU(pal.tone(tC)),
      onContainer: hexU(pal.tone(tOnC)),
    };
    status[spec.name] = group;
    const cap = spec.name.charAt(0).toUpperCase() + spec.name.slice(1);
    out[spec.name] = group.color;
    out['on' + cap] = group.onColor;
    out[spec.name + 'Container'] = group.container;
    out['on' + cap + 'Container'] = group.onContainer;
  }
  // 深底/浅底上的 error 文本本身也保证在 surface 上 >= 4.5（官方 error T40 通常已达 ~6:1）
  if (ratio(out.error, surfaceBg) < 4.5) {
    const ep = scheme.errorPalette;
    let te = isDark ? 80 : 40;
    while (ratio(hexU(ep.tone(te)), surfaceBg) < 4.5) {
      if (isDark && te >= 95) break;
      if (!isDark && te <= 15) break;
      te += isDark ? 1 : -1;
    }
    // 保持角色配对不变时优先微调前景；若仅微调 error 文本用途，保留官方 error 按钮不动，另存 errorText
    out.errorText = hexU(ep.tone(te));
  } else {
    out.errorText = out.error;
  }

  const paletteTones = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 95, 99, 100];
  const tonalPalettes = {};
  for (const [k, pal] of Object.entries(palettes)) {
    tonalPalettes[k] = {};
    for (const t of paletteTones) tonalPalettes[k][t] = hexU(pal.tone(t));
  }

  return {
    mode: isDark ? 'dark' : 'light',
    seed: seedHex,
    variant,
    contrastLevel,
    isDark,
    sourceHct: {
      hue: Number(hct.hue.toFixed(2)),
      chroma: Number(hct.chroma.toFixed(2)),
      tone: Number(hct.tone.toFixed(2)),
    },
    roles: out,
    tonalPalettes,
  };
}

export function buildPresetConfig(cfg, opts = {}) {
  const merged = { ...cfg, ...opts };
  return {
    id: cfg.id || null,
    label: cfg.label || '自定义主题',
    scene: cfg.scene || '',
    seed: normalizeHex(merged.seed || cfg.seed),
    variant: merged.variant || cfg.variant || 'tonal',
    light: buildModeScheme({ ...merged, seed: cfg.seed || merged.seed }, false),
    dark: buildModeScheme({ ...merged, seed: cfg.seed || merged.seed }, true),
  };
}

export function auditRoles(roles) {
  const textChecks = [
    ['onPrimary', 'primary', 4.5], ['onPrimaryContainer', 'primaryContainer', 4.5],
    ['onSecondary', 'secondary', 4.5], ['onSecondaryContainer', 'secondaryContainer', 4.5],
    ['onTertiary', 'tertiary', 4.5], ['onTertiaryContainer', 'tertiaryContainer', 4.5],
    ['onError', 'error', 4.5], ['onErrorContainer', 'errorContainer', 4.5],
    ['onSuccess', 'success', 4.5], ['onSuccessContainer', 'successContainer', 4.5],
    ['onWarning', 'warning', 4.5], ['onWarningContainer', 'warningContainer', 4.5],
    ['onInfo', 'info', 4.5], ['onInfoContainer', 'infoContainer', 4.5],
    ['onSurface', 'surface', 7.0], ['onSurface', 'surfaceContainer', 7.0], ['onSurface', 'surfaceContainerHighest', 7.0],
    ['onSurfaceVariant', 'surface', 4.5], ['onSurfaceVariant', 'surfaceContainerLow', 4.5],
    ['onSurfaceVariant', 'surfaceContainer', 4.5], ['onSurfaceVariant', 'surfaceContainerHigh', 4.5],
    ['onSurfaceVariant', 'surfaceContainerHighest', 4.5],
    ['inverseOnSurface', 'inverseSurface', 4.5],
    ['errorText', 'surface', 4.5], ['success', 'surface', 4.5], ['warning', 'surface', 4.5], ['info', 'surface', 4.5],
  ];
  const uiChecks = [
    ['primary', 'surface', 3.0], ['outline', 'surface', 3.0],
  ];
  const results = [];
  for (const [fg, bg, min] of [...textChecks, ...uiChecks]) {
    if (!(fg in roles) || !(bg in roles)) continue;
    const r = ratio(roles[fg], roles[bg]);
    const td = Math.abs(toneOf(roles[fg]) - toneOf(roles[bg]));
    results.push({
      fgRole: fg, bgRole: bg, fg: roles[fg], bg: roles[bg],
      ratio: Number(r.toFixed(2)), toneDiff: Number(td.toFixed(1)),
      minRatio: min, pass: r >= min,
    });
  }
  const failed = results.filter(x => !x.pass);
  const textResults = results.filter(x => x.minRatio >= 4.5);
  return {
    pass: failed.length === 0,
    minRatio: Math.min(...results.map(x => x.ratio)),
    minTextRatio: textResults.length ? Number(Math.min(...textResults.map(x => x.ratio)).toFixed(2)) : null,
    checks: results,
    failed,
  };
}

function camelToKebab(s) {
  return s.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
}

function rolesToCssVars(roles, indent = '  ') {
  return Object.entries(roles)
    .map(([k, v]) => `${indent}--md-${camelToKebab(k)}: ${v};`)
    .join('\n');
}

export function presetToCss(preset, selectorLight, selectorDark) {
  const lSel = selectorLight || `.md-theme-${preset.id || 'custom'}`;
  const dSel = selectorDark || `${lSel}.md-dark`;
  const l = preset.light.roles;
  const d = preset.dark.roles;
  // 非文字描边 outlineVariant 允许低对比；onPrimary 等与主背景成对变量一并输出
  return `${lSel} {\n${rolesToCssVars(l)}\n}\n${dSel} {\n${rolesToCssVars(d)}\n}`;
}

// ---------------- CLI ----------------
function parseArgs(argv) {
  const args = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const key = a.slice(2);
      const next = argv[i + 1];
      if (next === undefined || next.startsWith('--')) {
        args[key] = true;
      } else {
        args[key] = next;
        i++;
      }
    } else {
      args._.push(a);
    }
  }
  return args;
}

function formatSummary(preset) {
  const lines = [];
  lines.push(`主题：${preset.label}${preset.id ? ` (${preset.id})` : ''}`);
  if (preset.scene) lines.push(`适用：${preset.scene}`);
  lines.push(`种子色：${preset.seed}  变体：${preset.variant}  对比度档位：${preset.light.contrastLevel}`);
  for (const modeKey of ['light', 'dark']) {
    const m = preset[modeKey];
    const audit = auditRoles(m.roles);
    lines.push('');
    lines.push(`【${modeKey === 'light' ? '浅色模式' : '深色模式'}】  对比度自检：${audit.pass ? '全部通过' : `未通过 ${audit.failed.length} 项`}（文字配对最低 ${audit.minTextRatio}:1；含描边非文字项最低 ${audit.minRatio}:1，描边门槛 3:1）`);
    const r = m.roles;
    const row = (label, keys) => lines.push(`  ${label.padEnd(14, ' ')} ${keys.map(k => `${k}=${r[k]}`).join('  ')}`);
    row('主色', ['primary', 'onPrimary', 'primaryContainer', 'onPrimaryContainer']);
    row('辅色', ['secondary', 'onSecondary', 'secondaryContainer', 'onSecondaryContainer']);
    row('第三/强调色', ['tertiary', 'onTertiary', 'tertiaryContainer', 'onTertiaryContainer']);
    row('错误', ['error', 'onError', 'errorContainer', 'onErrorContainer']);
    row('成功', ['success', 'onSuccess', 'successContainer', 'onSuccessContainer']);
    row('警告', ['warning', 'onWarning', 'warningContainer', 'onWarningContainer']);
    row('信息', ['info', 'onInfo', 'infoContainer', 'onInfoContainer']);
    row('表面', ['surface', 'surfaceContainerLowest', 'surfaceContainerLow', 'surfaceContainer']);
    row('高层表面', ['surfaceContainerHigh', 'surfaceContainerHighest', 'surfaceDim', 'surfaceBright']);
    row('文字/描边', ['onSurface', 'onSurfaceVariant', 'outline', 'outlineVariant']);
    if (audit.failed.length) {
      for (const f of audit.failed) {
        lines.push(`  [未达标] ${f.fgRole}(${f.fg}) on ${f.bgRole}(${f.bg}) = ${f.ratio}:1（要求 ${f.minRatio}:1）`);
      }
    }
    lines.push('  主色梯 Primary：' + [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 95, 99, 100].map(t => `${t}:${m.tonalPalettes.primary[t]}`).join(' '));
  }
  return lines.join('\n');
}

export function buildAllTokens() {
  const presets = {};
  for (const cfg of PRESETS) {
    presets[cfg.id] = buildPresetConfig(cfg);
  }
  return {
    meta: {
      name: 'material-design-beauty tokens',
      spec: 'Material Design 3 (2021 color roles + Expressive 2025/2026 motion, shape and state tokens)',
      generator: '@material/material-color-utilities v0.4.0 (bundled offline)',
      defaultPreset: 'm3-purple',
      officeScenePreset: 'google-blue',
      fontStacks: {
        brand: '"Google Sans", "Google Sans Flex", "Roboto", "Noto Sans SC", "Source Han Sans SC", "PingFang SC", "Microsoft YaHei", "微软雅黑", sans-serif',
        plain: '"Roboto", "Google Sans Text", "Noto Sans SC", "Source Han Sans SC", "PingFang SC", "Microsoft YaHei UI", "微软雅黑", sans-serif',
        officeWindows: '"Microsoft YaHei", "微软雅黑", "DengXian", "等线", sans-serif',
        serifCn: '"Noto Serif SC", "Source Han Serif SC", "思源宋体", "SimSun", "宋体", serif',
        mono: '"JetBrains Mono", "Roboto Mono", "Consolas", "Courier New", monospace',
      },
    },
    presets,
    fixed: FIXED_PALETTES,
  };
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
if (isMain) {
  const args = parseArgs(process.argv.slice(2));
  const format = args.format || 'summary';
  const mode = args.mode || 'both';
  let presetsToRun = [];

  if (args['all-presets']) {
    presetsToRun = PRESETS.map(p => buildPresetConfig(p, { contrast: Number(args.contrast || 0) }));
  } else if (args.preset) {
    const cfg = PRESETS.find(p => p.id === args.preset);
    if (!cfg) {
      console.error(`未知预设 ${args.preset}，可选：${PRESETS.map(p => p.id).join(', ')}`);
      process.exit(2);
    }
    const overrides = {};
    if (args.seed) overrides.seed = args.seed;
    if (args.variant) overrides.variant = args.variant;
    if (args.contrast !== undefined) overrides.contrast = Number(args.contrast);
    presetsToRun = [buildPresetConfig(cfg, overrides)];
  } else {
    const cfg = {
      id: null,
      label: '自定义种子色方案',
      seed: args.seed || '#6750A4',
      variant: args.variant || 'tonal',
    };
    if (args.contrast !== undefined) cfg.contrast = Number(args.contrast);
    presetsToRun = [buildPresetConfig(cfg)];
  }

  let outputText = '';
  let anyFail = false;

  if (format === 'json') {
    const payload = args['all-presets']
      ? { presets: Object.fromEntries(presetsToRun.map(p => [p.id, p])) }
      : (mode === 'both' ? presetsToRun[0] : presetsToRun[0][mode]);
    for (const p of presetsToRun) {
      for (const mk of ['light', 'dark']) {
        if (!auditRoles(p[mk].roles).pass) anyFail = true;
      }
    }
    outputText = JSON.stringify(payload, null, 2);
  } else if (format === 'css') {
    const chunks = presetsToRun.map(p => presetToCss(p, args.preset || p.id ? (`.md-theme-${p.id || 'custom'}`) : ':root'));
    outputText = chunks.join('\n\n');
  } else {
    outputText = presetsToRun.map(p => formatSummary(p)).join('\n\n' + '='.repeat(72) + '\n\n');
    for (const p of presetsToRun) {
      if (!auditRoles(p.light.roles).pass || !auditRoles(p.dark.roles).pass) anyFail = true;
    }
  }

  if (args.out) {
    const outPath = path.resolve(args.out);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, outputText + (outputText.endsWith('\n') ? '' : '\n'), 'utf8');
    console.log(`已写入：${outPath}`);
  } else {
    process.stdout.write(outputText + '\n');
  }

  if (args.strict && anyFail) {
    process.exitCode = 1;
  }
}
