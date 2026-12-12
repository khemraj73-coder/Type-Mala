# Type-Mala (टाइप-माला)

Created and maintained by **Khemraj Bhattarai**.

An offline-first Windows typing tutor for English and Nepali (Devanagari). This is an early development preview (v0.1.0), not a complete v1.0 product. All 40 Nepali lessons and 40 English lessons are draft content and remain unverified pending human review. Keyboard mappings are incomplete.

## Download for Windows

The intended public download is the standalone **Type-Mala-Setup.exe** installer (not a ZIP archive). Once a version tag such as `v0.1.0` is published, download the EXE directly from:

**[Download Type-Mala for Windows (.exe)](https://github.com/khemraj73-coder/Type-Mala/releases/latest/download/Type-Mala-Setup.exe)**

The installer is configured for per-user installation and does not require administrator privileges. The release workflow builds and attaches the EXE directly to GitHub Releases. Until the first tagged release is published, this link will not have an installer to download. The current CI build is not a signed release; Windows may show a SmartScreen warning.

## Quick start from source

On Windows 10/11 with Python 3.12+ and Node.js 20+: run `install.bat`, then `run.bat`. Run JavaScript tests with `npm test`; Python tests with `python -m pytest`.

## Practice modes

- Continue — allow corrections while practicing.
- Stop on error — only accept text that remains a correct prefix of the lesson.
- Blind typing — mask the reference text.
- No backspace — prevent removing or editing previously typed text.

Practice statistics include WPM, net WPM, CPM, accuracy and errors. A lesson is counted complete only when the exact expected text is entered.

## Custom practice

Use the custom passage panel to practice your own English or Nepali text. Passages are normalized and limited to 1,000 characters.

## Progress backup

Use **Download backup** to export a versioned JSON file containing practice sessions. Keep the file in a safe place. **Restore backup** appends its sessions to the current local history; it does not replace existing sessions. Only import a backup file you trust. Backup imports are size-limited and validated before being committed.

## Privacy and disclaimer

No accounts, ads, analytics, telemetry or runtime network calls are intended. Practice history is stored locally in SQLite. Results are practice indicators, not official certifications. Provided "as is", without warranty. Windows runtime and installer have not yet been validated on a clean physical machine.

## Contact

Khemraj Bhattarai — Khemraj73@gmail.com
