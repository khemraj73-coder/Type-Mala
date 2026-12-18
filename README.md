# Type-Mala (टाइप-माला)

Created and maintained by **Khemraj Bhattarai**.

Type-Mala is an offline-first typing tutor for English and Nepali (Devanagari). The current **v0.1.0 development preview** has a complete local practice vertical slice, but it is not a stable v1.0 product. All 40 Nepali and 40 English lessons remain draft content pending independent language review. Keyboard maps are learning references, not certified physical Windows/IME mappings.

## Current preview features

- Responsive Nepali/English interface with light, dark and system themes.
- 40 lessons per language across eight levels, plus custom passages up to 1,000 characters.
- Continue, Stop-on-error, Blind typing and No-backspace modes with grapheme-aware feedback.
- Live WPM, net WPM, CPM, accuracy, errors, elapsed time and completion metrics.
- Automatic saving for completed lessons and manual saving for unfinished attempts.
- 60-second Speed Sprint and 30-second Accuracy Challenge games.
- Language-specific adaptive practice-level recommendations.
- Named local profiles with isolated history, a recent-speed chart and session dashboard.
- CSV export and validated, size-limited JSON backup/restore.
- Font scaling, high contrast, reduced motion, visible keyboard focus and optional sound feedback.
- English QWERTY and Nepali Romanized/Traditional reference maps with base and Shift layers.

## Local storage

The Windows/pywebview application stores practice history in **SQLite**. The browser preview uses **localStorage** on the same device, with a temporary in-memory fallback if browser storage is unavailable. There is no account, cloud sync, analytics or telemetry. Clearing browser site data can delete browser-preview history, so download a backup regularly.

Backup restores add sessions to the profiles recorded in the file; they do not replace existing sessions. Only import a backup you trust.

## Run the browser preview

Node.js 20+ is required:

```sh
npm ci
npm start
```

The dependency-free preview server binds to `0.0.0.0` and prints its local port. It serves static files only; the application itself makes no runtime network calls.

## Run on Windows from source

On Windows 10/11 with Python 3.12+ and Node.js 20+, run `install.bat`, then `run.bat`. The desktop host uses pywebview and SQLite.

## Verification commands

```sh
npm run check       # JavaScript syntax
npm test            # Node engine/repository/locale tests
npm run test:ui     # jsdom end-to-end UI smoke flows
python -m pytest    # SQLite persistence tests
python -m ruff check .
npm audit
```

The jsdom dependency is used only for development tests; it is not packaged into the Windows application. Hosted [CI run 50256436022](https://github.com/khemraj73-coder/Type-Mala/actions/runs/50256436022) passed on Ubuntu and Windows, including an Edge WebView2 launch/readiness smoke, PyInstaller and Inno Setup. This is not physical-device, IME, accessibility or clean-install acceptance; see [current evidence](docs/PROGRESS.md).

## Windows installer

The intended public download is the standalone **Type-Mala-Setup.exe** installer. Tag-triggered release automation is prepared to build it, run the bounded WebView2 smoke and attach it to GitHub Releases. **No tag or public installer release has been published yet**, so there is currently no valid `releases/latest` download link.

Current CI uploads unsigned workflow artifacts; their binary download/integrity and clean-device installation have not been verified. Installer builds are unsigned unless a trusted Authenticode certificate is configured in Actions secrets; unsigned builds may show a SmartScreen warning. Check the Releases page only after a release explicitly announces a tested asset.

## Release status and privacy

A stable public release still requires independent Nepali editorial review, physical Windows 10/11 and IME/AltGr verification, assistive-technology acceptance, clean install/upgrade/uninstall testing, and trusted code signing. See [progress](docs/PROGRESS.md) and [release gates](docs/RELEASE_GATES.md); code presence alone is not sign-off.

No accounts, ads, analytics, telemetry or remote assets are intended. Practice results are local practice indicators, not official certifications. Provided "as is", without warranty.

## Contact

Khemraj Bhattarai — Khemraj73@gmail.com
