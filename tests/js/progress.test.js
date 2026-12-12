import test from "node:test";
import assert from "node:assert/strict";
import {summarizeSessions} from "../../web/src/engine/progress.js";
test("summarizes session history",()=>{const s=summarizeSessions([{language:"en",wpm:20,accuracy:90},{language:"ne",wpm:40,accuracy:100}]);assert.equal(s.total,2);assert.equal(s.averageWpm,30);assert.equal(s.averageAccuracy,95);assert.equal(s.bestWpm,40);assert.deepEqual(s.languages,{en:1,ne:1});});
test("handles empty history",()=>assert.equal(summarizeSessions().total,0));
