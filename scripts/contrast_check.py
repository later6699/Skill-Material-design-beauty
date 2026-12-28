#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
WCAG 对比度与感知明度（Tone / CIELAB L*）检测及自动保色相修复工具（纯 Python 标准库，零第三方依赖）。

功能：
1. 计算任意两色的精确 WCAG 对比度与 Tone（L*）差；Tone 差 >= 50 约对应 >= 4.5:1。
2. --suggest 自动修复前景色：在线性 RGB 空间向黑缩放或向白混合，保持原色色相与彩度方向不变，
   二分搜索最小改动量，直到满足目标对比度（默认 4.5:1，小字/正文）。
3. --check-json 批量审查本 Skill assets/tokens.json 中所有主题的全部角色配对。
4. --check-css  批量审查任意 CSS 文件中的 --md-* 颜色自定义属性配对（支持嵌套 @media 解析）。

用法示例：
  python scripts/contrast_check.py "#1A73E8" "#E8F0FE" --suggest
  python scripts/contrast_check.py --pair "#FFFFFF:#4285F4" --pair "#202124:#FBBC04" --target 4.5 --suggest
  python scripts/contrast_check.py --check-json scripts/../assets/tokens.json --json
  python scripts/contrast_check.py --check-css assets/m3-tokens.css --strict

退出码：默认始终为 0（除非用法错误）；加 --strict 时若有未达标配对则返回 1。
"""
import argparse
import json
import math
import re
import sys
from pathlib import Path

if sys.platform == "win32":
    try:
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
        sys.stderr.reconfigure(encoding="utf-8", errors="replace")
    except Exception:
        pass


def linearize(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def delinearize(v):
    if v <= 0.0031308:
        s = 12.92 * v
    else:
        s = 1.055 * (max(0.0, v) ** (1.0 / 2.4)) - 0.055
    return max(0.0, min(1.0, s))


def parse_color(value):
    """支持 #RGB、#RRGGBB（可省 #）与 rgb(r,g,b)，返回 (r,g,b) 0~255 整数元组。"""
    if isinstance(value, (tuple, list)) and len(value) == 3:
        return tuple(int(round(max(0, min(255, x)))) for x in value)
    s = str(value).strip()
    m = re.fullmatch(r"rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})[^)]*\)", s, re.I)
    if m:
        return tuple(max(0, min(255, int(g))) for g in m.groups())
    h = s.lstrip("#")
    if len(h) == 3 and all(c in "0123456789abcdefABCDEF" for c in h):
        h = "".join(c * 2 for c in h)
    if not re.fullmatch(r"[0-9a-fA-F]{6}", h):
        raise ValueError(f"无法解析颜色：{value!r}（请使用 #RRGGBB）")
    return int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)


def to_hex(rgb):
    return "#{:02X}{:02X}{:02X}".format(*[int(max(0, min(255, round(c)))) for c in rgb])


def rel_luminance(rgb):
    r, g, b = (linearize(c / 255.0) for c in rgb)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def contrast_ratio(a, b):
    ya = rel_luminance(parse_color(a))
    yb = rel_luminance(parse_color(b))
    hi, lo = max(ya, yb), min(ya, yb)
    return (hi + 0.05) / (lo + 0.05)


def tone_lstar(color):
    """WCAG Y 换算 CIE L*（即 Material HCT 的 Tone 明度）。"""
    y = rel_luminance(parse_color(color))
    return 116.0 * (y ** (1.0 / 3.0)) - 16.0 if y > 0.008856 else 903.3 * y


def grade(ratio):
    if ratio >= 7.0:
        return "AAA"
    if ratio >= 4.5:
        return "AA"
    if ratio >= 3.0:
        return "AA-Large/UI"
    return "Fail"


