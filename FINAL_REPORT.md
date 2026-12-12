# Type-Mala delivery report — 2026-12-13

## Summary
A repository foundation and partial working-slice source have been committed. This is NOT the requested completed product and must not be treated as a release.

## What is present
- Repository maintainer instructions and initial branding metadata.
- Initial JavaScript akshara tokenizer, starter physical-key maps, simple metrics function.
- Minimal browser typing interface with preview/unverified badge.
- Python pywebview host and SQLite session-storage bridge.
- Starter English/Nepali content and layout JSON.
- Initial Node and Python tests; basic GitHub Actions workflow.
- Bilingual README and foundational privacy, legal, roadmap and review documentation.

## Phases
Phase 1 is partial and its gate is NOT passed. Phases 2–11 are not complete. There are no phase completion tags. The GitHub connector can commit source files but cannot execute a Windows GUI, Python environment, Node tests, PyInstaller, Inno Setup, or measure keydown-to-paint latency. No test is represented as passed.

## Tests
Not run in this environment. Run locally:
- `npm test`
- `python -m pip install -e ".[dev]"`
- `python -m pytest`
- `python -m ruff check .`

## Stack and feasibility evidence
Target architecture: Python 3.12+ / pywebview / vanilla JS ES modules / SQLite. No Python 3.15 dependency installation or Windows 10 WebView2 test was performed. Devanagari shaping, physical-key independence from OS language, and <16 ms latency remain unmeasured. The current JS tokenizer is an initial approximation, not an exhaustive Unicode grapheme/akshara implementation.

## Partial / not done
- Complete Phase 1 spike and verified runnable Windows application.
- Nepali Traditional, complete Romanized, Preeti-compatible Unicode, Dvorak, Colemak, Shift/AltGr layers and full key handling.
- Complete 40+40 curriculum; only a single starter lesson per language is planned/present.
- Full metrics, adaptive spaced repetition, all practice modes and games.
- Dashboard, profiles, classroom/kiosk, PDF/CSV reports, certificates.
- Themes, locale completeness, sounds, fonts, accessibility and onboarding.
- Installer/runtime detection, portable build, release workflow and actual Windows packaging.
- Comprehensive CI licence/content validation, import/export/backup/restore and visible delete-all-data control.
- No screenshots or smoke test were generated.

## Known issues
- The tokenizer does not cover every Devanagari orthographic/Unicode edge case.
- Current UI is a very small prototype and its preview warning is global, not a complete per-item content browser.
- The physical layout map covers only basic alphabet keys and Space.
- The no-backspace/stop/blind modes are rudimentary and need redesign and tests.
- PyInstaller's GPL-2.0-or-later licence with bootloader exception needs review against the requested dependency policy.
- Build and installer scripts are preliminary and not validated.

## Human review checklist
- [ ] Native Nepali speaker reviews every lesson.
- [ ] Verify each layout against two independent sources and record test vectors.
- [ ] Confirm Type-Mala name/trademark suitability and PyPI availability.
- [ ] Confirm CC0 1.0 content licence.
- [ ] Review school/classroom student-data responsibilities.
- [ ] Review dependency and installer licences.
- [ ] Arrange code signing if distributing binaries.

## Commands
- Install: `install.bat`
- Run: `run.bat`
- JS tests: `npm test`
- Python tests: `python -m pytest`
- Lint: `python -m ruff check .`
- Build: `build.bat` (requires successful local dependency installation and Windows validation)

## Content channels
Preview is the intended development default. Nepali starter content and the Romanized layout are unverified. Release filtering and the requested `tools/verify_content` review utility are not implemented yet. Do not distribute a release build until those safeguards exist and all content has been reviewed.
