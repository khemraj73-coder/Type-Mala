# Type-Mala release gates

A green CI build is not equivalent to a release sign-off.

| Area | Evidence required | Current state |
|---|---|---|
| Windows runtime | Launch and type on clean Windows 10 and 11 devices | Pending physical-device test |
| WebView2 | Detect runtime, launch window, IME input and Devanagari rendering | CI packaging only; runtime not verified |
| Nepali keyboard | Authoritative layout spec, all layers mapped and tested | Roman-input starter only |
| Nepali language | Independent fluent reviewer signs off all lesson/UI copy | Pending |
| Games/adaptive | Automated tests plus manual gameplay review | Core adaptive/sprint logic added; UI integration pending |
| Accessibility/sound | Keyboard-only, screen reader, contrast, zoom and audio tests | Preferences/audio helper added; UI integration pending |
| Profiles/dashboard | Persistent multi-profile data separation and history analytics | Pending |
| Code signing | Valid Authenticode certificate, signed installer and verified signature | Pending certificate |
| Public release | Tagged build, release asset, install/upgrade/uninstall test | Workflow configured; first release pending |

Never mark an item complete based solely on code being present. Record test date, OS build, device, reviewer and artifact for each sign-off.