def _min_change_to_contrast(anchor_hex, other_hex, target, anchor_is_fg=True, borrow_hue_from=None):
    """固定 other_hex，把 anchor 朝“黑”或“白”最小改动到达 target。

    borrow_hue_from：当 anchor 自身接近中性白/灰（线性 RGB 通道极差 < 0.02）且需要加深时，
    借用 borrow_hue_from 的线性色彩比例作为起点，使生成的深色字与背景同色系（如浅黄底配琥珀深字），
    而不是变成死板的中性灰。
    """
    anchor_rgb = parse_color(anchor_hex)
    anchor_lin = [linearize(c / 255.0) for c in anchor_rgb]
    span = max(anchor_lin) - min(anchor_lin)
    base_lin = anchor_lin
    borrowed = False
    if borrow_hue_from and span < 0.02:
        bl = [linearize(c / 255.0) for c in parse_color(borrow_hue_from)]
        if max(bl) - min(bl) >= 0.02:
            base_lin = bl
            borrowed = True

    orig_y = rel_luminance(anchor_rgb)
    other_y = rel_luminance(parse_color(other_hex))
    prefer_darken = orig_y <= other_y

    def best_dir(direction, start_lin):
        def at_t(t):
            if direction == "darken":
                lin = [c * (1.0 - t) for c in start_lin]
            else:
                lin = [c + (1.0 - c) * t for c in anchor_lin]
            return to_hex([delinearize(v) * 255.0 for v in lin])

        # 若借用背景色相，t=0 对应的是原 anchor（可能对比不足），因此搜索区间从略大于 0 开始由二分收敛
        extreme = at_t(1.0)
        if contrast_ratio(extreme, other_hex) < target - 1e-9:
            return None
        lo, hi = 0.0, 1.0
        if not borrowed and contrast_ratio(at_t(0.0), other_hex) >= target:
            return at_t(0.0)
        best = extreme
        for _ in range(28):
            mid = (lo + hi) / 2.0
            cand = at_t(mid)
            ok = contrast_ratio(cand, other_hex) >= target
            # 深色路径下若基色不是原色，cand 可能先于 anchor 满足对比；要求 cand 不比原 anchor 更偏离 target 方向
            if not ok:
                # 继续二分上界
                lo = mid
                continue
            # 对借用色相的深色路径，确保候选真的比原前景更深（更接近背景暗端），而非比原白字还浅
            if direction == "darken" and rel_luminance(parse_color(cand)) >= orig_y and anchor_is_fg:
                lo = mid
                continue
            hi = mid
            best = cand
        return best

    first_dir = "darken" if prefer_darken else "lighten"
    second_dir = "lighten" if prefer_darken else "darken"
    for direction in (first_dir, second_dir):
        cand = best_dir(direction, base_lin)
        if cand and contrast_ratio(cand, other_hex) >= target:
            tone_delta = abs(tone_lstar(cand) - tone_lstar(anchor_hex))
            method = "线性加深" if direction == "darken" else "线性提亮混白"
            if borrowed and direction == "darken":
                method = "借用背景色相的深字（同色系 Tone-on-Tone）"
            return {
                "hex": cand,
                "ratio": round(contrast_ratio(cand, other_hex), 2),
                "toneBefore": round(tone_lstar(anchor_hex), 1),
                "toneAfter": round(tone_lstar(cand), 1),
                "toneDelta": round(tone_delta, 1),
                "method": method + "（保持原色温方向）",
            }
    return None


def suggest_fixes(fg_hex, bg_hex, target=4.5):
    """同时给出两种修复方案，并按 Material 组件逻辑给出推荐：
    - keepBackground：保留背景色，调整前景文字/图标色（浅色容器、Chip、胶囊首选）。
    - keepForeground：保留前景文字色（如白字），微调背景按钮/色块明度（白字主按钮首选）。
    """
    fg_hex = to_hex(parse_color(fg_hex))
    bg_hex = to_hex(parse_color(bg_hex))
    fg_opt = _min_change_to_contrast(fg_hex, bg_hex, target, anchor_is_fg=True, borrow_hue_from=bg_hex)
    bg_opt = _min_change_to_contrast(bg_hex, fg_hex, target, anchor_is_fg=False, borrow_hue_from=None)

    t_bg = tone_lstar(bg_hex)
    fg_is_light = tone_lstar(fg_hex) >= 80
    chosen_key = None
    reason = ""
    if fg_opt and not bg_opt:
        chosen_key, reason = "keepBackground", "只有调整前景色可满足目标"
    elif bg_opt and not fg_opt:
        chosen_key, reason = "keepForeground", "只有调整背景色可满足目标"
    elif fg_opt and bg_opt:
        if t_bg >= 65:
            chosen_key, reason = "keepBackground", "浅色/高明度底色适合保留底色、改用同色系深字（Material  tonal 容器逻辑）"
        elif fg_is_light and bg_opt["toneDelta"] <= 18:
            chosen_key, reason = "keepForeground", "中深色按钮只需微调底色即可保留纯白字，视觉最干净（Material 主按钮逻辑）"
        else:
            chosen_key, reason = "keepBackground", "调整前景色对整体色面改动更小"

    return {
        "originalFg": fg_hex, "originalBg": bg_hex, "target": target,
        "recommended": chosen_key, "reason": reason,
        "keepBackground": fg_opt,   # 形如 {hex: 新前景, ...}，背景不变
        "keepForeground": bg_opt,   # 形如 {hex: 新背景, ...}，前景不变
    }


