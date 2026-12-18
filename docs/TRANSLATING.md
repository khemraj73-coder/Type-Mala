# Translating

Interface strings live in `web/src/content/locales.js` under matching `en` and `ne` keys. English is the fallback for a missing key. Dynamic messages use `translate(language, key, variables)` and `{name}` placeholders.

Keep both locale key sets identical. `tests/js/locales.test.js` checks key parity, static HTML/app key coverage, interpolation, unique element IDs and the absence of remote assets. After changing copy, run `npm test` and `npm run test:ui`.

All Nepali interface copy remains draft until a fluent reviewer approves it. Do not mark translations or lessons verified merely because automated key checks pass.
