import test from "node:test";
import assert from "node:assert/strict";
import {lessons} from "../../web/src/content/lessons.js";
test("contains forty lessons for each language",()=>{
 assert.equal(lessons.en.length,40);assert.equal(lessons.ne.length,40);
});
test("lesson ids are unique and all draft content is labelled unverified",()=>{
 const all=[...lessons.en,...lessons.ne],ids=all.map(x=>x.id);
 assert.equal(new Set(ids).size,80);
 for(const lesson of all){assert.ok(lesson.text.trim().length>0);assert.equal(lesson.verified,false);}
});
test("lessons have eight-level progression",()=>{
 assert.deepEqual([...new Set(lessons.ne.map(x=>x.level))],[1,2,3,4,5,6,7,8]);
 assert.deepEqual([...new Set(lessons.en.map(x=>x.level))],[1,2,3,4,5,6,7,8]);
});
