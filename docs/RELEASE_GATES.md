# Type-Mala release gates

A green CI build is not equivalent to release sign-off. Current hosted evidence is [run 50256436022](https://github.com/khemraj73-coder/Type-Mala/actions/runs/50256436022) for code commit `caa9124d23dfba6556eedd2d450fba06806a3599`.

| Area | Evidence required | Current state |
|---|---|---|
| Windows runtime | Launch and type on clean physical Windows 10 and 11 devices | Hosted `windows-latest` build passed; clean physical-device test pending |
| WebView2 | Launch/readiness smoke plus physical IME input and Devanagari rendering review | Hosted Edge WebView2 title/app-ready/target/lesson smoke passed; physical input/rendering acceptance pending |
| Nepali keyboard | Authoritative spec, all layers mapped and physically tested | Base/Shift reference maps and coverage tests implemented; verification pending |
| Nepali language | Independent fluent reviewer signs off lessons and UI copy | Draft lessons/locales implemented; review pending |
| Games/adaptive | Automated tests plus manual gameplay review | Node and jsdom flows pass locally and in hosted CI; manual acceptance pending |
| Accessibility | Keyboard-only, screen reader, contrast, zoom and audio tests | Foundations, static label/tab checks and contrast revision implemented; real-browser/assistive-technology acceptance pending |
| Profiles/dashboard | Persistent separation, history analytics and migration acceptance | Code and automated tests pass locally and in hosted CI; long-session/manual acceptance pending |
| Browser persistence | Reload, quota, private-mode and supported-browser checks | Repository and jsdom flows pass; real-browser matrix pending |
| Installer build | Repeatable application/installer build, artifact integrity and clean install/upgrade/uninstall | Hosted PyInstaller and Inno Setup steps passed; artifact download failed with `EOF`, so binary/hash inspection and clean-device testing remain pending |
| Code signing | Valid Authenticode certificate, signed installer and verified signature | Pending certificate; current CI artifacts are unsigned |
| Public release | Tagged build, release asset, install/upgrade/uninstall test and all applicable sign-offs | No tag or public release created; pending all applicable gates |

Record test date, OS build, device, reviewer and artifact SHA-256 for each sign-off. Never mark an item complete based solely on code being present or a hosted build turning green.
