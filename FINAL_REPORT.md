# Type-Mala delivery report — 2026-12-20

## Delivery status
Type-Mala is a working Windows development preview (v0.2.0), but it is **not** a finished, validated or distributable stable product. Code and CI milestones are in place; language review, physical Windows acceptance, accessibility testing and code signing remain open.

Repository: https://github.com/khemraj73-coder/Type-Mala

## Implemented
- Bilingual English/Nepali practice UI, 40 draft lessons per language (all unverified), an eight-level lesson selector and validated user-supplied custom passages up to 1,000 characters.
- Unicode grapheme segmentation, live correct/wrong feedback, blind reference mode and Continue, stop-on-error and no-backspace input modes.
- Gross/net WPM, CPM, accuracy, error count and exact-match completion metrics.
- SQLite session persistence with named local profiles, history dashboard, adaptive level recommendations, CSV export, validated JSON backup/restore and per-profile deletion.
- 60-second Speed Sprint and 30-second Accuracy Challenge games that save results to the active profile.
- English QWERTY and Nepali Unicode Romanized/Traditional QWERTY base and Shift reference maps with an on-screen visual keyboard. All maps remain unverified on physical hardware.
- Accessibility preferences (font scaling, high contrast, reduced motion, optional sound feedback), Python pywebview host, PyInstaller launcher, Inno Setup installer, direct-EXE release workflow and project documentation.

## Verification evidence
- Latest main CI run #209 (GitHub Actions run `49036781664`) succeeded on commit `549b651bde2d1ea6e51fa75649797363ae98774d`: the Ubuntu test job and the Windows job both passed, including tests, the Edge WebView2 UI smoke test, PyInstaller packaging, Inno Setup compilation and artifact uploads.
- Local Windows verification on 2026-12-20 (Python 3.12.10, Node v26.13.0): `pip install -e ".[dev]"` succeeded; 11 Python tests passed; 32 JavaScript tests passed; `python -m ruff check .` and `node --check web/src/ui/app.js` passed.
- Feature-branch CI run #205 produced the unsigned installer artifact with SHA-256 `6152800e1b0c3c7e254e6a9aa45fa74aeaca12f07a7e7233c8b5284266dab5dc`.
- No clean-machine install/upgrade/uninstall test, physical IME/Devanagari acceptance test, accessibility audit or performance benchmark has been completed.

## Remaining release blockers
- Independent Nepali editorial review of all 40 Nepali lessons and the Nepali UI copy.
- Physical keyboard/IME verification (base, Shift, AltGr, Caps Lock, dead keys, ZWJ/ZWNJ, conjunct formation) on Windows 10/11.
- Clean Windows 10/11 install, upgrade, uninstall, launch and long-session acceptance testing.
- Screen-reader, keyboard-only, zoom, contrast and audio accessibility testing.
- Trusted Authenticode certificate and signed-installer verification.
- Dependency, licence, privacy, security and performance audits.
- Manual gameplay and multi-profile UI acceptance review.

## Local commands
- JavaScript tests: `npm test`
- Install Python dependencies: `python -m pip install -e ".[dev]"`
- Python tests: `python -m pytest`
- Lint: `python -m ruff check .`
- Run: `run.bat`
- Build: `build.bat` (Windows; the same PyInstaller command is validated in CI)

## Human review required
A native Nepali reviewer must review spelling, punctuation, progression and all lesson content. A keyboard specialist/user must verify every physical-key mapping on supported Windows keyboard layouts. The Type-Mala name/trademark, PyPI availability, classroom data responsibilities, content licence and dependency notices also need review before public distribution.
