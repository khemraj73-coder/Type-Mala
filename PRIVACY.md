# Privacy

Type-Mala is designed for local use: no account, analytics, telemetry, ads, remote assets or external runtime API requests. The development preview server serves local static files only; it has no backend data collection.

On Windows/pywebview, typing sessions are stored in SQLite under the user's local application-data directory. In a browser preview, sessions and preferences use that origin's localStorage, with temporary memory if storage is unavailable. Desktop profile/preference state also uses local web storage. Nothing is cloud-synced.

Export and backup files are created only after explicit user action. Restore requires explicit file selection and confirmation. Clear-history and delete-profile controls are visible in the UI and require confirmation; deletion is irreversible, so back up first. Clearing browser site data can also remove browser-preview history.
