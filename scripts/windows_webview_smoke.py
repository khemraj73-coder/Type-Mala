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
errors = []
state = {"ready": False}
load_timer = None


def destroy_window():
    try:
        window.destroy()
    except Exception as exc:  # noqa: BLE001 - renderer plugin errors vary; report them to CI.
        errors.append(exc)


def schedule(callback, seconds, *args):
    global load_timer
    load_timer = threading.Timer(seconds, callback, args=args)
    load_timer.daemon = True
    load_timer.start()


def verify_when_ready(attempt=0):
    problem = None
    try:
        title = window.evaluate_js("document.title")
        ready = window.evaluate_js(
            "document.documentElement.dataset.appReady === 'true' && "
            "document.querySelectorAll('#target .unit').length > 0 && "
            "document.querySelectorAll('#lesson option').length === 5"
        )
        if not title or "Type-Mala" not in title:
            problem = RuntimeError(f"Type-Mala UI did not load correctly: {title!r}")
        elif ready is not True:
            problem = RuntimeError("Type-Mala controller or lesson view did not initialize")
        else:
            state["ready"] = True
            schedule(destroy_window, 6)
            return
    except Exception as exc:  # noqa: BLE001 - retry renderer/JS failures, then report the last one.
        problem = exc

    if attempt >= 30:
        errors.append(RuntimeError(f"WebView2 readiness failed: {problem}"))
        destroy_window()
        return
    schedule(verify_when_ready, 1, attempt + 1)


def on_loaded():
    verify_when_ready()


def on_timeout():
    errors.append(TimeoutError("WebView2 smoke test exceeded 90 seconds"))
    destroy_window()


watchdog = threading.Timer(90, on_timeout)
watchdog.daemon = True
watchdog.start()
try:
    webview.start(on_loaded, gui="edgechromium", debug=False)
finally:
    watchdog.cancel()
    if load_timer is not None:
        load_timer.cancel()

if not state["ready"] and not errors:
    errors.append(RuntimeError("WebView2 event loop exited before the UI became ready"))
if errors:
    raise RuntimeError("WebView2 smoke test failed") from errors[0]
print("WebView2 smoke passed: title, controller readiness, targets and five lesson options")
