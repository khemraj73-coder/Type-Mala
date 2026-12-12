# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Khemraj Bhattarai
import json
import sqlite3
from pathlib import Path

from platformdirs import user_data_dir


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
                    payload TEXT NOT NULL DEFAULT '{}')"""
            )

    def connect(self):
        db = sqlite3.connect(self.path)
        db.row_factory = sqlite3.Row
        db.execute("PRAGMA journal_mode=WAL")
        return db

    def save_session(self, session):
        required = ("lesson_id", "language", "typed", "wpm", "accuracy", "errors")
        if not isinstance(session, dict) or any(key not in session for key in required):
            raise ValueError("Session is missing required fields")
        if session["language"] not in ("en", "ne"):
            raise ValueError("Unsupported language")
        wpm = float(session["wpm"])
        accuracy = float(session["accuracy"])
        errors = int(session["errors"])
        if not (0 <= wpm <= 1000 and 0 <= accuracy <= 100 and errors >= 0):
            raise ValueError("Session metrics are outside allowed bounds")
        with self.connect() as db:
            db.execute(
                """INSERT INTO sessions
                    (lesson_id, language, typed, wpm, accuracy, errors, payload)
                    VALUES (?, ?, ?, ?, ?, ?, ?)""",
                (
                    str(session["lesson_id"]),
                    session["language"],
                    str(session["typed"]),
                    wpm,
                    accuracy,
                    errors,
                    json.dumps(session, ensure_ascii=False),
                ),
            )

    def session_count(self):
        with self.connect() as db:
            return db.execute("SELECT COUNT(*) FROM sessions").fetchone()[0]

    def list_sessions(self, limit=500):
        limit = max(1, min(int(limit), 5000))
        with self.connect() as db:
            rows = db.execute(
                """SELECT id, created_at, lesson_id, language, typed, wpm, accuracy, errors
                    FROM sessions ORDER BY id DESC LIMIT ?""",
                (limit,),
            ).fetchall()
        return [dict(row) for row in rows]

    def export_sessions(self):
        return self.list_sessions(5000)

    def delete_all(self):
        with self.connect() as db:
            db.execute("DELETE FROM sessions")
