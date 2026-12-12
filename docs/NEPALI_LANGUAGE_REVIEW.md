# Nepali language and keyboard review register

Status: **Pending independent native-language review**. Project-authored draft text is not certified Nepali copy.

## Review requirements
- Reviewer must be a fluent Nepali editor or language educator.
- Review every lesson for spelling, grammar, honorific agreement, naturalness, age appropriateness and typing progression.
- Confirm NFC normalization and grapheme boundaries for मात्रा, हलन्त, संयुक्ताक्षर, अनुस्वार and चन्द्रबिन्दु.
- Test the exact input method and keyboard hardware on Windows 10 and 11.
- Record reviewer name, review date, source references, decisions and corrected text.
- Do not set `verified: true` until the reviewer signs off.

## Keyboard layout status
The app now includes base and Shift key maps for the published Nepali Unicode Romanized and Traditional QWERTY charts. Both remain marked unverified because the mappings have not been checked against the installed Windows input method on physical hardware. AltGr behavior and edge cases still require independent verification.

## Review checklist
- [x] Select Language Technology Kendra published Romanized and Traditional QWERTY charts as the draft references.
- [ ] Independently verify all base, Shift and AltGr mappings on Windows.
- [ ] Verify vowel signs and conjunct formation in a real Windows text control.
- [ ] Review all 40 Nepali lesson passages.
- [ ] Review all Nepali interface strings.
- [ ] Approve with reviewer identity and date.

## Reference material used for the draft key map
- Language Technology Kendra, Nepali Unicode keyboard layouts: https://ltk.org.np/keyboard_layouts.php
- Romanized QWERTY chart: https://ltk.org.np/css/images/Romanized.png\n- Traditional QWERTY chart: https://ltk.org.np/css/images/Traditional.png
- The source distinguishes Romanized and Traditional layouts and describes Romanized input as semi-phonetic. The current key map is a transcription of the published chart for learning/reference; it is not a replacement for the Windows Nepali input method and remains unverified on physical hardware.
