# Type-Mala (टाइप-माला)

Created and maintained by **Khemraj Bhattarai**.

An offline-first Windows typing tutor for English and Nepali (Devanagari). This is an early development preview (v0.2.0), not a complete v1.0 product. All 40 Nepali lessons and 40 English lessons remain draft content pending independent language review. Keyboard maps are provided as learning references but are not yet certified against physical Windows keyboard input.

## Download — every platform · सबै प्लेटफर्म

All files are on the [latest release](https://github.com/khemraj73-coder/Type-Mala/releases/latest) — made by **KRB · Khemraj Bhattarai**.

| Platform | File |
|---|---|
| Windows | `Type-Mala-Desktop-Setup-<version>-x64.exe` (or portable `.exe`), or the classic `Type-Mala-Setup.exe` |
| macOS | `Type-Mala-<version>-mac-arm64.dmg` (Apple Silicon) / `-mac-x64.dmg` (Intel) — unsigned: right-click → Open |
| Linux | `Type-Mala-<version>-linux-x86_64.AppImage` or `.deb` |
| Android | `Type-Mala-<version>-android.apk` |
| iOS | `Type-Mala-<version>-ios-unsigned.ipa` (sideload) |
| Web (offline PWA) | `Type-Mala-<version>-web.zip` — unzip and serve the folder over HTTP(S) |

## Download for Windows (classic Python build)

The intended public download is the standalone **Type-Mala-Setup.exe** installer (not a ZIP archive). Once a version tag such as `v0.2.0` is published, download the EXE directly from:

**[Download Type-Mala for Windows (.exe)](https://github.com/khemraj73-coder/Type-Mala/releases/latest/download/Type-Mala-Setup.exe)**

The installer is configured for per-user installation and does not require administrator privileges. The release workflow builds and attaches the EXE directly to GitHub Releases. Until the first tagged release is published, this link will not have an installer to download. CI builds are unsigned unless a trusted Authenticode certificate is configured in repository Actions secrets; unsigned preview builds may show a SmartScreen warning.

## Current preview features

- English QWERTY and Nepali Unicode Romanized/Traditional QWERTY reference maps, including base and Shift layers and an on-screen visual keyboard.
- Continue, Stop-on-error, Blind typing and No-backspace practice modes.
- 60-second Speed Sprint and 30-second Accuracy Challenge games.
- Adaptive, language-specific practice-level recommendations based on recent results.
- WPM, net WPM, CPM, accuracy, errors, session history and progress dashboard.
- Local named profiles with isolated SQLite practice history.
- Font scaling, high contrast, reduced motion, visible keyboard focus and optional sound feedback.
- Custom practice passages up to 1,000 characters, CSV export and validated JSON backup/restore.

The Nepali maps are reference transcriptions based on published Language Technology Kendra charts. The app does not replace the Windows Nepali input method; actual composition is handled by the selected OS keyboard. Physical keyboard/IME and AltGr verification remains open.

## Windows verification

GitHub Actions has successfully launched the actual Type-Mala UI in Edge WebView2 on a hosted Windows runner, run the test suites, built the PyInstaller application and compiled the Inno Setup installer. A clean physical Windows 10/11 installation, upgrade/uninstall and long-session acceptance test is still required.

## Quick start from source

On Windows 10/11 with Python 3.12+ and Node.js 20+: run `install.bat`, then `run.bat`. Run JavaScript tests with `npm test`; Python tests with `python -m pytest`.

## Progress backup

Use **Download backup** to export a versioned JSON file containing the active profile's practice sessions. Keep the file in a safe place. **Restore backup** restores sessions into the profile names recorded in that backup; it does not replace existing sessions. Only import a backup file you trust. Backup imports are size-limited and validated before being committed.

## Privacy and disclaimer

No accounts, ads, analytics, telemetry or runtime network calls are intended. Practice history is stored locally in SQLite. Results are practice indicators, not official certifications. Provided "as is", without warranty.

## Release sign-off

See [release gates](docs/RELEASE_GATES.md), [Nepali language review](docs/NEPALI_LANGUAGE_REVIEW.md), [code-signing setup](docs/CODE_SIGNING.md) and [GitHub issue #10](https://github.com/khemraj73-coder/Type-Mala/issues/10). A stable public release is pending independent Nepali review, physical Windows/IME and accessibility acceptance, and a trusted Authenticode certificate.

## Contact

Khemraj Bhattarai — Khemraj73@gmail.com
