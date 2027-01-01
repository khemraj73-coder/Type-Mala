# SPDX-License-Identifier: LicenseRef-KRB-Source-Available
# Copyright (c) 2026 Khemraj Bhattarai
"""Build Type-Mala's original 3D app icon as SVG (dev tool).

Concept "Akshar Mala": a glossy 3D keycap carrying the Devanagari letter क,
hung on a garland (mala) of key beads, with the KRB sunrise bead and a small
KRB mark. Glyphs are converted to outlines so the SVG renders identically
everywhere without fonts. Usage: python scripts/build_icon_svg.py <devanagari.ttf> <latin-bold.ttf>
"""
import math
import sys
from pathlib import Path

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parents[1]


def glyph_path(font_file, text, x, baseline, size, center=True, wght=None):
    font = TTFont(font_file)
    if wght is not None and "fvar" in font:
        from fontTools.varLib.instancer import instantiateVariableFont

        axes = {"wght": wght}
        if any(a.axisTag == "wdth" for a in font["fvar"].axes):
            axes["wdth"] = 100
        font = instantiateVariableFont(font, axes)
    cmap = font.getBestCmap()
    gs = font.getGlyphSet()
    scale = size / font["head"].unitsPerEm
    names = [cmap[ord(ch)] for ch in text]
    width = sum(gs[n].width for n in names) * scale
    cursor = x - width / 2 if center else x
    pen = SVGPathPen(gs)
    for name in names:
        tpen = TransformPen(pen, (scale, 0, 0, -scale, cursor, baseline))
        gs[name].draw(tpen)
        cursor += gs[name].width * scale
    return pen.getCommands()


def keycap(cx, cy, w, h, depth, r, face, side, glyph="", gid=""):
    x, y = cx - w / 2, cy - h / 2
    return f"""
  <g>
    <rect x="{x:.1f}" y="{y + depth:.1f}" width="{w}" height="{h}" rx="{r}" fill="{side}"/>
    <rect x="{x:.1f}" y="{y:.1f}" width="{w}" height="{h}" rx="{r}" fill="url(#{face})"/>
    <rect x="{x + w * .08:.1f}" y="{y + h * .06:.1f}" width="{w * .84:.1f}" height="{h * .42:.1f}" rx="{r * .8:.1f}" fill="url(#gloss)"/>
    {glyph}
  </g>"""


