# Project progress
Last updated: 2026-12-18

## Current status
Type-Mala is a functional **development preview**, not a stable production release. The local practice, persistence, games, dashboard, settings and backup vertical slices are implemented. Hosted Ubuntu/Windows CI is green, but external language, physical-hardware, accessibility, clean-install and signing gates remain separate and must not be inferred from green tests.

## Implemented code
- [x] Learning core — English and Nepali lesson selector, eight levels, 40 draft lessons per language, custom passages and grapheme-aware feedback.
- [x] Practice modes — Continue, Stop-on-error, Blind typing and No-backspace.
- [x] Metrics — live/final WPM, net WPM, CPM, accuracy, errors, time and exact-match completion; persistence-safe rate caps.
- [x] Saving — automatic completion save, manual unfinished-attempt save and duplicate-save protection.
- [x] Typing games — 60-second Speed Sprint and 30-second Accuracy Challenge; results save to the active profile.
- [x] Adaptive guidance — recent, language-specific recommendations that can be applied to the lesson selector.
- [x] Profiles and dashboard — named local profiles, isolated history, summary metrics, recent-speed chart and recent-session list.
- [x] Data portability — CSV export and validated, atomic, size-limited JSON backup/restore/delete flows.
- [x] Persistence — Windows/pywebview SQLite repository and a browser localStorage repository with temporary-memory fallback.
- [x] Interface — responsive Nepali/English UI, light/dark/system themes and keyboard-reference views.
- [x] Accessibility foundations — font scaling, high contrast, reduced motion, visible focus, labelled controls, tab keyboard navigation and optional sound.
- [x] Preview and CI — dependency-free static preview server, repeatable jsdom UI smoke test, hosted Ubuntu/Windows CI and Windows installer build steps.
- [x] Windows smoke robustness — bounded readiness retries, watchdog/step timeouts and fail-closed handling in both CI and the tag-triggered release workflow.

## External acceptance gates — still open
- [ ] Independent review of every Nepali lesson and all Nepali interface copy.
- [ ] Physical Windows IME, base/Shift/AltGr, dead-key, ZWJ/ZWNJ and conjunct-input verification.
- [ ] Screen-reader, keyboard-only, zoom, contrast and usability acceptance with assistive-technology users.
- [ ] Clean physical Windows 10/11 install, launch, upgrade, uninstall and long-session testing.
- [ ] Trusted Authenticode certificate, signed installer and signature verification.
- [ ] Stable tagged public release.

## Verification evidence — 2026-12-18
### Local Linux environment at code commit `caa9124`
- `npm run check` — passed on Node.js 22.22.3.
- `npm test` — **55/55 tests passed**.
- `npm run test:ui` — jsdom smoke passed for lesson completion/auto-save, custom text, typing modes, profiles, dashboard, both game flows, CSV export, backup/restore/delete, themes, interface languages and static labelling/tab checks.
- `python -m pytest` — **14/14 tests passed** on Python 3.11.2 with `PYTHONPATH=src`. This is not a substitute for the project's Python 3.12+ target validation; hosted CI separately uses Python 3.12.
- `python -m ruff check .` and `git diff --check` — passed.
- `npm audit --audit-level=high` — **0 vulnerabilities** reported.
- Static HTTP smoke — index and `/src/ui/app.js` returned 200; missing and traversal paths returned 404; an arbitrary preview Host header was accepted.

These are Linux/jsdom checks, not real-browser, physical-device or assistive-technology acceptance.

### Hosted CI at code commit `caa9124d23dfba6556eedd2d450fba06806a3599`
- [Run 50256436022](https://github.com/khemraj73-coder/Type-Mala/actions/runs/50256436022) — **success**.
- Ubuntu job `155004047227` — passed in 23 seconds.
- Windows job `155004047490` — passed in 1 minute 55 seconds, including JavaScript/UI/Python/Ruff checks, an actual Edge WebView2 launch/readiness smoke, PyInstaller and Inno Setup.
- The WebView2 smoke verifies the title, controller app-ready marker, rendered target units and five lesson options. It retries readiness for about 30 seconds, has a 90-second watchdog and a three-minute CI step timeout, and fails if the event loop exits before readiness. The same smoke now runs before tagged release builds.
- An earlier run (`50251385409`) stalled in its WebView2 step and was cancelled; its exact root cause was not established. The bounded/fail-closed changes are defensive hardening, not a proven diagnosis.

Hosted Windows evidence does not establish physical Windows 10/11, keyboard/IME, Devanagari rendering, accessibility or clean-install acceptance.

### CI artifact status
Run `50256436022` reported these unexpired artifacts when queried:
- `Type-Mala-Windows-Installer`, ID `17207953444`, 12,872,985 bytes.
- `Type-Mala-Windows-x64`, ID `17208956761`, 14,614,417 bytes.

Artifact download failed with `EOF`. Therefore no binary download, PE inspection, SHA-256 hash or signature verification is claimed. These are unsigned CI outputs, not published stable-release assets.

## Not performed in this environment
- Independent fluent Nepali editorial approval.
- Physical Windows 10/11, physical keyboard/IME/AltGr/dead-key or manual Devanagari rendering testing. A hosted Windows WebView2 smoke did run successfully.
- Real-browser matrix, screen-reader and manual accessibility acceptance.
- Clean-machine installer, upgrade, uninstall, signing or long-session testing.
- Artifact binary/hash/signature inspection because download failed.
- A stable release tag or signed installer publication.

See `docs/RELEASE_GATES.md` for the evidence required before sign-off.