def suggest_foreground(fg_hex, bg_hex, target=4.5):
    """兼容单前景修复接口：返回推荐方案对应的角色色值。"""
    res = suggest_fixes(fg_hex, bg_hex, target)
    out = {
        "original": res["originalFg"], "background": res["originalBg"], "target": target,
        "recommended": res["recommended"], "reason": res["reason"],
    }
    if res["recommended"] == "keepForeground" and res["keepForeground"]:
        bg_new = res["keepForeground"]["hex"]
        out.update({
            "hex": fg_hex, "newBackground": bg_new,
            "ratio": res["keepForeground"]["ratio"],
            "method": "保留前景色，背景改为 " + bg_new + "（" + res["keepForeground"]["method"] + "）",
        })
    elif res["keepBackground"]:
        out.update({
            "hex": res["keepBackground"]["hex"], "newBackground": bg_hex,
            "ratio": res["keepBackground"]["ratio"], "method": res["keepBackground"]["method"],
        })
    else:
        out["hex"] = None
        out["note"] = "背景本身处于中间明度，仅调整单侧颜色无法达到该对比度，请同时拉开前景与背景的明度差。"
    return out


ROLE_PAIRS = [
    ("onPrimary", "primary", 4.5), ("onPrimaryContainer", "primaryContainer", 4.5),
    ("onSecondary", "secondary", 4.5), ("onSecondaryContainer", "secondaryContainer", 4.5),
    ("onTertiary", "tertiary", 4.5), ("onTertiaryContainer", "tertiaryContainer", 4.5),
    ("onError", "error", 4.5), ("onErrorContainer", "errorContainer", 4.5),
    ("onSuccess", "success", 4.5), ("onSuccessContainer", "successContainer", 4.5),
    ("onWarning", "warning", 4.5), ("onWarningContainer", "warningContainer", 4.5),
    ("onInfo", "info", 4.5), ("onInfoContainer", "infoContainer", 4.5),
    ("onSurface", "surface", 7.0), ("onSurface", "surfaceContainer", 7.0),
    ("onSurface", "surfaceContainerHighest", 7.0),
    ("onSurfaceVariant", "surface", 4.5), ("onSurfaceVariant", "surfaceContainerLow", 4.5),
    ("onSurfaceVariant", "surfaceContainer", 4.5), ("onSurfaceVariant", "surfaceContainerHigh", 4.5),
    ("onSurfaceVariant", "surfaceContainerHighest", 4.5),
    ("inverseOnSurface", "inverseSurface", 4.5),
    ("primary", "surface", 3.0), ("outline", "surface", 3.0),
]


def kebab_to_camel(k):
    parts = k.split("-")
    return parts[0] + "".join(p.capitalize() for p in parts[1:])


def audit_role_map(roles, label="roles", suggest=False):
    results = []
    for fg_key, bg_key, minimum in ROLE_PAIRS:
        if fg_key not in roles or bg_key not in roles:
            continue
        fg, bg = roles[fg_key], roles[bg_key]
        try:
            r = contrast_ratio(fg, bg)
        except ValueError:
            continue
        item = {
            "scope": label, "fgRole": fg_key, "bgRole": bg_key,
            "fg": to_hex(parse_color(fg)), "bg": to_hex(parse_color(bg)),
            "ratio": round(r, 2), "toneDiff": round(abs(tone_lstar(fg) - tone_lstar(bg)), 1),
            "required": minimum, "grade": grade(r), "pass": r >= minimum - 1e-9,
        }
        if not item["pass"] and suggest:
            item["suggestion"] = suggest_fixes(fg, bg, minimum)
        results.append(item)
    failed = [x for x in results if not x["pass"]]
    text_items = [x for x in results if x["required"] >= 4.5]
    return {
        "label": label,
        "total": len(results),
        "passCount": len(results) - len(failed),
        "pass": not failed,
        "minTextRatio": round(min((x["ratio"] for x in text_items), default=0), 2),
        "failed": failed,
        "results": results,
    }


