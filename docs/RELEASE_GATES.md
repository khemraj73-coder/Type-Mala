# Type-Mala release gates

A green CI build is not equivalent to a release sign-off.

| Area | Evidence required | Current state |
|---|---|---|
| Windows runtime | Launch and type on clean Windows 10 and 11 devices | Pending physical-device test |
| WebView2 | Detect runtime, launch window, IME input and Devanagari rendering | Window launch verified by CI smoke test (runs #205 and #209); IME input and Devanagari rendering on hardware pending |
| Nepali keyboard | Authoritative layout spec, all layers mapped and tested | English QWERTY and Nepali Romanized/Traditional base+Shift maps implemented with coverage tests; AltGr, Caps Lock, dead keys and physical IME verification pending |
| Nepali language | Independent fluent reviewer signs off all lesson/UI copy | Pending |
| Games/adaptive | Automated tests plus manual gameplay review | Adaptive analysis, sprint scoring, dashboard and both games implemented with JavaScript tests; manual gameplay review pending |
| Accessibility/sound | Keyboard-only, screen reader, contrast, zoom and audio tests | Preferences, UI controls and sound feedback implemented; manual acceptance testing pending |
| Profiles/dashboard | Persistent multi-profile data separation and history analytics | Named profiles with isolated SQLite history and dashboard implemented and covered by Python tests; multi-profile UI acceptance pending |
| Code signing | Valid Authenticode certificate, signed installer and verified signature | Signing workflow configured; certificate pending |
| Public release | Tagged build, release asset, install/upgrade/uninstall test | Tag-triggered direct-EXE release workflow configured; first release pending |

Never mark an item complete based solely on code being present. Record test date, OS build, device, reviewer and artifact for each sign-off.
