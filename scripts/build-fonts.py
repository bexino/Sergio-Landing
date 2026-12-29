#!/usr/bin/env python3
"""从 Sergio Sans SC 可变字体裁出落地页真正用到的字形，生成 WOFF2 子集。

落地页只渲染固定文案，所以不需要 46,290 个码位全量上网（约 15 MB）。
本脚本扫描 src/ 与 index.html 里出现过的所有字符，裁出最小子集（通常几百 KB），
保留 wght 轴与全部 OpenType 特性。

用法：
    python scripts/build-fonts.py [--src ../Sergio-Sans-SC]

依赖：fonttools + brotli（仓库 .venv 里已装）。
改动文案后需要重新跑一次，否则新字符会回退到系统字体。
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "public" / "fonts"
CHARSET_OUT = ROOT / "src" / "generated" / "font-charset.json"

# 扫描这些路径里出现过的字符
SCAN_GLOBS = ["src/**/*.ts", "src/**/*.tsx", "src/**/*.css", "index.html"]

# 页面渲染时用到、但不一定出现在源码里的字符（数字、常用标点、单位符号）
ALWAYS = (
    "0123456789"
    "abcdefghijklmnopqrstuvwxyz"
    "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
    " !\"#$%&'()*+,-./:;<=>?@[\\]^_`{|}~"
    "，。、；：？！“”‘’（）《》【】—…·～％°±×÷→←↑↓∂∑∞≈≠≤≥"
    "「」『』〈〉｜／＼"
)

SOURCES = {
    "upright": "build/fonts/variable/Sergio-Sans-SC[wght].ttf",
    "italic": "build/fonts/variable/Sergio-Sans-SC-Italic[wght].ttf",
}

OUTPUTS = {
    "upright": "Sergio-Sans-SC-subset.woff2",
    "italic": "Sergio-Sans-SC-Italic-subset.woff2",
}


def collect_chars() -> str:
    chars: set[str] = set(ALWAYS)
    for pattern in SCAN_GLOBS:
        for path in ROOT.glob(pattern):
            text = path.read_text(encoding="utf-8", errors="ignore")
            # 源码里的中文注释也一并算上：宁可多几个字形，也不漏字
            chars.update(ch for ch in text if not ch.isspace())
    return "".join(sorted(chars))


def build(src_repo: Path, key: str, text: str) -> None:
    src = src_repo / SOURCES[key]
    if not src.exists():
        sys.exit(f"找不到源字体：{src}")

    font = TTFont(str(src))
    cmap = font.getBestCmap() or {}
    wanted = {ord(ch) for ch in text}
    missing = sorted(chr(cp) for cp in wanted - set(cmap))
    present = "".join(chr(cp) for cp in sorted(wanted & set(cmap)))

    options = subset.Options()
    options.flavor = "woff2"
    options.layout_features = ["*"]  # 保留 calt / ss05 / ss11 等全部特性
    options.name_IDs = ["*"]
    options.notdef_outline = True
    options.hinting = False
    options.ignore_missing_unicodes = True
    options.drop_tables += ["DSIG"]

    subsetter = subset.Subsetter(options=options)
    subsetter.populate(text=present)
    subsetter.subset(font)

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    out = OUT_DIR / OUTPUTS[key]
    subset.save_font(font, str(out), options)

    size_kb = out.stat().st_size / 1024
    print(f"[{key}] {out.name}: {size_kb:.0f} KB, {len(present)} 个字符")
    if missing:
        print(f"    字体未覆盖（将回退到系统字体）：{''.join(missing)}")


def write_charset(text: str) -> None:
    """记录这次扫描到的字符集，供开发期的 font-guard 插件比对。

    只记录「扫描到的字符」而不是「字体里有的字符」：这样守卫只报「上次生成之后
    新增的字符」，不会因为某个字本来就不在源字体里而一直报警。
    """
    CHARSET_OUT.parent.mkdir(parents=True, exist_ok=True)
    chars = sorted(set(text))
    CHARSET_OUT.write_text(json.dumps(chars, ensure_ascii=False), encoding="utf-8")
    print(f"字符集清单：{CHARSET_OUT.relative_to(ROOT)}（{len(chars)} 个字符）")


def main() -> None:
    parser = argparse.ArgumentParser(description="生成落地页字体子集")
    parser.add_argument(
        "--src",
        type=Path,
        default=ROOT.parent / "Sergio-Sans-SC",
        help="Sergio-Sans-SC 仓库路径（默认同级目录）",
    )
    args = parser.parse_args()

    text = collect_chars()
    print(f"扫描到 {len(text)} 个唯一字符")
    for key in SOURCES:
        build(args.src, key, text)
    write_charset(text)


if __name__ == "__main__":
    main()
