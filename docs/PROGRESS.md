# Project progress
Last updated: 2027-01-01 (v0.5.0)

## Platform status (पूर्ण / आंशिक / छैन)
| Platform | Status | Package | Notes |
|---|---|---|---|
| Windows | पूर्ण (CI smoke) | Electron installer + portable; Python/WebView2 installer | Unsigned |
| macOS | पूर्ण (CI smoke) | dmg (x64, arm64) | Unsigned: right-click → Open |
| Linux | पूर्ण (CI smoke under Xvfb) | AppImage + deb (x64) | |
| Web | आंशिक | Offline PWA (zip is a CI artifact only) | Hosted link needs GitHub Pages enabled by owner (Settings → Pages → GitHub Actions) |
| Android | आंशिक | Debug APK (Capacitor) | Builds in CI; not yet tested on a physical phone; hardware keyboard/IME behaviour unverified |
| iOS | आंशिक | Unsigned IPA (Capacitor) | Needs sideloading; not device-tested |

All builds share `web/` and save progress on the device (Python build: SQLite; others: local-store.js).

## Next step (अर्को कदम)
1. electron-updater (latest*.yml) for silent in-place update on Windows/Linux; today's popup opens the direct installer download.
2. Android: in-app APK download + install prompt (REQUEST_INSTALL_PACKAGES) instead of browser download.
3. Pages workflow (manual) + Playwright fit/offline job in CI (local check script used for v0.4.0: 360x740, 412x915, 768x1024, 1366x768, no horizontal overflow).
4. On-screen Nepali tap keyboard for phones; streak + weak-key heatmap.
5. Measure startup time with mobile throttling and report before/after.

## v0.5.0 (2027-01-01)
- Streak + daily goal, weak aksharas, auto-save on completion, next lesson, copy result, shortcuts, remembered selection, manual update check, premium About, proprietary source-available LICENSE.
- Still open: electron-updater, in-app APK install, on-screen Nepali tap keyboard, startup-time measurement, Pages deploy verification.

## v0.4.0 (2026-12-30)
- Update popup on all platforms (Releases API, 6s timeout, never blocks startup, silent offline, Later / Skip version, picks .exe/.dmg/.apk/.AppImage/.ipa for the device).
- Quiet offline note + automatic retry when back online. Python build: `open_url` bridge.
- Edge-to-edge mobile layout, safe-area insets, 100dvh, no horizontal overflow at 4 sizes; lighter shadows on phones.
- Releases carry direct files only (mac zip and web zip removed from release uploads).

## Current status
Type-Mala is an expanded development preview, not yet a stable production release. Code and CI milestones are tracked separately from external review, hardware acceptance, signing and public-release gates.

- [x] Learning core — English and Nepali lesson selector, grapheme-aware feedback, WPM/CPM/accuracy/error metrics, custom passages and SQLite history.
- [ ] Nepali curriculum sign-off — 40 Nepali and 40 English draft lessons exist; all remain unverified until human review.
- [x] Keyboard reference — English US QWERTY and Nepali Unicode Romanized + Traditional QWERTY base/Shift maps, key coverage tests and an on-screen visual keyboard with Shift toggle.
- [ ] Keyboard acceptance — physical Windows IME, AltGr, dead keys, ZWJ/ZWNJ, conjunct formation and real keyboard verification remain.
- [x] Typing games — 60-second Speed Sprint and 30-second Accuracy Challenge; game results save to the active profile.
- [x] Adaptive guidance — recent, language-specific performance analysis recommends a practice level and lets the learner apply it.
- [x] Profiles and dashboard — named local profiles isolate SQLite practice history; dashboard includes total sessions, best/average WPM, average accuracy, language counts and recent sessions. Legacy databases migrate to the default profile.
- [x] Accessibility foundations — font scaling, high contrast, reduced motion, visible focus states and optional sound feedback.
- [ ] Accessibility acceptance — screen reader, keyboard-only, zoom, contrast and usability testing with people who use assistive technology remain.
- [x] Windows packaging — PyInstaller app folder and Inno Setup installer compile in Windows CI.
- [x] WebView2 smoke — CI opened the actual Type-Mala UI in Edge WebView2, evaluated the page title, and closed the window successfully.
- [ ] Physical Windows acceptance — clean Windows 10/11 install, upgrade, uninstall, keyboard input and long-session testing remain.
- [ ] Code signing — Authenticode signing workflow is configured but requires a trusted PFX certificate and password supplied as repository Actions secrets.
- [ ] Stable public release — tag-triggered direct-EXE release workflow is configured; stable release waits on language, hardware, accessibility and signing gates.

