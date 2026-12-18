# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Khemraj Bhattarai
"""Launch the real Type-Mala UI in Edge WebView2 on a Windows CI runner."""
import threading
from pathlib import Path

import webview

from type_mala.bridge import Api

ROOT = Path(__file__).resolve().parents[1]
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
    ready = window.evaluate_js(
        "document.documentElement.dataset.appReady === 'true' && "
        "document.querySelectorAll('#target .unit').length > 0 && "
        "document.querySelectorAll('#lesson option').length === 5"
    )
    if ready is not True:
        raise RuntimeError("Type-Mala controller or lesson view did not initialize")
    timer = threading.Timer(6, window.destroy)
    timer.daemon = True
    timer.start()


webview.start(on_loaded, gui="edgechromium", debug=False)
