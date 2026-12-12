import test from "node:test";
import assert from "node:assert/strict";
import { layouts, layoutCoverage, mapPhysicalKey } from "../../web/src/engine/layout.js";
test("both layouts cover all configured printable key positions", () => {
  assert.equal(layoutCoverage("en-qwerty").complete, true);
  assert.equal(layoutCoverage("ne-phonetic").complete, true);
});
test("phonetic layout maps all alphabetic keys to Roman input", () => {
  for (const letter of "ABCDEFGHIJKLMNOPQRSTUVWXYZ") assert.equal(typeof mapPhysicalKey("Key"+letter,false,"ne-phonetic"),"string");
  assert.equal(layouts["ne-phonetic"].verified,false);
});
test("shifted punctuation uses US keyboard symbols", () => {
  assert.equal(mapPhysicalKey("Digit1",true),"!");
  assert.equal(mapPhysicalKey("Slash",true),"?");
});