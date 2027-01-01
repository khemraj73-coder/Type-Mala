# Changelog
## 0.5.0 - 2027-01-01
- Added: daily practice streak (current and longest) and a configurable daily goal with a progress bar.
- Added: weak-akshara list built on-device from saved sessions (Nepali aksharas and English letters).
- Added: lessons finish and save automatically when typed correctly; result line with personal-best detection.
- Added: "Next lesson" button, "Copy result", shortcuts (Ctrl+Enter save, Esc restart, Alt+N next).
- Added: the app remembers the last language, level, lesson and mode.
- Added: "Check for updates" button in About (offline-safe).
- Changed: premium About with the owner branding plate "Khemraj Bhattarai · KRB — Developer • Builder • Innovator"; footer updated.
- Changed: license is now the source-available proprietary LICENSE (Copyright (c) 2026 Khemraj Bhattarai, all rights reserved); SPDX headers, package metadata and CITATION updated. Versions already released under MIT keep their MIT grant.
- Tests: insights engine, preferences goal, branding/license tests (60 JS tests, 11 Python).
## 0.4.0 - 2026-12-30
- Added: update popup (नेपाली/English) with direct installer link, skip-version, offline-safe check.
- Added: offline/online notice with auto-retry.
- Changed: edge-to-edge responsive mobile layout; Releases now contain direct app files, no zip.

## 0.3.0 — 2026-12-29
- New platforms from one shared offline web UI: Electron desktop apps for Windows (installer + portable), macOS (Intel + Apple Silicon, unsigned) and Linux (AppImage + deb); Capacitor Android APK and unsigned iOS IPA; offline web/PWA zip with manifest and service worker. The Python/WebView2 Windows installer is still published.
- Fully working practice history everywhere: a new on-device store (same API and validation as the SQLite bridge) saves sessions, CSV export, backup/restore and per-profile delete on Web, desktop and mobile builds.
- Original 3D "Akshar Mala" app icon (keycap क on a key-bead garland with the KRB sunrise) in every size: favicon, PWA 192/512 + maskable, apple-touch, Windows .ico, macOS .icns, Linux PNG, Android adaptive and iOS.
- "Akshar Mala" 3D interface: cards tilt toward the pointer with a light glare, buttons and keyboard keys lift and press, layered depth shadows; a garland progress bar lights a bead as each part of the lesson is typed. Everything turns off with Reduce motion, high contrast or the system reduced-motion setting.
- KRB branding: logo in header, About card with "KRB · Khemraj Bhattarai" and contact, installer publisher and app metadata.
- Bundled Noto Sans Devanagari (OFL) so Nepali text renders correctly on Linux, Android, iOS and the web.
- Faster typing: the practice passage reuses its DOM nodes on each keystroke instead of rebuilding them (from PR #12).
- Fixes: very fast or very short sessions failed to save (WPM above the 1,000 limit); now capped. "Save result", history, export and backup no longer silently do nothing outside the Python desktop app; profile list no longer reads storage directly when it is blocked.

## 0.2.0 — 2026-12-20
- Added the full learning suite: 40 English and 40 Nepali draft lessons across eight levels, akshara-aware live feedback, Continue / Stop-on-error / Blind / No-backspace modes and custom passages up to 1,000 characters.
- Added 60-second Speed Sprint and 30-second Accuracy Challenge games, adaptive practice-level recommendations and a progress dashboard.
- Added named local profiles with isolated SQLite history, CSV export, validated JSON backup/restore and per-profile history deletion.
- Added the Nepali Unicode Traditional QWERTY base/Shift reference map alongside English QWERTY and Nepali Romanized maps, an on-screen visual keyboard and key-coverage tests.
- Added accessibility preferences: font scaling, high contrast, reduced motion and optional sound feedback.
- Added Windows packaging and delivery: PyInstaller application build, Inno Setup installer, tag-triggered direct-EXE release workflow with optional Authenticode signing, and an Edge WebView2 UI smoke test in CI.
- Fixed stale profile-isolation copy in the UI, a malformed Nepali review reference link and documented commands that did not exist; added ignore rules for local Python, Node and build artifacts.
- All Nepali lessons and keyboard maps remain unverified pending independent language and physical-keyboard review.

## 0.1.0 — 2026-12-13
- Initialized repository and maintainer protocol.
- Added initial akshara tokenizer, starter physical-key layouts, simple metrics, typing UI and SQLite persistence bridge.
- Added bilingual README, roadmap, privacy and review documentation.
- This is a partial development preview; see docs/PROGRESS.md and FINAL_REPORT.md.
