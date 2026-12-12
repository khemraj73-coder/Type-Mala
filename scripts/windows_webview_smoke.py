# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Khemraj Bhattarai
"""Launch a real Edge WebView2 window on a Windows CI runner and close it cleanly."""
import threading
import webview

window = webview.create_window(
    "Type-Mala WebView2 smoke test",
    html="<html><meta charset='utf-8'><body><h1>टाइप-माला</h1><p>Devanagari WebView2 smoke test</p></body></html>",
    width=640,
    height=420,
)

def close_window():
    window.destroy()

def on_loaded():
    timer = threading.Timer(5, close_window)
    timer.daemon = True
    timer.start()

webview.start(on_loaded, gui="edgechromium", debug=False)
