# Type-Mala delivery report — 2026-12-18

## Delivery status
The current patch completes a functional local development-preview vertical slice. It is **not** a validated stable v1.0 or signed distributable release. External acceptance gates remain explicitly open in `docs/PROGRESS.md` and `docs/RELEASE_GATES.md`.

Repository: https://github.com/khemraj73-coder/Type-Mala

## Implemented in this patch
- Responsive bilingual UI with practice, progress, games and settings views.
- Eight-level lessons, custom text, four practice modes and grapheme-aware feedback.
- Live metrics, exact completion detection, automatic completion save and manual attempt save.
- Speed Sprint and Accuracy Challenge with saved results.
- Adaptive recommendations, named profiles, isolated history and a recent-speed dashboard.
- Desktop SQLite and browser localStorage repositories with a shared asynchronous facade.
- CSV export and validated, atomic JSON backup/restore/delete flows.
- Light/dark/system themes, font scaling, high contrast, reduced motion, sound and keyboard references.
- Dependency-free static preview server and repeatable development UI smoke tests.

## Verification actually run locally
- JavaScript syntax checks passed on Node.js 22.22.3.
- **55/55 JavaScript tests passed.**
- jsdom UI smoke passed for practice, auto-save, custom lessons, modes, profiles, dashboard, games, CSV/backup/restore/delete, themes, languages and static accessibility structure.
- **14/14 Python tests passed** on Python 3.11.2; Python 3.12+ target validation was not performed locally.
- Ruff passed and npm audit reported **0 vulnerabilities**.
- Static preview HTTP smoke returned expected 200/404 responses and accepted a preview Host header.

## Remaining release blockers
- Independent fluent Nepali review of lessons and interface copy.
- Physical Windows 10/11, WebView2, keyboard, IME, AltGr and dead-key acceptance.
- Screen-reader and manual accessibility acceptance.
- Clean-machine install, upgrade, uninstall and long-session testing.
- Trusted Authenticode signing and signed-installer verification.
- Stable tagged release publication.

No physical Windows, real IME, assistive-technology or clean-installer test is claimed for this patch.

## Local commands
- Preview: `npm ci && npm start`
- JavaScript: `npm run check && npm test && npm run test:ui`
- Python: `python -m pytest && python -m ruff check .`
- Windows source run: `install.bat`, then `run.bat`