def audit_tokens_json(path, suggest=False):
    data = json.loads(Path(path).read_text(encoding="utf-8"))
    audits = []
    for pid, preset in data.get("presets", {}).items():
        for mk in ("light", "dark"):
            roles = preset.get(mk, {}).get("roles")
            if roles:
                audits.append(audit_role_map(roles, f"{pid}.{mk}", suggest))
    ws = data.get("fixed", {}).get("workspaceClassic", {}).get("light")
    if ws:
        audits.append(audit_role_map(ws, "fixed.workspaceClassic.light", suggest))
    return audits


def iter_css_blocks(text):
    """剥离注释后，解析所有最内层规则块（selector, body），兼容 @media 嵌套。"""
    clean = re.sub(r"/\*.*?\*/", "", text, flags=re.S)
    stack = []
    token_start = 0
    i = 0
    while i < len(clean):
        ch = clean[i]
        if ch == "{":
            selector = clean[token_start:i].strip()
            stack.append((selector, i + 1))
            token_start = i + 1
        elif ch == "}":
            if stack:
                selector, body_start = stack.pop()
                body = clean[body_start:i]
                if "{" not in body and ":" in body:
                    yield selector, body
            token_start = i + 1
        elif ch == ";" and not stack:
            token_start = i + 1
        i += 1


def audit_css(path, suggest=False):
    text = Path(path).read_text(encoding="utf-8")
    blocks = list(iter_css_blocks(text))
    # 收集 :root 基础变量供子选择器回退合并（仅回退颜色变量）
    root_vars = {}
    for sel, body in blocks:
        if sel.strip() in (":root", ":root, html"):
            for k, v in re.findall(r"(--md-[\w-]+)\s*:\s*([^;]+);", body):
                root_vars[k] = v.strip()

    audits = []
    for sel, body in blocks:
        if sel.startswith("@") or sel.strip() in (":root", ":root, html"):
            continue
        vars_here = dict(root_vars)
        found = 0
        for k, v in re.findall(r"(--md-[\w-]+)\s*:\s*([^;]+);", body):
            val = v.strip()
            if re.match(r"^#[0-9a-fA-F]{3}([0-9a-fA-F]{3})?$", val):
                role = kebab_to_camel(k[5:])
                vars_here[role] = val
                found += 1
        if found >= 6:
            audits.append(audit_role_map(vars_here, sel.strip(), suggest))
    return audits


def format_suggestion_lines(s, indent="  "):
    lines = []
    fg_opt, bg_opt = s.get("keepBackground"), s.get("keepForeground")
    if fg_opt:
        tag = " [推荐]" if s.get("recommended") == "keepBackground" else ""
        lines.append(f"{indent}方案A 保留背景 {s['originalBg']} 不变，前景改为 {fg_opt['hex']} -> {fg_opt['ratio']}:1（{fg_opt['method']}，Tone 变化 {fg_opt['toneDelta']}）{tag}")
    if bg_opt:
        tag = " [推荐]" if s.get("recommended") == "keepForeground" else ""
        lines.append(f"{indent}方案B 保留前景 {s['originalFg']} 不变，背景改为 {bg_opt['hex']} -> {bg_opt['ratio']}:1（{bg_opt['method']}，Tone 变化 {bg_opt['toneDelta']}）{tag}")
    if not lines:
        lines.append(f"{indent}无法仅靠单侧调整达标：背景处于中间明度，请同时拉开前景与背景的明度差。")
    elif s.get("reason"):
        lines.append(f"{indent}推荐理由：{s['reason']}")
    return "\n" + "\n".join(lines)


