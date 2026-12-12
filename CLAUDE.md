# Type-Mala — maintainer instructions

Type-Mala (टाइप-माला) is an offline-first Windows typing tutor for Nepali Devanagari and English.

Created and maintained by Khemraj Bhattarai <Khemraj73@gmail.com>.

## Before work
Read `docs/PROGRESS.md`, then `docs/DECISIONS.md` and the relevant phase prompt. Branding is defined in `meta.json`. Never change it without being asked.

## Conventions
- Python 3.12+ host and persistence; browser engine code is dependency-free JavaScript ES modules.
- Tests first. Use conventional commits and preserve a runnable vertical slice.
- Source headers: SPDX MIT and Copyright (c) 2026 Khemraj Bhattarai.
- No runtime network calls, accounts, ads, telemetry, or remote assets.
- Original lesson text only. Nepali text and keyboard mappings remain unverified until human review.
- Never claim a test, Windows build, latency measurement, or runtime behavior was executed unless it was actually run.

## Commands
- `npm test`: Node built-in test suite.
- `python -m pytest`: Python tests.
- `python -m ruff check .`: lint.
- `run.bat`: preview app.
- `build.bat`: PyInstaller build.
- `python tools/verify_content.py`: list/mark content review status.

## Autonomous run protocol
Work phases 1–11 in order. If resuming, read progress and start at the first incomplete phase. At each phase gate, run the full available test suite, fix failures, update PROGRESS.md, CHANGELOG.md and DECISIONS.md, commit, and tag phase-N-done. Keep run.bat usable. Record blockers and evidence; never fake success.

## Content and privacy accuracy
Preview mode may show unverified content with a visible warning. Release mode excludes unverified Nepali lessons and unverified layout maps. Do not mark any Nepali item verified automatically. Layouts require two independent references and recorded test vectors. All data remains local.
