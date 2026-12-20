# Architecture

Browser ES modules own key events and typing engine; Python/pywebview owns the desktop window, SQLite persistence, exports and Windows integration. JSON packs hold layouts, lessons, locales and themes. Node's built-in test runner covers the JS engine; pytest covers Python persistence. The Edge WebView2 window has been launched successfully in Windows CI, but IME input, Devanagari shaping, Python 3.15 compatibility and latency still require target-Windows measurements; no feasibility spike is claimed complete.
