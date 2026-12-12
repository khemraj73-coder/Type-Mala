# Type-Mala delivery report — 2026-12-13

## Delivery status
The repository has moved beyond the initial skeleton, but it is still a development prototype. It is **not** a finished, validated or distributable Windows product. No phase is fully signed off.

Repository: https://github.com/khemraj73-coder/Type-Mala

## Implemented in the repository
- Bilingual English/Nepali practice screen with lesson selection.
- Draft curriculum containing 40 English and 40 Nepali short lessons. Every lesson is explicitly marked unverified.
- Unicode grapheme tokenizer based on Intl.Segmenter, with a fallback for runtimes without it.
- Basic correct/wrong/pending unit feedback and practice modes (the semantics of all modes still need full acceptance testing).
- Gross/net WPM, CPM, accuracy, errors and completion metrics.
- SQLite session storage with basic input validation, history listing and deletion.
- Basic history summary panel, CSV export and confirmed delete-history action.
- Starter keyboard mapping data, Python pywebview host, bilingual README, privacy/legal and contributor documentation.
- Node and Python regression tests plus a GitHub Actions workflow.

## Verification actually performed
- The complete JavaScript test suite was run locally against copies of the repository's tokenizer, metrics, progress and full 80-lesson curriculum modules: 15 tests passed.
- The Python SQLite storage suite was run locally against a copy of the repository storage module: 4 tests passed. Python source compilation also passed.
- GitHub Actions run #28 failed with 10 passed and 2 failed; run #40 failed with 14 passed and 1 failed due to a curriculum-level assertion mismatch. The failing assertions have since been corrected. Run #47 on the corrected latest main commit is queued/in progress, so its final result is pending.
- No claim is made that the complete repository test suite has passed.
- No Windows GUI launch, WebView2 verification, PyInstaller build, installer build, or performance benchmark has been performed.

## Remaining release blockers
- Full Nepali physical layouts, shift/AltGr layers, keyboard diagrams and independently verified layout test vectors.
- Native Nepali editorial review of all 40 lessons; content remains unverified and must not be presented as reviewed.
- Full curriculum progression, adaptive practice, spaced repetition and robust semantics for each practice mode.
- Games, custom text, profiles, classroom/kiosk functions and certificates.
- Backup/restore, fuller dashboard and import/export safeguards.
- Accessibility audit, keyboard-only navigation, screen-reader checks, complete localization, themes and sound options.
- Windows 10/11 clean-machine startup, WebView2 runtime handling, portable build, installer and signed release artifact.
- Dependency, licence, privacy, security and performance audits.
- CI must pass on the latest commit before a phase can be accepted.

## Local commands
- JavaScript tests: `npm test`
- Install Python dependencies: `python -m pip install -e ".[dev]"`
- Python tests: `python -m pytest`
- Lint: `python -m ruff check .`
- Run: `run.bat`
- Build: `build.bat` (preliminary; not yet validated on Windows)

## Human review required
A native Nepali reviewer must review spelling, punctuation, progression and all lesson content. A keyboard specialist/user must verify every physical-key mapping on supported Windows keyboard layouts. The Type-Mala name/trademark, PyPI availability, classroom data responsibilities, content licence and dependency notices also need review before public distribution.
