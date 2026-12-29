# Type-Mala Performance, Typing Latency & Memory Plan

**Status:** Static source audit completed; profiling and implementation pending.  
**Branch:** `perf/typing-ui-memory-audit`  
**Architecture:** Python + pywebview/WebView2 desktop shell, browser ES modules, SQLite local storage.

## 1. Preserve the existing design

Keep the offline-first Windows application, Python bridge, WebView2, JavaScript typing engine and SQLite practice history. The browser owns keystroke processing and rendering; Python owns desktop integration, persistence and Windows-specific behavior. Do not add a heavyweight frontend framework or remote runtime dependency.

## 2. Source-audit findings

- The typing UI's `render()` clears and rebuilds the target passage by creating a span for every token on each render. This is a candidate typing-latency hotspot for long passages; measure at 100, 500 and 1,000 characters before changing it.
- `render()` tokenizes the current typed text to locate the caret after `compareUnits`; avoid repeated tokenization if profiling confirms redundant work.
- The UI already uses local ES modules and native DOM APIs, with no large frontend framework in the inspected package manifest.
- Session history refresh requests at most 100 rows through the Python bridge; SQLite has a profile/id descending index and WAL mode.
- Backup export is explicitly capped at 10,000 sessions and 5 MiB. Preserve these validation and size limits.
- Reduced-motion, high-contrast and visible keyboard-focus styles already exist; preserve them and test the actual WebView2 rendering path.
- The app is intended to work offline and should not gain runtime network calls for visual polish.

## 3. Typing latency and UI rules

1. Keep the keydown/input path synchronous and free of database writes, network calls or expensive layout work.
2. Profile the complete input-to-paint path with Nepali Devanagari composition, Romanized input and English QWERTY.
3. If passage rendering is confirmed expensive, update only changed token nodes or use a carefully tested bounded rendering strategy; preserve caret position, IME composition and accessibility.
4. Avoid rebuilding unrelated dashboard/history/settings regions on each keystroke.
5. Keep typing metrics efficient and avoid repeated full-string tokenization where a measured incremental approach is correct.
6. Debounce persistence and dashboard refresh outside the keystroke-critical path.
7. Keep lesson content, font assets and keyboard maps local; lazy-load non-active lesson groups if asset growth warrants it.
8. Bound history queries and DOM nodes; keep export limits and backup validation.
9. Avoid continuous animations, large image assets and heavy shadow/blur effects.
10. Keep the interface responsive at 320px, 360px, 390px and desktop widths.

## 4. Measurement plan

Use repeatable Windows 10/11 tests with the same WebView2 runtime, display scale, font availability and build:

- Input-to-paint latency for English and Nepali passages at 100, 500 and 1,000 characters.
- Typing WPM/accuracy stability during long sessions.
- Browser/WebView2 renderer memory after cold start, lesson change, game, dashboard refresh and repeated profile switching.
- Python process memory and CPU separately from the WebView2 renderer.
- SQLite query duration for history, profile switching, export and restore.
- IME composition correctness, including multi-code-point Devanagari aksharas.
- Startup time and idle memory after the app has settled.

Record device, Windows build, WebView2 version, Python version, app build and test conditions. Do not treat Python heap or browser heap alone as total application memory.

## 5. Proposed acceptance checks

These are goals to measure, not current performance claims:

- No dropped or duplicated keystrokes during sustained typing.
- No IME composition corruption or caret jumps after any rendering optimization.
- Input-to-paint remains responsive as passage length grows.
- No unbounded DOM growth or memory climb across repeated lesson/profile changes.
- SQLite history, CSV export, JSON backup/restore and profile isolation remain correct.
- No runtime internet dependency is introduced.
- Existing keyboard accessibility, high contrast and reduced-motion behavior remains intact.

## 6. Safe implementation sequence

1. Capture Windows/WebView2 typing latency and process memory baselines.
2. Profile `render()`, tokenization and input event handling.
3. Optimize only the proven hot path, with dedicated regression tests for Nepali composition and caret behavior.
4. Profile history/dashboard refresh and SQLite operations separately.
5. Re-run JS tests, Python tests, WebView2 smoke tests and Windows installer build.
6. Complete physical Windows 10/11 acceptance before claiming release readiness.

## 7. Non-goals

- No online service, analytics or telemetry.
- No migration away from SQLite or offline-first storage.
- No removal of local profiles, sessions, backup/restore or accessibility features.
- No rewrite to React/Electron or another heavyweight desktop runtime without a measured technical need.
