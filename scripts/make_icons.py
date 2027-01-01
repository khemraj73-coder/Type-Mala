# SPDX-License-Identifier: LicenseRef-KRB-Source-Available
# Copyright (c) 2026 Khemraj Bhattarai
"""Export every platform icon size from the 1024px PNG masters (dev tool).

Masters come from assets/icon/*.svg (scripts/build_icon_svg.py), rasterized to
build/master-icon.png, build/master-fullbleed.png and build/master-foreground.png.
Usage: python scripts/make_icons.py
"""
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
BUILD = ROOT / "build"
ICON = ROOT / "assets" / "icon"
WEB = ROOT / "web" / "icons"


def main():
    icon = Image.open(BUILD / "master-icon.png").convert("RGBA")
    full = Image.open(BUILD / "master-fullbleed.png").convert("RGBA")
    fore = Image.open(BUILD / "master-foreground.png").convert("RGBA")
    WEB.mkdir(parents=True, exist_ok=True)
    ICON.mkdir(parents=True, exist_ok=True)

    def save(img, size, path):
        img.resize((size, size), Image.LANCZOS).save(path, optimize=True)

    # Web / PWA
    save(icon, 192, WEB / "icon-192.png")
    save(icon, 512, WEB / "icon-512.png")
    save(full, 192, WEB / "maskable-192.png")
    save(full, 512, WEB / "maskable-512.png")
    save(full, 180, WEB / "apple-touch-icon.png")
    save(icon, 32, WEB / "favicon-32.png")
    # Desktop: Electron/Linux PNG, Windows ICO, macOS ICNS
    icon.save(ICON / "icon.png", optimize=True)
    icon.resize((256, 256), Image.LANCZOS).save(
        ICON / "icon.ico", sizes=[(16, 16), (24, 24), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)]
    )
    icon.save(ICON / "icon.icns")
    # Android adaptive + iOS (Capacitor assets inputs)
    full.save(ICON / "icon-only.png", optimize=True)
    fore.save(ICON / "icon-foreground.png", optimize=True)
    bg = Image.new("RGBA", (1024, 1024))
    draw = ImageDraw.Draw(bg)
    for y in range(1024):
        t = y / 1023
        draw.line([(0, y), (1023, y)], fill=(int(22 - 14 * t), int(50 - 29 * t), int(79 - 45 * t), 255))
    bg.save(ICON / "icon-background.png", optimize=True)
    splash = Image.new("RGBA", (2732, 2732), (12, 28, 44, 255))
    mark = icon.resize((900, 900), Image.LANCZOS)
    splash.paste(mark, ((2732 - 900) // 2, (2732 - 900) // 2), mark)
    splash.convert("RGB").save(ICON / "splash.png", optimize=True)
    print("icons written")


if __name__ == "__main__":
    main()
