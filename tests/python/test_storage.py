# SPDX-License-Identifier: MIT
# Copyright (c) 2026 Khemraj Bhattarai
from type_mala.storage import Storage
def test_save_count_delete(tmp_path):
 s=Storage(tmp_path/"test.sqlite3")
 s.save_session({"lesson_id":"start","language":"en","typed":"hello","wpm":10,"accuracy":100,"errors":0})
 assert s.session_count()==1
 s.delete_all()
 assert s.session_count()==0
