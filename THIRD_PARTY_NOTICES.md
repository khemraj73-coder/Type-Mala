# Third-party notices

No third-party fonts, sounds, or JavaScript runtime packages are bundled. Runtime dependencies planned: pywebview (BSD-3-Clause) and platformdirs (MIT). Development dependencies: pytest (MIT), Ruff (MIT), PyInstaller (GPL-2.0-or-later with bootloader exception; distribution implications must be reviewed). Audit the full transitive dependency tree before release. The requested permissive-only policy and PyInstaller licensing need reconciliation before shipping binaries.
## Noto Sans Devanagari (bundled font, since v0.3.0)
- Font: Noto Sans Devanagari variable font (Google Fonts, `ofl/notosansdevanagari`), shipped as `web/fonts/NotoSansDevanagari.ttf`.
- Licence: SIL Open Font License 1.1; full text at `web/fonts/OFL.txt`.
- Served locally so Devanagari renders the same on Linux, Android, iOS and the web without any remote font request.

## Build-time tools (not shipped in the app)
- Electron and electron-builder (MIT) package the desktop apps; Capacitor (MIT) wraps Android/iOS. They are fetched in CI only.
