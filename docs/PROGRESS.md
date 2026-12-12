# Project progress
Last updated: 2026-12-13

## Current status
This repository contains a development prototype, not a release-ready Windows application. Phase gates remain open until their acceptance criteria are met on supported Windows hardware.

- [ ] Phase 1 — partial source foundation; Windows 10/11 runtime, Python 3.15, WebView2, shaping and latency gates remain unverified.
- [ ] Phase 2 — English QWERTY starter and incomplete Nepali Romanized map only; full physical layouts and independent verification remain.
- [ ] Phase 3 — partial: basic WPM/CPM/accuracy/error calculations, SQLite session persistence, history list and CSV export implemented; full mode semantics and edge-case validation remain.
- [ ] Phase 4 — 40 English + 40 Nepali draft lessons are wired to the selector; all 80 remain unverified pending native-language review and curriculum progression validation.
- [ ] Phase 5 — basic session summary/history/CSV export implemented; backup/restore, richer dashboard and data lifecycle UX remain.
- [ ] Phase 6 — games and adaptive/custom practice not implemented.
- [ ] Phase 7 — multi-profile, classroom, kiosk and certificates not implemented.
- [ ] Phase 8 — basic responsive dark UI; full themes, locale coverage, accessibility and sound controls remain.
- [ ] Phase 9 — preliminary scripts only; portable build, installer, WebView2 bootstrap and signed Windows artifacts not validated.
- [ ] Phase 10 — input validation and regression tests added; security, privacy, dependency, licence and performance audits remain.
- [ ] Phase 11 — community/release polish and complete documentation remain.

## Verification evidence
- Local full JavaScript test suite: 15 tests passed locally using copies of the repository's tokenizer, metrics, progress and 80-lesson curriculum modules.
- Local Python SQLite storage suite: 4 tests passed using a copy of the repository storage module; Python source compile check also passed.
- GitHub Actions run #28 failed on an earlier commit: 10 passed, 2 failed in the JS suite. The two assertions were corrected to match Unicode grapheme behavior; GitHub did not report a new workflow run for the later commits at the time of this update.
- No Windows GUI launch, PyInstaller build, installer build, screen-reader check, or latency measurement has been completed.

## Recent implementation
- Unicode grapheme-aware tokenizer using Intl.Segmenter with a fallback.
- WPM, net WPM, CPM, accuracy, error count and completion metrics.
- Validated SQLite session writes, session listing, CSV export bridge and delete-all method.
- Basic practice history panel, export and delete-history confirmation.
- 40 English and 40 Nepali draft lessons (all marked unverified).
- Added JS regression coverage for tokenizer, metrics, progress and curriculum; Python storage tests cover persistence and invalid input.

## Next acceptance gates
1. Re-run the complete repository test suite on the latest commit and resolve every failure.
2. Validate actual app startup and keyboard input on clean Windows 10/11 machines with WebView2.
3. Have a Nepali language reviewer approve all Nepali lesson text and verify physical keyboard mappings.
4. Complete backup/restore, remaining practice modes, accessibility and packaging before any release claim.
