# Project progress
Last updated: 2026-12-18

## Current status
Type-Mala is a functional **development preview**, not a stable production release. The local practice, persistence, games, dashboard, settings and backup vertical slices are implemented. External language, hardware, accessibility and signing gates remain separate and must not be inferred from green tests.

## Implemented code
- [x] Learning core — English and Nepali lesson selector, eight levels, 40 draft lessons per language, custom passages and grapheme-aware feedback.
- [x] Practice modes — Continue, Stop-on-error, Blind typing and No-backspace.
- [x] Metrics — live/ final WPM, net WPM, CPM, accuracy, errors, time and exact-match completion; persistence-safe rate caps.
- [x] Saving — automatic completion save, manual unfinished-attempt save and duplicate-save protection.
- [x] Typing games — 60-second Speed Sprint and 30-second Accuracy Challenge; results save to the active profile.
- [x] Adaptive guidance — recent, language-specific recommendations that can be applied to the lesson selector.
- [x] Profiles and dashboard — named local profiles, isolated history, summary metrics, recent-speed chart and recent-session list.
- [x] Data portability — CSV export and validated, atomic, size-limited JSON backup/restore/delete flows.
- [x] Persistence — Windows/pywebview SQLite repository and a browser localStorage repository with temporary-memory fallback.
- [x] Interface — responsive Nepali/English UI, light/dark/system themes and keyboard-reference views.
- [x] Accessibility foundations — font scaling, high contrast, reduced motion, visible focus, labelled controls, tab keyboard navigation and optional sound.
- [x] Preview and CI — dependency-free static preview server, repeatable jsdom UI smoke test and Node/Python CI steps.

## External acceptance gates — still open
- [ ] Independent review of every Nepali lesson and all Nepali interface copy.
- [ ] Physical Windows IME, base/Shift/AltGr, dead-key, ZWJ/ZWNJ and conjunct-input verification.
- [ ] Screen-reader, keyboard-only, zoom, contrast and usability acceptance with assistive-technology users.
- [ ] Clean physical Windows 10/11 install, launch, upgrade, uninstall and long-session testing.
- [ ] Trusted Authenticode certificate, signed installer and signature verification.
- [ ] Stable tagged public release.

## Verification evidence for this patch — 2026-12-18
Local Linux environment:
- `npm run check` — passed on Node.js 22.22.3.
- `npm test` — **55/55 tests passed**.
- `npm run test:ui` — jsdom smoke passed for lesson completion/auto-save, custom text, typing modes, profiles, dashboard, both game flows, CSV export, backup/restore/delete, themes, interface languages and static labelling/tab checks.
- `python -m pytest` — **14/14 tests passed** on Python 3.11.2 with `PYTHONPATH=src`. This is not a substitute for the project's Python 3.12+ target validation.
- `python -m ruff check .` — passed.
- `npm audit --audit-level=high` — 0 vulnerabilities reported.
- Static HTTP smoke — index and JS module returned 200, missing/traversal paths returned 404, and an arbitrary preview Host header was accepted.

These are automated local checks, not a real graphical-browser, physical-device or WebView2 acceptance run for this patch. Earlier CI records in project history do not validate the current changes.

## Not performed in this environment
- Independent fluent Nepali editorial approval.
- Real Windows 10/11, Edge WebView2, physical keyboard or IME testing.
- Screen-reader and manual accessibility acceptance.
- Clean-machine installer, upgrade, uninstall, signing or long-session testing.
- A stable release tag or signed installer publication.

See `docs/RELEASE_GATES.md` for the evidence required before sign-off.
