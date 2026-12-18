# Architecture

Browser ES modules own the views, typing engine, games and preferences. The application uses no runtime framework, remote assets, accounts or network API. `web/src/ui/app.js` coordinates the views; pure modules under `web/src/engine/` handle graphemes, metrics, adaptation, profiles, preferences and persistence.

`web/src/engine/repository.js` provides one asynchronous facade. When pywebview's API is ready, calls delegate to `src/type_mala/bridge.py` and SQLite. In a normal browser, `LocalSessionRepository` uses localStorage, or temporary memory when storage is unavailable. Version-1 JSON backups share field validation, a 5 MB limit and a 10,000-session limit across both repositories.

Python/pywebview owns the desktop window and local SQLite persistence. `scripts/serve.mjs` is a development-only static server for browser preview; it is not a runtime dependency of the packaged application.

Node's built-in test runner covers the JavaScript engines and repositories. A development-only jsdom smoke test exercises the actual DOM controller and UI flows. pytest covers Python persistence, and Ruff covers Python lint. Hosted Windows CI also launches the real UI in Edge WebView2 and checks controller readiness, rendered targets and lesson options with bounded retries/timeouts. That hosted smoke does not replace physical IME, Devanagari rendering, real-browser matrix or assistive-technology acceptance, which remain separate release gates.
