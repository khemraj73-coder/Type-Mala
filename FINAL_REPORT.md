# Type-Mala delivery report — 2026-12-18

## Delivery status
The current patch completes a functional local development-preview vertical slice with green hosted CI. It is **not** a validated stable v1.0 or signed distributable release. External acceptance gates remain explicitly open in `docs/PROGRESS.md` and `docs/RELEASE_GATES.md`.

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
- Hosted Ubuntu/Windows CI, current action runtimes, PyInstaller and Inno Setup builds.
- Bounded, retrying and fail-closed Edge WebView2 smoke checks in CI and before tagged release builds.

## Verification actually run locally
At code commit `caa9124` on Linux:
- JavaScript syntax checks passed on Node.js 22.22.3.
- **55/55 JavaScript tests passed.**
- jsdom UI smoke passed for practice, auto-save, custom lessons, modes, profiles, dashboard, games, CSV/backup/restore/delete, themes, languages and static accessibility structure.
- **14/14 Python tests passed** on Python 3.11.2 with `PYTHONPATH=src`; hosted CI separately validates the Python 3.12 target.
- Ruff and `git diff --check` passed; npm audit reported **0 vulnerabilities**.
- Static preview HTTP smoke returned expected 200/404 responses and accepted an arbitrary preview Host header.

## Hosted CI actually run
[Run 50256436022](https://github.com/khemraj73-coder/Type-Mala/actions/runs/50256436022) for `caa9124d23dfba6556eedd2d450fba06806a3599` **passed completely**:
- Ubuntu job `155004047227`: 23 seconds.
- Windows job `155004047490`: 1 minute 55 seconds, including tests, actual Edge WebView2 launch/readiness, PyInstaller and Inno Setup.

The WebView2 smoke checks title, app-ready state, target units and five lesson options. Readiness retries, a 90-second watchdog, a three-minute step timeout and an early-event-loop-exit guard bound the check and prevent false passes. An earlier stalled run was cancelled; its root cause was not established, so these changes are defensive hardening rather than a confirmed fix for a diagnosed cause.

CI artifact metadata reported an unexpired 12,872,985-byte installer artifact (ID `17207953444`) and 14,614,417-byte application artifact (ID `17208956761`). Download failed with `EOF`; no PE, SHA-256 or signature inspection is claimed. The artifacts are unsigned CI outputs.

## Remaining release blockers
- Independent fluent Nepali review of lessons and interface copy.
- Physical Windows 10/11 keyboard, IME, AltGr, dead-key and manual Devanagari rendering acceptance. Hosted WebView2 smoke is not a substitute.
- Real-browser matrix, screen-reader and manual accessibility acceptance.
- Clean-machine install, upgrade, uninstall and long-session testing.
- Artifact download/integrity inspection, trusted Authenticode signing and signed-installer verification.
- Stable tagged release publication.

No physical Windows, real IME, assistive-technology, clean-installer or signed-artifact test is claimed. A hosted Windows WebView2 smoke did run successfully.

## Local commands
- Preview: `npm ci && npm start`
- JavaScript: `npm run check && npm test && npm run test:ui`
- Python: `python -m pytest && python -m ruff check .`
- Windows source run: `install.bat`, then `run.bat`