## Verification evidence
- GitHub Actions run #205 on the feature branch passed JavaScript syntax checks, JavaScript tests, Python tests, Ruff, the actual Edge WebView2 UI smoke test, PyInstaller packaging, Inno Setup compilation and both artifact uploads.
- The PR was merged to `main` as commit `53ad0b23a801e9d566f6218744554f2d97a11bd6`.
- Latest main CI run #209 (run ID `49036781664`) succeeded on commit `549b651bde2d1ea6e51fa75649797363ae98774d`, including both the Ubuntu test job and the Windows job (tests, Edge WebView2 UI smoke test, PyInstaller packaging, Inno Setup compilation and artifact uploads).
- Local Windows verification on 2026-12-20 (Python 3.12.10, Node v26.13.0): `pip install -e ".[dev]"` succeeded; `python -m pytest` passed 11 tests; `npm test` passed 32 tests; `python -m ruff check .` and `node --check web/src/ui/app.js` passed.
- CI installer artifact from run #205: SHA-256 `6152800e1b0c3c7e254e6a9aa45fa74aeaca12f07a7e7233c8b5284266dab5dc`. It is an unsigned CI preview artifact, not a signed stable release.

## Learning, profiles and accessibility
- Adaptive analysis and sprint scoring are covered by JavaScript regression tests.
- Sprint results are saved with the active profile. Profile history, export, backup and delete operations are scoped to that profile.
- Profile data is stored locally in SQLite. Existing databases are migrated to add the profile column without discarding history.
- Sound feedback is disabled by default. The app provides font scaling, high contrast, reduced motion and visible keyboard focus.
- The on-screen keyboard visualizes English QWERTY and the Nepali Unicode Romanized and Traditional base/Shift maps. The OS input method still performs actual character composition.

## Nepali review references
- Language Technology Kendra keyboard layout overview: https://ltk.org.np/keyboard_layouts.php
- Romanized QWERTY chart: https://ltk.org.np/css/images/Romanized.png
- Traditional QWERTY chart: https://ltk.org.np/css/images/Traditional.png
- The app's maps are reference transcriptions from these published charts. They are not certified until checked against the Windows input method and hardware.
- All 40 Nepali lessons and Nepali UI strings require an independent fluent Nepali editor/teacher review. See `docs/NEPALI_LANGUAGE_REVIEW.md`.

## Direct Windows installer delivery
- `.github/workflows/release-windows.yml` builds and attaches `Type-Mala-Setup.exe` directly to a GitHub Release when a version tag matching `v*` is pushed.
- README direct URL: https://github.com/khemraj73-coder/Type-Mala/releases/latest/download/Type-Mala-Setup.exe
- The first public release tag has not yet been published. CI artifacts are currently available as workflow artifacts, which GitHub packages as ZIP downloads.
- The current CI installer was extracted and verified as a Windows PE GUI executable. It is unsigned.

## Release sign-off tracker
See GitHub issue #10: https://github.com/khemraj73-coder/Type-Mala/issues/10

Before a stable public release:
1. Verify the app on clean Windows 10 and 11 devices, including install, launch, IME input, upgrade and uninstall.
2. Have an independent Nepali editor/teacher approve all lessons and UI copy.
3. Verify base, Shift and AltGr keyboard behavior on physical keyboards.
4. Complete screen-reader and keyboard-only accessibility testing.
5. Configure `WINDOWS_SIGNING_CERTIFICATE_BASE64` and `WINDOWS_SIGNING_CERTIFICATE_PASSWORD` Actions secrets with a trusted Authenticode PFX.
6. Publish a signed installer and verify its signature.
