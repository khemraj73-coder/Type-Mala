# Project progress
Last updated: 2026-12-13

## Current status
Type-Mala remains a development prototype, not a release-ready Windows application. No phase is signed off until its acceptance criteria pass on supported Windows hardware and required human review is complete.

- [ ] Phase 1 — source foundation; Windows 10/11 runtime, Python 3.12+, WebView2, Devanagari shaping and latency gates remain unverified.
- [ ] Phase 2 — English QWERTY starter and incomplete Nepali Romanized map only; full physical layouts and independent verification remain.
- [ ] Phase 3 — WPM/CPM/accuracy/error metrics, SQLite persistence and basic practice modes implemented; exact completion and input-mode handling improved, but full acceptance testing remains.
- [ ] Phase 4 — 40 English + 40 Nepali draft lessons wired to selector; all 80 remain unverified pending native-language review.
- [ ] Phase 5 — session summary/history, CSV export, JSON backup and validated restore implemented; backup UX and recovery testing remain.
- [ ] Phase 6 — games, adaptive practice and custom text not implemented.
- [ ] Phase 7 — multi-profile, classroom, kiosk and certificates not implemented.
- [ ] Phase 8 — responsive dark UI; themes, complete localization, accessibility and sound controls remain.
- [ ] Phase 9 — Windows PyInstaller folder build and Inno Setup installer compile successfully in CI; runtime startup, WebView2 bootstrap, clean-machine installation and signed release are not yet validated.
- [ ] Phase 10 — input validation and regression tests; security, privacy, dependency, licence and performance audits remain.
- [ ] Phase 11 — release polish and complete community documentation remain.

## Verification evidence
- GitHub Actions run #58 on commit 01e4178 passed: dependency installation, 15 JavaScript tests, 4 Python tests and Ruff lint.
- GitHub Actions run #71 passed on commit 40ac8f1: 17 JavaScript tests, 8 Python tests and Ruff lint passed. Run #81 passed on commit c417023: UI node --check, all 17 JavaScript tests, all 8 Python tests and Ruff lint passed. The newest lesson-level navigation and extra-grapheme feedback commits were made after run #81; fresh CI is pending.
- No Windows GUI launch, PyInstaller build, installer build, screen-reader check or latency measurement has been completed.

## New in this iteration
- Versioned Type-Mala JSON backup format with a 5 MB limit and 10,000-session limit.
- Restore validates app identifier, backup version, session fields, finite metrics and text bounds; import uses a single SQLite transaction so invalid records do not partially restore.
- UI can download a backup JSON and restore a selected JSON file after confirmation.
- The lesson selector now supports eight curriculum levels and switching lessons resets the current attempt correctly. Learners can also type or paste a custom passage (up to 1,000 characters) for either language; custom input is normalized and validated. Extra typed graphemes are visibly rendered as errors. No-backspace mode now rejects edits that remove or alter previously typed text rather than padding the input with spaces.
- Stop-on-error mode now accepts only a valid expected-text prefix, including pasted text.
- A lesson is marked complete only when the typed grapheme sequence exactly matches the expected sequence.
- Added Python tests for backup round-trip, atomic rollback, unsupported versions and non-finite metrics; added JS completion tests.

## Next acceptance gates
1. Obtain a successful CI run on the latest commit.
2. Validate actual app startup and keyboard input on clean Windows 10/11 machines with WebView2.
3. Have a Nepali language reviewer approve all lesson text and verify physical keyboard mappings.
4. Complete adaptive practice, games, accessibility, profiles and packaging before release.
