# Contributing

Read `docs/PROGRESS.md` and `docs/DECISIONS.md` first. Branding is defined in `meta.json`; do not change it without maintainer approval.

Run the relevant checks before submitting:

```sh
npm ci
npm run check
npm test
npm run test:ui
python -m pytest
python -m ruff check .
```

Add tests for engine, repository, storage and UI-controller changes. Keep runtime browser code dependency-free and make no remote asset or telemetry requests. Keep Nepali content and mappings unverified until fluent review and two-source mapping verification. Include source, licence details, actual test evidence and any unrun platform checks in pull requests.
