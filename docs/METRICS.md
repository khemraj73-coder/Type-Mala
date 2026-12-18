# Metrics

The practice controller uses a monotonic high-resolution clock. Text is NFC-normalized and segmented into grapheme/akshara units; a standard word is five units.

- Gross WPM = typed units / 5 / elapsed minutes.
- Net WPM = max(0, gross WPM − current uncorrected errors / elapsed minutes), following the existing project definition.
- CPM = typed units / elapsed minutes.
- Accuracy = positionally correct typed units / typed units × 100; empty input is shown as 100%.
- Errors = current positional substitutions plus extra typed units, each counted once. Correcting text can reduce this current-error count; this is not a lifetime keystroke-error counter.
- Completion = correct units / expected units. A lesson is complete only when typed and expected units match exactly, with no missing or extra units.
- Game WPM uses correct units and actual elapsed seconds, with a one-second minimum to avoid division spikes.

To prevent pasted text or a suspended clock from creating impossible persistent history, displayed/saved rates are sanity-capped at **1,000 WPM** and **5,000 CPM**. External repositories still reject out-of-range or non-finite values rather than silently repairing them.

Consistency, corrected-versus-uncorrected lifetime errors, backspace rate, per-key latency, bigram timing, finger statistics and rhythm analysis are design ideas, not implemented metrics in this preview.
