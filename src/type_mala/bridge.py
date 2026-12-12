# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Khemraj Bhattarai
from .storage import Storage


class Api:
    def __init__(self):
        self.storage = Storage()

    def save_session(self, session):
        self.storage.save_session(session)
        return {"ok": True}

    def session_count(self):
        return self.storage.session_count()

    def list_sessions(self, limit=500):
        return self.storage.list_sessions(limit)

    def export_sessions(self):
        return self.storage.export_sessions()

    def create_backup(self):
        return self.storage.create_backup()

    def restore_backup(self, backup):
        return {"imported": self.storage.restore_backup(backup)}

    def delete_all_data(self):
        self.storage.delete_all()
        return {"ok": True}
