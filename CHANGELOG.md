# Changelog

## Unreleased — 2026-12-18
- Completed the responsive Nepali/English practice interface with navigation, themes and accessible settings.
- Added automatic completion saving, manual attempt saving, custom-lesson restart fixes and save-race protection.
- Completed Speed Sprint and Accuracy Challenge integration with persistent results.
- Added isolated browser profiles/history, dashboard chart, CSV export and working backup/restore/delete flows.
- Added a browser localStorage repository alongside desktop SQLite, with shared backup validation.
- Added light/dark/system themes, interface locales, keyboard references and contrast/focus improvements.
- Fixed extra-grapheme double counting, impossible paste-rate save failures and malformed-profile handling.
- Added a static preview server, 55 JavaScript tests, repeatable jsdom UI smoke coverage and 14 Python tests.
- Strengthened the Windows WebView2 smoke check to require controller readiness, rendered targets and five lesson options.
- Added bounded readiness retries, watchdog/step timeouts and fail-closed handling to WebView2 smoke runs in CI and tagged release builds.
- Updated CI to checkout/setup-python/setup-node/upload-artifact v7 and softprops/action-gh-release v3.
- Verified hosted [CI run 50256436022](https://github.com/khemraj73-coder/Type-Mala/actions/runs/50256436022): Ubuntu and Windows passed, including WebView2, PyInstaller and Inno Setup. Artifact download failed with `EOF`; no binary/hash/signature verification is claimed.
- Updated CI and project documentation. External language, physical hardware, accessibility, clean-install and signing gates remain open.

## 0.1.0 — 2026-12-13
- Initialized repository and maintainer protocol.
- Added initial akshara tokenizer, starter physical-key layouts, simple metrics, typing UI and SQLite persistence bridge.
- Added bilingual README, roadmap, privacy and review documentation.
- This was a partial development preview; see `docs/PROGRESS.md` for the current state.
