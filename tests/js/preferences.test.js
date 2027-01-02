import test from "node:test";
import assert from "node:assert/strict";
import { normalizePreferences, loadPreferences, savePreferences } from "../../web/src/engine/preferences.js";
test("preference values are clamped and normalized", () => {
 assert.deepEqual(normalizePreferences({fontScale:4,soundEnabled:1,highContrast:true}),{fontScale:1.6,highContrast:true,reducedMotion:false,soundEnabled:false,profile:"default",dailyGoal:3});
});
test("preferences safely round-trip", () => {
 const data=new Map(),storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
 savePreferences(storage,{fontScale:1.2,profile:"Khem"});
 assert.equal(loadPreferences(storage).fontScale,1.2); assert.equal(loadPreferences(storage).profile,"Khem");
});
test("malformed preference JSON falls back safely",()=>assert.equal(loadPreferences({getItem:()=>"{"}).profile,"default"));
test("daily goal is clamped",()=>{assert.equal(normalizePreferences({dailyGoal:99}).dailyGoal,20);assert.equal(normalizePreferences({dailyGoal:0}).dailyGoal,1);assert.equal(normalizePreferences({dailyGoal:"x"}).dailyGoal,3);});
