# Type-Mala delivery report — 2026-12-13

## Delivery status
Type-Mala has advanced into a more functional development prototype, but it is **not** a finished, validated or distributable Windows product. No phase is fully signed off.

Repository: https://github.com/khemraj73-coder/Type-Mala

## Implemented
- Bilingual English/Nepali practice UI, 40 draft lessons per language (all unverified), an eight-level lesson selector and validated user-supplied custom passages up to 1,000 characters.
- Unicode grapheme segmentation, live correct/wrong feedback and blind reference mode.
- Continue, stop-on-error and no-backspace input modes; these still require full user acceptance testing.
- Gross/net WPM, CPM, accuracy, error count and exact-match completion metrics.
- SQLite session persistence, history summary, CSV export and delete-history confirmation.
- Versioned JSON backup and restore with bounded input size, session-count limit, field validation and transaction rollback on invalid imports.
- Starter layout data, Python pywebview host, packaging launcher, documentation and CI workflow.

## Verification evidence
- GitHub Actions run #58 on commit 01e4178 passed: dependency installation, 15 JavaScript tests, 4 Python tests and Ruff lint.
- GitHub Actions run #71 passed on commit 40ac8f1 with 17 JavaScript tests, 8 Python tests and Ruff lint. Run #81 passed on commit c417023 with UI node --check, 17 JavaScript tests, 8 Python tests and Ruff lint. The latest curriculum navigation and extra-grapheme feedback changes were committed after run #81; fresh CI remains pending.
- No Windows GUI launch, WebView2 verification, PyInstaller build, installer build, accessibility audit or performance benchmark has been performed.

## Remaining release blockers
- Full Nepali physical layouts, shift/AltGr layers and independently verified layout test vectors.
- Native Nepali editorial review of all 40 Nepali lessons.
- Adaptive practice, spaced repetition, games and custom text.
- Profiles, classroom/kiosk support and certificates.
- Accessibility audit, keyboard-only navigation, screen-reader checks, full localization, themes and sound controls.
- Windows 10/11 clean-machine startup, WebView2 runtime handling, installation smoke test and signed release. CI now builds the Windows application folder and installer successfully, but the packaged application has not yet been launched on a clean machine.
- Dependency, licence, privacy, security and performance audits.
- Successful CI on the latest commit.

## Local commands
- JavaScript tests: `npm test`
- Install Python dependencies: `python -m pip install -e ".[dev]"`
- Python tests: `python -m pytest`
- Lint: `python -m ruff check .`
- Run: `run.bat`
- Build: `build.bat` (preliminary; not yet validated on Windows)

## Human review required
A native Nepali reviewer must review spelling, punctuation, progression and all lesson content. A keyboard specialist/user must verify every physical-key mapping on supported Windows keyboard layouts. The Type-Mala name/trademark, PyPI availability, classroom data responsibilities, content licence and dependency notices also need review before public distribution.
