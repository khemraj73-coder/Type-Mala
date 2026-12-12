# Project progress
Last updated: 2026-12-13

## Current status
Type-Mala remains a development prototype, not a release-ready Windows application. No phase is signed off until its acceptance criteria pass on supported Windows hardware and required human review is complete.

- [ ] Phase 1 — source foundation; Windows 10/11 runtime, Python 3.12+, WebView2, Devanagari shaping and latency gates remain unverified.
- [ ] Phase 2 — added base and Shift key maps for English US QWERTY and Nepali Unicode Romanized + Traditional QWERTY using Language Technology Kendra charts; keyboard hardware/Windows IME validation and AltGr edge cases remain.
- [ ] Phase 3 — WPM/CPM/accuracy/error metrics, SQLite persistence and basic practice modes implemented; exact completion and input-mode handling improved, but full acceptance testing remains.
- [ ] Phase 4 — 40 English + 40 Nepali draft lessons wired to selector; all 80 remain unverified pending native-language review.
- [ ] Phase 5 — session summary/history, CSV export, JSON backup and validated restore implemented; backup UX and recovery testing remain.
- [ ] Phase 6 — custom passage practice exists; 60-second Typing Sprint UI saves scored results, and recent-session adaptive recommendations can apply a suggested level; gameplay balance and full adaptive lesson scheduling remain.
- [ ] Phase 7 — named local profiles now isolate SQLite practice history with backward-compatible migration; classroom, kiosk and certificates remain.
- [ ] Phase 8 — added font scaling, high contrast, reduced motion, focus visibility and optional sound feedback; screen-reader, keyboard-only and user testing remain.
- [ ] Phase 9 — added Windows CI smoke test that opens/closes a real Edge WebView2 window; pending CI result and clean physical-device installation. Optional Authenticode signing is wired but requires owner-provided PFX secrets/certificate.
- [ ] Phase 10 — input validation and regression tests; security, privacy, dependency, licence and performance audits remain.
- [ ] Phase 11 — release polish and complete community documentation remain.

## Verification evidence
- GitHub Actions run #122 passed both Ubuntu tests and Windows packaging, including 21 JavaScript tests, 8 Python tests, Ruff, PyInstaller folder build and Inno Setup installer compilation.
- GitHub Actions run #123 passed both Ubuntu and Windows jobs on the latest main commit. Windows completed validation, PyInstaller packaging and Inno Setup compilation.
- CI artifacts are build outputs, not official signed releases. The new WebView2 smoke test is pending; physical clean-machine testing, code-signing certificate and independent Nepali review remain outstanding.

## Learning, profile and accessibility expansion\n- Added adaptive performance analysis, sprint score calculation, progress dashboard aggregates and regression tests. Sprint scores are saved under the active profile.\n- Added a timed typing sprint screen, per-profile local preferences, optional audio feedback, contrast/font/motion controls and a keyboard-layout coverage display.\n- SQLite now stores sessions under a profile key; old databases migrate automatically to the `default` profile. Backup/export/history/delete operations are scoped to the active profile.\n- Added Nepali Romanized QWERTY base/Shift map from the published Language Technology Kendra chart. These maps are learning/reference transcriptions and remain unverified against Windows input behavior.\n- Added an actual Edge WebView2 launch/close smoke script to Windows CI.\n- Added release gates and a language-review register. All 40 Nepali lessons remain draft content pending independent reviewer approval.\n\n## Direct Windows installer delivery
- Added `.github/workflows/release-windows.yml`. Pushing a version tag matching `v*` runs Windows validation, builds the app and installer, then attaches `Type-Mala-Setup.exe` as a standalone GitHub Release asset (not nested in a ZIP).
- README now points to the stable direct-EXE URL: https://github.com/khemraj73-coder/Type-Mala/releases/latest/download/Type-Mala-Setup.exe
- The direct link becomes active only after the first tagged release is published. No version tag has been published by this change alone.

## New in this iteration
- Versioned Type-Mala JSON backup format with a 5 MB limit and 10,000-session limit.
- Restore validates app identifier, backup version, session fields, finite metrics and text bounds; import uses a single SQLite transaction so invalid records do not partially restore.
- UI can download a backup JSON and restore a selected JSON file after confirmation.
- The lesson selector now supports eight curriculum levels and switching lessons resets the current attempt correctly. Learners can also type or paste a custom passage (up to 1,000 characters) for either language; custom input is normalized and validated. Extra typed graphemes are visibly rendered as errors. No-backspace mode now rejects edits that remove or alter previously typed text rather than padding the input with spaces.
- Stop-on-error mode now accepts only a valid expected-text prefix, including pasted text.
- A lesson is marked complete only when the typed grapheme sequence exactly matches the expected sequence.
- Added Python tests for backup round-trip, atomic rollback, unsupported versions and non-finite metrics; added JS completion tests.

## Next acceptance gates
1. Publish the first version tag to generate the standalone EXE GitHub Release asset.
2. Validate actual app startup and keyboard input on clean Windows 10/11 machines with WebView2.
3. Have a Nepali language reviewer approve all lesson text and verify physical keyboard mappings.
4. Finish authoritative Traditional/AltGr mapping, complete lesson review and accessibility testing with real users.\n5. Complete Windows CI WebView2 smoke test and clean-device installation verification.\n6. Add a valid Authenticode certificate to repository Actions secrets before promoting the installer from prerelease to signed public release.
