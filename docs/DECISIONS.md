# Decisions
## 2026-12-13
- Architecture target: Python 3.12+ and pywebview with dependency-free browser ES modules. This is a design choice, not a passed feasibility spike.
- As of 2026-12-13, no Python 3.15 installation, WebView2/Windows 10 test, Devanagari rendering check, or latency benchmark had been run from this environment. A hosted Windows WebView2 smoke later passed on 2026-12-18; physical Windows 10, manual Devanagari rendering and latency acceptance remain open.
- English QWERTY starter is limited. Nepali Romanized and all future Nepali layouts remain unverified until two independent references and test vectors are recorded.
- Code MIT; original lesson content/assets intended CC0 1.0, subject to human review.
- No bundled fonts/sounds yet; use OS fallback fonts.
- Repository name exists. PyPI availability and legal name clearance remain unchecked.

## 2026-12-18
- Keep the application on dependency-free browser ES modules at runtime. jsdom is a development-only UI test dependency; the static preview server is not packaged.
- Use one asynchronous repository facade: pywebview/SQLite on desktop and localStorage (or temporary memory) in a browser. Version-1 backups remain portable across both.
- Preserve existing profile-name internal spacing and enforce the same trimmed 1–40 character validation in Python and JavaScript to avoid orphaning local history.
- Count extra graphemes once and cap displayed/saved rates at 1,000 WPM / 5,000 CPM so pasted text or clock anomalies cannot create invalid persistent metrics.
- Add English/Nepali interface locales as draft copy. Automated key parity does not constitute fluent Nepali review.
- Treat physical Windows/IME, assistive-technology, editorial, clean-install and signing gates as external evidence requirements; do not mark them complete from automated tests alone.
- Bound hosted WebView2 smoke runs with readiness retries, watchdog/step timeouts and fail-closed early-exit handling. A previous stall has no established root cause; do not describe the hardening as a proven diagnosis.
- Keep unsigned CI artifacts distinct from public release assets. Record artifact metadata honestly, but require successful download, SHA-256/PE/signature inspection and clean-device testing before distribution sign-off.
