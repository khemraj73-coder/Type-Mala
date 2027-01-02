// SPDX-License-Identifier: LicenseRef-KRB-Source-Available
import test from "node:test";
import assert from "node:assert/strict";
import { LocalStore, STORE_KEY } from "../../web/src/engine/local-store.js";

class MemoryStorage {
  constructor() { this.items = new Map(); }
  getItem(key) { return this.items.has(key) ? this.items.get(key) : null; }
  setItem(key, value) { this.items.set(key, String(value)); }
}
const session = (extra = {}) => ({ lesson_id: "ne-1-1", language: "ne", typed: "कमल", wpm: 21.5, accuracy: 97, errors: 1, ...extra });

test("saves, counts and lists sessions per profile, newest first", async () => {
  const store = new LocalStore(new MemoryStorage(), () => new Date("2026-12-29T01:02:03Z"));
  await store.save_session(session());
  await store.save_session(session({ lesson_id: "ne-1-2" }));
  await store.save_session(session({ profile: "Asha" }));
  assert.equal(await store.session_count(), 2);
  assert.equal(await store.session_count("Asha"), 1);
  const rows = await store.list_sessions(10);
  assert.deepEqual(rows.map(r => r.lesson_id), ["ne-1-2", "ne-1-1"]);
  assert.equal(rows[0].created_at, "2026-12-29 01:02:03");
});

test("rejects invalid sessions like the SQLite bridge", async () => {
  const store = new LocalStore(new MemoryStorage());
  await assert.rejects(store.save_session(session({ language: "fr" })), /Unsupported language/);
  await assert.rejects(store.save_session(session({ wpm: 5000 })), /WPM/);
  await assert.rejects(store.save_session(session({ errors: 1.5 })), /Error count/);
  await assert.rejects(store.save_session(session({ accuracy: true })), /Accuracy/);
  assert.equal(await store.session_count(), 0);
});

test("backup round-trips and a bad backup imports nothing", async () => {
  const source = new LocalStore(new MemoryStorage());
  await source.save_session(session());
  const backup = await source.create_backup("default");
  assert.equal(backup.app, "Type-Mala");
  const target = new LocalStore(new MemoryStorage());
  assert.deepEqual(await target.restore_backup(backup), { imported: 1 });
  assert.equal(await target.session_count(), 1);
  const bad = { ...backup, sessions: [session(), session({ language: "xx" })] };
  await assert.rejects(target.restore_backup(bad));
  assert.equal(await target.session_count(), 1);
  await assert.rejects(target.restore_backup({ app: "Other" }), /not a Type-Mala backup/);
});

test("deletes only the chosen profile and survives corrupt storage", async () => {
  const storage = new MemoryStorage();
  const store = new LocalStore(storage);
  await store.save_session(session());
  await store.save_session(session({ profile: "Asha" }));
  await store.delete_all_data("default");
  assert.equal(await store.session_count(), 0);
  assert.equal(await store.session_count("Asha"), 1);
  storage.setItem(STORE_KEY, "{not json");
  assert.equal(await store.session_count("Asha"), 0);
});
