import test from "node:test";
import assert from "node:assert/strict";
import {calculateMetrics} from "../../web/src/engine/metrics.js";
test("empty run",()=>{const m=calculateMetrics({typed:"",expected:"hello",startedAt:0,endedAt:60000});assert.equal(m.accuracy,100);assert.equal(m.grossWpm,0);});
test("correct run",()=>{const m=calculateMetrics({typed:"hello",expected:"hello",startedAt:0,endedAt:60000});assert.equal(m.grossWpm,1);assert.equal(m.netWpm,1);assert.equal(m.accuracy,100);assert.equal(m.completed,true);});
test("incorrect grapheme is counted",()=>{const m=calculateMetrics({typed:"hxllo",expected:"hello",startedAt:0,endedAt:60000});assert.equal(m.errors,1);assert.equal(m.accuracy,80);assert.equal(m.netWpm,0);});

test("does not mark an incorrect or overtyped run complete",()=>{
 const wrong=calculateMetrics({typed:"hellx",expected:"hello",startedAt:0,endedAt:60000});
 const extra=calculateMetrics({typed:"helloo",expected:"hello",startedAt:0,endedAt:60000});
 assert.equal(wrong.completed,false);assert.equal(extra.completed,false);
});
test("counts a fully correct Devanagari lesson as complete",()=>{
 const m=calculateMetrics({typed:"नमस्ते",expected:"नमस्ते",startedAt:0,endedAt:60000});
 assert.equal(m.completed,true);assert.equal(m.accuracy,100);
});