def build(dev_font, latin_font, full_bleed=False, foreground_only=False):
    s = 1024
    parts = []
    # Big keycap with क
    big_cx, big_cy, big_w, big_h = 512, 470, 430, 400
    ka = glyph_path(dev_font, "क", big_cx, big_cy + 118, 330, wght=760)
    krb = glyph_path(latin_font, "KRB", 512, 912, 84)
    # Garland of beads along an arc under the keycap
    beads = []
    n = 9
    for i in range(n):
        t = i / (n - 1)
        ang = math.pi * (0.06 + 0.88 * t)
        bx = 512 - 360 * math.cos(ang)
        by = 520 + 250 * math.sin(ang)
        if i == n // 2:
            continue  # the central bead sits behind the KRB mark
        size = 58 if i % 2 else 50
        fill = "sunBead" if i in (1, 7) else "bead"
        beads.append(
            f'<rect x="{bx - size / 2:.1f}" y="{by - size / 2 + 8:.1f}" width="{size}" height="{size}" rx="{size * .3:.1f}" fill="#0b2a3a"/>'
            f'<rect x="{bx - size / 2:.1f}" y="{by - size / 2:.1f}" width="{size}" height="{size}" rx="{size * .3:.1f}" fill="url(#{fill})"/>'
            f'<rect x="{bx - size * .34:.1f}" y="{by - size * .42:.1f}" width="{size * .68:.1f}" height="{size * .3:.1f}" rx="{size * .14:.1f}" fill="#fff" fill-opacity=".38"/>'
        )
    string = '<path d="M152 548 C 250 840, 774 840, 872 548" fill="none" stroke="url(#thread)" stroke-width="10" stroke-linecap="round"/>'
    if not foreground_only:
        tile_r = 0 if full_bleed else 230
        inset = 0 if full_bleed else 40
        parts.append(
            f'<rect x="{inset}" y="{inset + (0 if full_bleed else 14)}" width="{s - 2 * inset}" height="{s - 2 * inset}" rx="{tile_r}" fill="#06131f" opacity="{0 if full_bleed else .45}" filter="url(#blur)"/>'
            f'<rect x="{inset}" y="{inset}" width="{s - 2 * inset}" height="{s - 2 * inset}" rx="{tile_r}" fill="url(#tile)"/>'
            f'<rect x="{inset}" y="{inset}" width="{s - 2 * inset}" height="{s - 2 * inset}" rx="{tile_r}" fill="url(#tileGlow)"/>'
        )
        parts.append('<circle cx="770" cy="236" r="96" fill="url(#sun)" opacity=".95"/>')
    group = []
    group.append(string)
    group.extend(beads)
    group.append(f'<ellipse cx="{big_cx}" cy="{big_cy + 255}" rx="220" ry="34" fill="#020b12" opacity=".45" filter="url(#blur)"/>')
    group.append(keycap(big_cx, big_cy, big_w, big_h, 46, 86, "keyFace", "#0f6c72",
                        glyph=f'<path d="{ka}" fill="url(#letter)" filter="url(#emboss)"/>'))
    # KRB mark plate
    group.append('<rect x="402" y="842" width="220" height="92" rx="34" fill="#4a1607"/>'
                 '<rect x="402" y="832" width="220" height="92" rx="34" fill="url(#sunBead)"/>')
    group.append(f'<path d="{krb}" fill="#fff8f2"/>')
    content = "".join(parts) + "".join(group)
    if foreground_only or full_bleed:
        # keep the important art inside the adaptive-icon safe zone (66%)
        content = "".join(parts) + f'<g transform="translate(512 512) scale(.70) translate(-512 -500)">{"".join(group)}</g>'
    return f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" role="img" aria-label="Type-Mala · टाइप-माला · KRB">
<defs>
  <linearGradient id="tile" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#16324f"/><stop offset=".55" stop-color="#0f2236"/><stop offset="1" stop-color="#081522"/></linearGradient>
  <radialGradient id="tileGlow" cx=".25" cy=".12" r=".85"><stop offset="0" stop-color="#5fe3d0" stop-opacity=".35"/><stop offset=".6" stop-color="#5fe3d0" stop-opacity="0"/></radialGradient>
  <radialGradient id="sun" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#ffc08f"/><stop offset=".5" stop-color="#ff7a45"/><stop offset="1" stop-color="#e5481f"/></radialGradient>
  <linearGradient id="keyFace" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4ef0d6"/><stop offset=".55" stop-color="#1fb7b0"/><stop offset="1" stop-color="#138c92"/></linearGradient>
  <linearGradient id="gloss" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <linearGradient id="bead" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd8ff"/><stop offset="1" stop-color="#3f7fd6"/></linearGradient>
  <linearGradient id="sunBead" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffa36d"/><stop offset="1" stop-color="#e5481f"/></linearGradient>
  <linearGradient id="thread" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffd27a"/><stop offset=".5" stop-color="#ff9a52"/><stop offset="1" stop-color="#ffd27a"/></linearGradient>
  <linearGradient id="letter" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e6fffa"/></linearGradient>
  <filter id="blur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="18"/></filter>
  <filter id="emboss" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="10" stdDeviation="6" flood-color="#06404a" flood-opacity=".55"/></filter>
</defs>
{content}
</svg>
"""


def main():
    dev, latin = sys.argv[1], sys.argv[2]
    out = ROOT / "assets" / "icon"
    out.mkdir(parents=True, exist_ok=True)
    (out / "icon.svg").write_text(build(dev, latin), encoding="utf-8")
    (out / "icon-fullbleed.svg").write_text(build(dev, latin, full_bleed=True), encoding="utf-8")
    (out / "icon-foreground.svg").write_text(build(dev, latin, foreground_only=True), encoding="utf-8")
    print("wrote", out)


if __name__ == "__main__":
    main()
