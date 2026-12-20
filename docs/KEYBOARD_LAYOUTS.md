# Keyboard layouts

Implemented in `web/src/engine/layout.js`: English US QWERTY, Nepali Unicode Romanized QWERTY and Nepali Unicode Traditional QWERTY, each with base and Shift layers, an on-screen visual keyboard and key-coverage tests. This is not a complete ANSI implementation and does not cover AltGr, Caps Lock, dead keys or legacy Preeti-compatible mappings. Do not bundle a legacy commercial font.

All three maps remain `verified: false`: the Nepali maps are reference transcriptions of the published Language Technology Kendra charts and have not been checked against the installed Windows input method on physical hardware.

For release, every mapping needs two independent references, access dates, reviewer, test vectors for Shift/AltGr/Caps Lock and Unicode outputs, plus tests for pre-base i-matra, reph, virama conjuncts, nukta, anusvara/chandrabindu/visarga, ZWJ/ZWNJ and dead keys. Anything without evidence stays verified=false.
