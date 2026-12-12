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
