# Type-Mala release gates

A green CI build is not equivalent to release sign-off.

| Area | Evidence required | Current state for this patch |
|---|---|---|
| Windows runtime | Launch and type on clean Windows 10 and 11 devices | Pending physical-device test |
| WebView2 | Detect runtime, launch window, IME input and Devanagari rendering | Not run for this patch; earlier historical CI is not current evidence |
| Nepali keyboard | Authoritative spec, all layers mapped and physically tested | Base/Shift reference maps and coverage tests implemented; verification pending |
| Nepali language | Independent fluent reviewer signs off lessons and UI copy | Draft lessons/locales implemented; review pending |
| Games/adaptive | Automated tests plus manual gameplay review | Node and jsdom flows pass locally; manual acceptance pending |
| Accessibility | Keyboard-only, screen reader, contrast, zoom and audio tests | Foundations, static label/tab checks and contrast revision implemented; assistive-technology acceptance pending |
| Profiles/dashboard | Persistent separation, history analytics and migration acceptance | Code and automated tests pass; long-session/manual acceptance pending |
| Browser persistence | Reload, quota, private-mode and supported-browser checks | Repository and jsdom flows pass; real-browser matrix pending |
| Code signing | Valid Authenticode certificate, signed installer and verified signature | Pending certificate |
| Public release | Tagged build, release asset, install/upgrade/uninstall test | Pending all applicable gates |

Record test date, OS build, device, reviewer and artifact for each sign-off. Never mark an item complete based solely on code being present.
