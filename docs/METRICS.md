# Metrics
Use a monotonic high-resolution clock and ignore repeated keydown events. Standard word = 5 keystrokes.
- Gross WPM = accepted keystrokes / 5 / elapsed minutes.
- Net WPM = max(0, gross WPM − uncorrected errors / elapsed minutes).
- CPM/KPM = accepted characters/keystrokes per minute.
- Keystroke accuracy = correct keystrokes / scored keystrokes × 100.
- Unit accuracy = correctly completed aksharas / completed aksharas × 100.
- Nepali WPM is a conventional keystroke-equivalent rate, not whitespace-delimited word count.
- Consistency = 100 minus coefficient of variation of rolling 5-second WPM, clamped 0–100.
- Corrected vs uncorrected errors: wrong inputs later repaired vs errors remaining at finish.
- Backspace rate = backspaces / scored keydowns × 100.
- Per-key latency = monotonic intervals grouped by physical key; bigram timing = time between successive keys.
- Finger stats use a layout-specific physical-key-to-finger map; rhythm is inter-key interval distribution.
