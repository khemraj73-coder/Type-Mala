import pytest

from type_mala.storage import Storage


def sample():
    return {
        "lesson_id": "lesson-1",
        "language": "ne",
        "typed": "नमस्ते",
        "wpm": 20,
        "accuracy": 95,
        "errors": 1,
    }


def test_save_and_list_sessions(tmp_path):
    storage = Storage(tmp_path / "test.sqlite3")
    storage.save_session(sample())
    assert storage.session_count() == 1
    row = storage.list_sessions()[0]
    assert row["lesson_id"] == "lesson-1"
    assert row["typed"] == "नमस्ते"


def test_delete_all(tmp_path):
    storage = Storage(tmp_path / "test.sqlite3")
    storage.save_session(sample())
    storage.delete_all()
    assert storage.session_count() == 0


def test_rejects_invalid_accuracy(tmp_path):
    storage = Storage(tmp_path / "test.sqlite3")
    bad = sample()
    bad["accuracy"] = 101
    with pytest.raises(ValueError):
        storage.save_session(bad)


def test_rejects_unknown_language(tmp_path):
    storage = Storage(tmp_path / "test.sqlite3")
    bad = sample()
    bad["language"] = "xx"
    with pytest.raises(ValueError):
        storage.save_session(bad)


def test_rejects_non_finite_metrics(tmp_path):
    storage = Storage(tmp_path / "test.sqlite3")
    bad = sample()
    bad["wpm"] = float("nan")
    with pytest.raises(ValueError):
        storage.save_session(bad)


def test_backup_restore_round_trip(tmp_path):
    original = Storage(tmp_path / "original.sqlite3")
    original.save_session(sample())
    backup = original.create_backup()
    restored = Storage(tmp_path / "restored.sqlite3")
    assert restored.restore_backup(backup) == 1
    assert restored.list_sessions()[0]["typed"] == "नमस्ते"


def test_restore_is_atomic_on_invalid_record(tmp_path):
    storage = Storage(tmp_path / "atomic.sqlite3")
    bad = sample()
    backup = {"app": "Type-Mala", "version": 1, "sessions": [sample(), {**bad, "accuracy": 120}]}
    with pytest.raises(ValueError):
        storage.restore_backup(backup)
    assert storage.session_count() == 0


def test_rejects_wrong_backup_version(tmp_path):
    storage = Storage(tmp_path / "version.sqlite3")
    with pytest.raises(ValueError):
        storage.restore_backup({"app": "Type-Mala", "version": 99, "sessions": []})


def test_profiles_have_isolated_history(tmp_path):
    storage = Storage(tmp_path / "profiles.sqlite3")
    first = {**sample(), "profile": "Khem"}
    second = {**sample(), "lesson_id": "lesson-2", "profile": "Jenisha"}
    storage.save_session(first)
    storage.save_session(second)
    assert storage.session_count("Khem") == 1
    assert storage.session_count("Jenisha") == 1
    assert storage.session_count() == 0
    assert storage.list_sessions(profile="Khem")[0]["lesson_id"] == "lesson-1"
    assert storage.list_sessions(profile="Jenisha")[0]["lesson_id"] == "lesson-2"


def test_delete_only_selected_profile(tmp_path):
    storage = Storage(tmp_path / "profile-delete.sqlite3")
    storage.save_session({**sample(), "profile": "Khem"})
    storage.save_session({**sample(), "profile": "Jenisha"})
    storage.delete_all("Khem")
    assert storage.session_count("Khem") == 0
    assert storage.session_count("Jenisha") == 1


def test_old_database_migrates_with_default_profile(tmp_path):
    import sqlite3

    path = tmp_path / "legacy.sqlite3"
    with sqlite3.connect(path) as db:
        db.execute("""CREATE TABLE sessions(
            id INTEGER PRIMARY KEY, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
            lesson_id TEXT NOT NULL, language TEXT NOT NULL, typed TEXT NOT NULL,
            wpm REAL NOT NULL, accuracy REAL NOT NULL, errors INTEGER NOT NULL,
            payload TEXT NOT NULL DEFAULT '{}')""")
        db.execute(
            "INSERT INTO sessions(lesson_id, language, typed, wpm, accuracy, errors) VALUES (?, ?, ?, ?, ?, ?)",
            ("legacy", "ne", "नमस्ते", 12, 90, 1),
        )
    storage = Storage(path)
    assert storage.session_count("default") == 1
    assert storage.list_sessions()[0]["profile"] == "default"


def test_restore_uses_backup_profile_for_legacy_records(tmp_path):
    storage = Storage(tmp_path / "profile-fallback.sqlite3")
    record = sample()
    backup = {"app": "Type-Mala", "version": 1, "profile": "Khem", "sessions": [record]}
    assert storage.restore_backup(backup) == 1
    assert storage.session_count("Khem") == 1
    assert storage.session_count() == 0


def test_profile_names_are_normalized_and_validated(tmp_path):
    storage = Storage(tmp_path / "profile-validation.sqlite3")
    storage.save_session({**sample(), "profile": "  Khem  "})
    assert storage.session_count(" Khem ") == 1
    with pytest.raises(ValueError):
        storage.save_session({**sample(), "profile": "bad\nname"})
    with pytest.raises(ValueError):
        storage.list_sessions(profile="")


def test_restore_rejects_boolean_version_and_non_finite_payload(tmp_path):
    storage = Storage(tmp_path / "strict-backup.sqlite3")
    with pytest.raises(ValueError):
        storage.restore_backup({"app": "Type-Mala", "version": True, "sessions": []})
    backup = {
        "app": "Type-Mala",
        "version": 1,
        "sessions": [{**sample(), "extra": float("nan")}],
    }
    with pytest.raises(ValueError):
        storage.restore_backup(backup)
    assert storage.session_count() == 0
