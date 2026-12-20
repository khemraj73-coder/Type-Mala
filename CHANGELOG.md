# Changelog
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
