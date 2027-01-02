# SPDX-License-Identifier: LicenseRef-KRB-Source-Available
# Copyright (c) 2026 Khemraj Bhattarai
import sys
from pathlib import Path

import webview

from .bridge import Api


def main():
    root = Path(__file__).resolve().parents[2]
    page = root / "web" / "index.html"
    if not page.exists():
        page = Path(getattr(sys, "_MEIPASS", root)) / "web" / "index.html"
    webview.create_window(
        "Type-Mala · टाइप-माला",
        page.as_uri() + "?host=pywebview",
        js_api=Api(),
        width=1080,
        height=800,
        min_size=(720, 600),
    )
    webview.start()


if __name__ == "__main__":
    main()
