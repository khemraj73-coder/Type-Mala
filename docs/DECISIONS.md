# Decisions
## 2026-12-13
- Architecture target: Python 3.12+ and pywebview with dependency-free browser ES modules. This is a design choice, not a passed feasibility spike.
- No Python 3.15 installation, WebView2/Windows 10 test, Devanagari rendering check, or latency benchmark has been run from this environment.
- English QWERTY starter is limited. Nepali Romanized and all future Nepali layouts remain unverified until two independent references and test vectors are recorded.
- Code MIT; original lesson content/assets intended CC0 1.0, subject to human review.
- No bundled fonts/sounds yet; use OS fallback fonts.
- Repository name exists. PyPI availability and legal name clearance remain unchecked.

## 2026-12-29 (v0.3.0)
- Multi-platform strategy: keep `web/` as the single UI. Package it with Electron (Windows/macOS/Linux), Capacitor (Android/iOS) and as a static PWA. The Python/pywebview/SQLite Windows build stays supported in parallel; no working feature was removed.
- Electron serves the app from a private `app://type-mala/` origin (stable origin keeps local progress between launches; ES modules work). Pages hosted on GitHub Pages need the owner to enable Pages, so the web build ships as a release zip for now.
- Browser builds store progress in `localStorage` through `web/src/engine/local-store.js`, mirroring `storage.py` validation and backup format so backups move between Python and other builds.
- Releases are created first (with bilingual notes); `build-apps.yml` and `release-windows.yml` run on `release: published` and upload files, avoiding races between jobs creating the same release.
- No paid signing: macOS app is unsigned (right-click → Open), iOS is an unsigned IPA for sideloading, Android is a debug-signed APK.
- 2026-12-30: update check uses public GitHub API (CSP connect-src api.github.com) with no data sent; macOS zip dropped (unsigned mac can't self-update anyway), so popup opens the dmg.

## 2027-01-01 License change
- Owner directive: replace MIT with a source-available proprietary license (LICENSE). Insights (streak, weak aksharas) are computed on-device from existing session rows, so no schema change and the Python/SQLite build works unchanged.
