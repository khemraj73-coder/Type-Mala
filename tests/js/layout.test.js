import test from "node:test";
import assert from "node:assert/strict";
import { layouts, layoutCoverage, mapPhysicalKey } from "../../web/src/engine/layout.js";
test("both layouts cover all configured printable key positions", () => {
  assert.equal(layoutCoverage("en-qwerty").complete, true);
  assert.equal(layoutCoverage("ne-romanized").complete, true);
  assert.equal(layoutCoverage("ne-traditional").complete, true);
});
test("phonetic layout maps all alphabetic keys to Devanagari input", () => {
  for (const letter of "ABCDEFGHIJKLMNOPQRSTUVWXYZ") assert.notEqual(mapPhysicalKey("Key"+letter,false,"ne-romanized"),null);
  assert.equal(layouts["ne-romanized"].verified,false);
});
test("Traditional Nepali layout includes conjunct and ZWJ control mappings", () => {
  assert.equal(mapPhysicalKey("KeyQ",false,"ne-traditional"),"त्र");
  assert.equal(mapPhysicalKey("Equal",false,"ne-traditional"),"\u200c");
  assert.equal(mapPhysicalKey("Equal",true,"ne-traditional"),"\u200d");
});
test("shifted punctuation uses US keyboard symbols", () => {
  assert.equal(mapPhysicalKey("Digit1",true),"!");
  assert.equal(mapPhysicalKey("Slash",true),"?");
});