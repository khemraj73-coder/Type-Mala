# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Khemraj Bhattarai
"""Launch the real Type-Mala UI in Edge WebView2 on a Windows CI runner."""
import sys
import threading
from pathlib import Path

import webview

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))

from type_mala.bridge import Api  # noqa: E402

page = ROOT / "web" / "index.html"
if not page.is_file():
    raise FileNotFoundError(page)

window = webview.create_window(
    "Type-Mala · टाइप-माला — WebView2 smoke test",
    page.as_uri(),
    js_api=Api(),
    width=1080,
    height=800,
    min_size=(720, 600),
)


def on_loaded():
    title = window.evaluate_js("document.title")
    if not title or "Type-Mala" not in title:
        raise RuntimeError(f"Type-Mala UI did not load correctly: {title!r}")
    timer = threading.Timer(6, window.destroy)
    timer.daemon = True
    timer.start()


webview.start(on_loaded, gui="edgechromium", debug=False)
