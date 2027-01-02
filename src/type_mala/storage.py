# SPDX-License-Identifier: LicenseRef-KRB-Source-Available
# Copyright (c) 2026 Khemraj Bhattarai
import json
import math
import sqlite3
from pathlib import Path

from platformdirs import user_data_dir

BACKUP_VERSION = 1
MAX_BACKUP_BYTES = 5 * 1024 * 1024
MAX_BACKUP_SESSIONS = 10_000
MAX_TYPED_LENGTH = 50_000


def database_path():
    path = Path(user_data_dir("Type-Mala", "Khemraj Bhattarai"))
    path.mkdir(parents=True, exist_ok=True)
    return path / "type_mala.sqlite3"


class Storage:
    def __init__(self, path=None):
        self.path = Path(path or database_path())
        self.path.parent.mkdir(parents=True, exist_ok=True)
        with self.connect() as db:
            db.execute(
                """CREATE TABLE IF NOT EXISTS sessions(
                    id INTEGER PRIMARY KEY, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
                    lesson_id TEXT NOT NULL, language TEXT NOT NULL, typed TEXT NOT NULL,
                    wpm REAL NOT NULL, accuracy REAL NOT NULL, errors INTEGER NOT NULL,
                    payload TEXT NOT NULL DEFAULT '{}', profile TEXT NOT NULL DEFAULT 'default')"""
            )
            columns = {row["name"] for row in db.execute("PRAGMA table_info(sessions)")}
            if "profile" not in columns:
                db.execute("ALTER TABLE sessions ADD COLUMN profile TEXT NOT NULL DEFAULT 'default'")
            db.execute("CREATE INDEX IF NOT EXISTS idx_sessions_profile_id ON sessions(profile, id DESC)")

    def connect(self):
        db = sqlite3.connect(self.path)
        db.row_factory = sqlite3.Row
        db.execute("PRAGMA journal_mode=WAL")
        return db

    @staticmethod
    def validate_session(session):
        required = ("lesson_id", "language", "typed", "wpm", "accuracy", "errors")
        if not isinstance(session, dict) or any(key not in session for key in required):
            raise ValueError("Session is missing required fields")
        if session["language"] not in ("en", "ne"):
            raise ValueError("Unsupported language")
        if not isinstance(session["lesson_id"], str) or not 1 <= len(session["lesson_id"]) <= 100:
            raise ValueError("Invalid lesson identifier")
        if not isinstance(session["typed"], str) or len(session["typed"]) > MAX_TYPED_LENGTH:
            raise ValueError("Invalid typed text")
        profile = session.get("profile", "default")
        if not isinstance(profile, str) or not 1 <= len(profile.strip()) <= 40:
            raise ValueError("Invalid profile")
        try:
            wpm = float(session["wpm"])
            accuracy = float(session["accuracy"])
            errors = int(session["errors"])
        except (TypeError, ValueError, OverflowError) as exc:
            raise ValueError("Invalid session metrics") from exc
        if not (math.isfinite(wpm) and 0 <= wpm <= 1000):
            raise ValueError("WPM is outside allowed bounds")
        if not (math.isfinite(accuracy) and 0 <= accuracy <= 100):
            raise ValueError("Accuracy is outside allowed bounds")
        if isinstance(session["errors"], bool) or errors < 0 or errors != session["errors"]:
            raise ValueError("Error count is outside allowed bounds")
        return wpm, accuracy, errors

    def insert_session(self, db, session):
        wpm, accuracy, errors = self.validate_session(session)
        created_at = session.get("created_at")
        profile = session.get("profile", "default").strip()
        if created_at is not None and (not isinstance(created_at, str) or len(created_at) > 100):
            raise ValueError("Invalid session timestamp")
        if created_at:
            db.execute(
                """INSERT INTO sessions
                    (created_at, lesson_id, language, typed, wpm, accuracy, errors, payload, profile)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)""",
                (created_at, session["lesson_id"], session["language"], session["typed"],
                 wpm, accuracy, errors, json.dumps(session, ensure_ascii=False), profile),
            )
        else:
            db.execute(
                """INSERT INTO sessions
                    (lesson_id, language, typed, wpm, accuracy, errors, payload, profile)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
                (session["lesson_id"], session["language"], session["typed"], wpm,
                 accuracy, errors, json.dumps(session, ensure_ascii=False), profile),
            )

    def save_session(self, session):
        with self.connect() as db:
            self.insert_session(db, session)

    def session_count(self, profile="default"):
        with self.connect() as db:
            return db.execute("SELECT COUNT(*) FROM sessions WHERE profile = ?", (profile,)).fetchone()[0]

    def list_sessions(self, limit=500, profile="default"):
        limit = max(1, min(int(limit), MAX_BACKUP_SESSIONS))
        with self.connect() as db:
            rows = db.execute(
                """SELECT id, created_at, lesson_id, language, typed, wpm, accuracy, errors, profile
                    FROM sessions WHERE profile = ? ORDER BY id DESC LIMIT ?""",
                (profile, limit),
            ).fetchall()
        return [dict(row) for row in rows]

    def export_sessions(self, profile="default"):
        return self.list_sessions(MAX_BACKUP_SESSIONS, profile)

    def create_backup(self, profile="default"):
        backup = {"app": "Type-Mala", "version": BACKUP_VERSION, "profile": profile,
                  "sessions": self.export_sessions(profile)}
        encoded = json.dumps(backup, ensure_ascii=False, separators=(",", ":"))
        if len(encoded.encode("utf-8")) > MAX_BACKUP_BYTES:
            raise ValueError("Backup exceeds the maximum supported size")
        return backup

    def restore_backup(self, backup):
        if not isinstance(backup, dict) or backup.get("app") != "Type-Mala":
            raise ValueError("This is not a Type-Mala backup")
        if backup.get("version") != BACKUP_VERSION:
            raise ValueError("Unsupported backup version")
        sessions = backup.get("sessions")
        if not isinstance(sessions, list) or len(sessions) > MAX_BACKUP_SESSIONS:
            raise ValueError("Invalid backup session list")
        try:
            encoded = json.dumps(backup, ensure_ascii=False).encode("utf-8")
        except (TypeError, ValueError) as exc:
            raise ValueError("Backup contains unsupported values") from exc
        if len(encoded) > MAX_BACKUP_BYTES:
            raise ValueError("Backup exceeds the maximum supported size")
        with self.connect() as db:
            for session in sessions:
                self.insert_session(db, session)
        return len(sessions)

    def delete_all(self, profile="default"):
        with self.connect() as db:
            db.execute("DELETE FROM sessions WHERE profile = ?", (profile,))
