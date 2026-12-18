import test from "node:test";
import assert from "node:assert/strict";
import {
  LocalSessionRepository,
  SESSION_STORAGE_KEY,
  createSessionRepository
} from "../../web/src/engine/repository.js";

function storageBackedByMap() {
  const data = new Map();
  return {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, String(value))
  };
}

function sample(profile = "default") {
  return {
    lesson_id: "ne-01",
    language: "ne",
    typed: "मेरो घर सफा छ।",
    wpm: 20,
    accuracy: 95,
    errors: 1,
    profile
  };
}

function repositoryWith(storage = storageBackedByMap()) {
  let tick = 0;
  const repository = new LocalSessionRepository(storage, {
    now: () => new Date(Date.UTC(2026, 0, 1, 0, 0, tick++))
  });
  return { repository, storage };
}

test("browser sessions persist and profiles remain isolated", () => {
  const { repository, storage } = repositoryWith();
  repository.saveSession(sample("Khem"));
  repository.saveSession({ ...sample("Jenisha"), lesson_id: "en-01", language: "en" });
  assert.equal(repository.sessionCount("Khem"), 1);
  assert.equal(repository.sessionCount("Jenisha"), 1);
  assert.equal(repository.sessionCount(), 0);
  assert.equal(repository.listSessions(10, "Khem")[0].lesson_id, "ne-01");
  const reloaded = new LocalSessionRepository(storage);
  assert.equal(reloaded.sessionCount("Jenisha"), 1);
});

test("latest sessions are returned first and limits are bounded", () => {
  const { repository } = repositoryWith();
  repository.saveSession({ ...sample(), lesson_id: "first" });
  repository.saveSession({ ...sample(), lesson_id: "second" });
  assert.deepEqual(repository.listSessions(1).map((row) => row.lesson_id), ["second"]);
  assert.equal(repository.listSessions(0).length, 1);
  assert.equal(repository.listSessions(999999).length, 2);
});

test("invalid session metrics are rejected", () => {
  const { repository } = repositoryWith();
  assert.throws(() => repository.saveSession({ ...sample(), accuracy: 101 }), RangeError);
  assert.throws(() => repository.saveSession({ ...sample(), wpm: Infinity }), RangeError);
  assert.throws(() => repository.saveSession({ ...sample(), errors: "1" }), RangeError);
  assert.throws(() => repository.saveSession({ ...sample(), language: "xx" }), RangeError);
  assert.equal(repository.sessionCount(), 0);
});

test("backup restore is atomic and uses recorded profiles", () => {
  const { repository, storage } = repositoryWith();
  repository.saveSession(sample("Khem"));
  const backup = repository.createBackup("Khem");
  const before = storage.getItem(SESSION_STORAGE_KEY);
  const invalid = {
    ...backup,
    sessions: [sample("Khem"), { ...sample("Khem"), accuracy: 120 }]
  };
  assert.throws(() => repository.restoreBackup(invalid), RangeError);
  assert.equal(storage.getItem(SESSION_STORAGE_KEY), before);
  assert.equal(repository.restoreBackup(backup), 1);
  assert.equal(repository.sessionCount("Khem"), 2);
});

test("backup-level profile is the fallback for older session records", () => {
  const { repository } = repositoryWith();
  const record = sample();
  delete record.profile;
  const imported = repository.restoreBackup({
    app: "Type-Mala",
    version: 1,
    profile: "Khem",
    sessions: [record]
  });
  assert.equal(imported, 1);
  assert.equal(repository.listSessions(10, "Khem").length, 1);
  assert.equal(repository.sessionCount(), 0);
});

test("delete only clears the selected profile", () => {
  const { repository } = repositoryWith();
  repository.saveSession(sample("Khem"));
  repository.saveSession(sample("Jenisha"));
  repository.deleteAll("Khem");
  assert.equal(repository.sessionCount("Khem"), 0);
  assert.equal(repository.sessionCount("Jenisha"), 1);
});

test("malformed local history is reported instead of silently overwritten", () => {
  const storage = storageBackedByMap();
  storage.setItem(SESSION_STORAGE_KEY, "{");
  const repository = new LocalSessionRepository(storage);
  assert.throws(() => repository.listSessions(), /valid JSON/);
  assert.throws(() => repository.saveSession(sample()), /valid JSON/);
  assert.equal(storage.getItem(SESSION_STORAGE_KEY), "{");
});

test("desktop facade delegates to pywebview API", async () => {
  const rows = [{ ...sample(), id: 1, created_at: "2026-01-01T00:00:00Z" }];
  const api = {
    list_sessions: async (limit, profile) => {
      assert.equal(limit, 5);
      assert.equal(profile, "Khem");
      return rows;
    }
  };
  const repository = createSessionRepository({ getApi: () => api });
  assert.equal(repository.mode, "sqlite");
  assert.deepEqual(await repository.listSessions(5, "Khem"), rows);
});
