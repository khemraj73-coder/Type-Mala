# Decisions
## 2026-12-13
- Architecture target: Python 3.12+ and pywebview with dependency-free browser ES modules. This is a design choice, not a passed feasibility spike.
- No Python 3.15 installation, WebView2/Windows 10 test, Devanagari rendering check, or latency benchmark has been run from this environment.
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
- Treat physical Windows/IME, assistive-technology, editorial and signing gates as external evidence requirements; do not mark them complete from automated tests alone.