def print_audits(audits, show_all=False):
    total_checks = sum(a["total"] for a in audits)
    total_pass = sum(a["passCount"] for a in audits)
    all_ok = all(a["pass"] for a in audits)
    print(f"批量审查汇总：{len(audits)} 个作用域，{total_pass}/{total_checks} 项通过 -> {'全部通过' if all_ok else '存在未达标项'}")
    for a in audits:
        mark = "PASS" if a["pass"] else "FAIL"
        print(f"  [{mark}] {a['label']}：{a['passCount']}/{a['total']}，文字配对最低 {a['minTextRatio']}:1")
        if show_all:
            for r in a["results"]:
                print(f"      {r['fgRole']}({r['fg']}) on {r['bgRole']}({r['bg']}) = {r['ratio']}:1 "
                      f"[Tone差 {r['toneDiff']}] 要求 {r['required']}:1 -> {r['grade']}")
        for f in a["failed"]:
            line = (f"      [未达标] {f['fgRole']}({f['fg']}) on {f['bgRole']}({f['bg']}) = {f['ratio']}:1 "
                    f"（要求 {f['required']}:1）")
            if "suggestion" in f:
                line += format_suggestion_lines(f["suggestion"], indent="           ")
            print(line)
    return all_ok


def main():
    parser = argparse.ArgumentParser(description="WCAG 对比度、Tone 明度差与保色相自动修复工具")
    parser.add_argument("colors", nargs="*", help="位置参数：两个或偶数个颜色值（fg bg ...）")
    parser.add_argument("--pair", action="append", default=[], help="颜色对，格式 '#前景:#背景'，可重复")
    parser.add_argument("--target", type=float, default=4.5, help="目标对比度，默认 4.5（大字/图标用 3.0，AAA 用 7.0）")
    parser.add_argument("--suggest", action="store_true", help="未达标时给出保色相自动修复色值")
    parser.add_argument("--check-json", help="审查 tokens.json 中全部主题角色配对")
    parser.add_argument("--check-css", help="审查 CSS 文件中的 --md-* 角色配对")
    parser.add_argument("--show-all", action="store_true", help="批量审查时打印全部配对明细")
    parser.add_argument("--json", action="store_true", help="以 JSON 格式输出")
    parser.add_argument("--strict", action="store_true", help="存在未达标项时退出码设为 1")
    args = parser.parse_args()

    any_fail = False

    if args.check_json or args.check_css:
        audits = []
        if args.check_json:
            audits += audit_tokens_json(args.check_json, args.suggest)
        if args.check_css:
            audits += audit_css(args.check_css, args.suggest)
        if args.json:
            print(json.dumps(audits, ensure_ascii=False, indent=2))
        else:
            print_audits(audits, args.show_all)
        any_fail = not all(a["pass"] for a in audits)
    else:
        pairs = []
        if len(args.colors) % 2 != 0:
            print("错误：位置颜色参数必须为偶数个（fg bg 成对传入）。", file=sys.stderr)
            sys.exit(2)
        for i in range(0, len(args.colors), 2):
            pairs.append((args.colors[i], args.colors[i + 1]))
        for p in args.pair:
            sep = ":" if ":" in p else ("," if "," in p else None)
            if not sep:
                print(f"错误：--pair 格式应为 '#前景:#背景'，收到 {p}", file=sys.stderr)
                sys.exit(2)
            fg, bg = p.split(sep, 1)
            pairs.append((fg.strip(), bg.strip()))

        if not pairs:
            parser.print_help()
            sys.exit(0)

        out = []
        for fg, bg in pairs:
            r = contrast_ratio(fg, bg)
            t1, t2 = tone_lstar(fg), tone_lstar(bg)
            item = {
                "fg": to_hex(parse_color(fg)), "bg": to_hex(parse_color(bg)),
                "ratio": round(r, 2), "target": args.target,
                "grade": grade(r), "pass": r >= args.target,
                "toneFg": round(t1, 1), "toneBg": round(t2, 1),
                "toneDiff": round(abs(t1 - t2), 1),
            }
            if args.suggest and not item["pass"]:
                item["suggestion"] = suggest_fixes(fg, bg, args.target)
            out.append(item)
            if not item["pass"]:
                any_fail = True

        if args.json:
            print(json.dumps(out, ensure_ascii=False, indent=2))
        else:
            for item in out:
                mark = "PASS" if item["pass"] else "FAIL"
                print(f"[{mark}] 前景 {item['fg']} (Tone {item['toneFg']}) on 背景 {item['bg']} (Tone {item['toneBg']})")
                print(f"      对比度 = {item['ratio']}:1（目标 {item['target']}:1，等级 {item['grade']}）；Tone 差 = {item['toneDiff']}")
                if "suggestion" in item:
                    print(format_suggestion_lines(item["suggestion"], indent="      "))
    if args.strict and any_fail:
        sys.exit(1)


if __name__ == "__main__":
    main()
