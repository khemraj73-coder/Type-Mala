# SPDX-License-Identifier: LicenseRef-KRB-Source-Available
# Copyright (c) 2026 Khemraj Bhattarai
from .storage import Storage


class Api:
    def __init__(self):
        self.storage = Storage()

    def save_session(self, session):
        self.storage.save_session(session)
        return {"ok": True}

    def session_count(self, profile="default"):
        return self.storage.session_count(profile)

    def list_sessions(self, limit=500, profile="default"):
        return self.storage.list_sessions(limit, profile)

    def export_sessions(self, profile="default"):
        return self.storage.export_sessions(profile)

    def create_backup(self, profile="default"):
        return self.storage.create_backup(profile)

    def restore_backup(self, backup):
        return {"imported": self.storage.restore_backup(backup)}

    def delete_all_data(self, profile="default"):
        self.storage.delete_all(profile)
        return {"ok": True}

    def open_url(self, url):
        """Open an https GitHub Releases link in the user's browser (update popup)."""
        import webbrowser
        if isinstance(url, str) and url.startswith("https://github.com/khemraj73-coder/Type-Mala/"):
            webbrowser.open(url)
            return True
        return False
