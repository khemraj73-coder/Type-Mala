# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Khemraj Bhattarai
import json,sqlite3
from pathlib import Path
from platformdirs import user_data_dir
def database_path():
 p=Path(user_data_dir("Type-Mala","Khemraj Bhattarai"));p.mkdir(parents=True,exist_ok=True);return p/"type_mala.sqlite3"
class Storage:
 def __init__(self,path=None):
  self.path=Path(path or database_path());self.path.parent.mkdir(parents=True,exist_ok=True)
  with self.connect() as db:db.execute("CREATE TABLE IF NOT EXISTS sessions(id INTEGER PRIMARY KEY,created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,lesson_id TEXT NOT NULL,language TEXT NOT NULL,typed TEXT NOT NULL,wpm REAL NOT NULL,accuracy REAL NOT NULL,errors INTEGER NOT NULL,payload TEXT NOT NULL DEFAULT '{}')")
 def connect(self):
  db=sqlite3.connect(self.path);db.execute("PRAGMA journal_mode=WAL");return db
 def save_session(self,s):
  with self.connect() as db:db.execute("INSERT INTO sessions(lesson_id,language,typed,wpm,accuracy,errors,payload) VALUES(?,?,?,?,?,?,?)",(s["lesson_id"],s["language"],s["typed"],float(s["wpm"]),float(s["accuracy"]),int(s["errors"]),json.dumps(s,ensure_ascii=False)))
 def session_count(self):
  with self.connect() as db:return db.execute("SELECT COUNT(*) FROM sessions").fetchone()[0]
 def delete_all(self):
  with self.connect() as db:db.execute("DELETE FROM sessions")
