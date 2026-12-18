import test from "node:test";
import assert from "node:assert/strict";
import {
  addProfile,
  loadProfiles,
  normalizeProfileName,
  removeProfile,
  saveProfiles
} from "../../web/src/engine/profiles.js";

function storageBackedByMap() {
  const data = new Map();
  return {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, String(value))
  };
}

test("profile names are trimmed without changing existing internal spacing", () => {
  assert.equal(normalizeProfileName("  Khem   Raj  "), "Khem   Raj");
  assert.throws(() => normalizeProfileName("   "), RangeError);
  assert.throws(() => normalizeProfileName("x".repeat(41)), RangeError);
  assert.equal(normalizeProfileName("🙂".repeat(40)).length > 0, true);
  assert.throws(() => normalizeProfileName("bad\nname"), TypeError);
});

test("profiles safely round-trip and malformed JSON falls back", () => {
  const storage = storageBackedByMap();
  const saved = saveProfiles(storage, ["default", "Khem", "Khem", " Jenisha "]);
  assert.deepEqual(saved, ["default", "Khem", "Jenisha"]);
  assert.deepEqual(loadProfiles(storage), saved);
  storage.setItem("type-mala-profiles", "{");
  assert.deepEqual(loadProfiles(storage), ["default"]);
});

test("duplicate profiles are selected without being duplicated", () => {
  const result = addProfile(["default", "Khem"], " Khem ");
  assert.equal(result.added, false);
  assert.equal(result.name, "Khem");
  assert.deepEqual(result.profiles, ["default", "Khem"]);
});

test("default profile cannot be removed", () => {
  assert.throws(() => removeProfile(["default", "Khem"], "default"), RangeError);
  assert.deepEqual(removeProfile(["default", "Khem"], "Khem"), ["default"]);
});
