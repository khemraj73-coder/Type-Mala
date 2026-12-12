import test from "node:test";
import assert from "node:assert/strict";
import {createCustomLesson} from "../../web/src/engine/practice.js";

test("normalizes and trims custom passage",()=>{
 const lesson=createCustomLesson({text:"  का  ",language:"ne",level:2,id:"custom-test"});
 assert.equal(lesson.text,"का");assert.equal(lesson.title,"आफ्नै पाठ");assert.equal(lesson.verified,false);
});
test("rejects empty and oversized custom passage",()=>{
 assert.throws(()=>createCustomLesson({text:"  ",language:"en"}),RangeError);
 assert.throws(()=>createCustomLesson({text:"x".repeat(1001),language:"en"}),RangeError);
});
test("rejects unsupported languages and levels",()=>{
 assert.throws(()=>createCustomLesson({text:"hello",language:"xx"}),TypeError);
 assert.throws(()=>createCustomLesson({text:"hello",language:"en",level:9}),RangeError);
});
