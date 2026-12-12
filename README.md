# Type-Mala (टाइप-माला)

Created and maintained by **Khemraj Bhattarai**.

An offline-first Windows typing tutor for English and Nepali (Devanagari). This is an early development preview (v0.1.0), not a complete v1.0 product. All 40 Nepali lessons and 40 English lessons are draft content and remain unverified pending human review. Keyboard mappings are incomplete.

## Quick start
On Windows 10/11 with Python 3.12+ and Node.js 20+: run `install.bat`, then `run.bat`. Run JavaScript tests with `npm test`; Python tests with `python -m pytest`.

## Practice modes
- Continue — allow corrections while practicing.
- Stop on error — only accept text that remains a correct prefix of the lesson.
- Blind typing — mask the reference text.
- No backspace — prevent removing or editing previously typed text.

Practice statistics include WPM, net WPM, CPM, accuracy and errors. A lesson is counted complete only when the exact expected text is entered.

## Custom practice\nUse the custom passage panel to practice your own English or Nepali text. Passages are normalized and limited to 1,000 characters.\n\n## Progress backup
Use **Download backup** to export a versioned JSON file containing practice sessions. Keep the file in a safe place. **Restore backup** appends its sessions to the current local history; it does not replace existing sessions. Only import a backup file you trust. Backup imports are size-limited and validated before being committed.

## Privacy and disclaimer
No accounts, ads, analytics, telemetry or runtime network calls are intended. Practice history is stored locally in SQLite. Results are practice indicators, not official certifications. Provided "as is", without warranty. Windows runtime and installer have not yet been validated.

## Contact
Khemraj Bhattarai — Khemraj73@gmail.com
