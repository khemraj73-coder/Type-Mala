import test from "node:test";
import assert from "node:assert/strict";
import { analyzePerformance, scoreSprint, buildDashboard } from "../../web/src/engine/adaptive.js";
test("adaptive plan prioritizes accuracy when accuracy is low", () => {
 const p = analyzePerformance([{wpm:30,accuracy:82},{wpm:32,accuracy:88}]);
 assert.equal(p.focus,"accuracy"); assert.equal(p.recommendedLevel,2);
});
test("adaptive plan increases challenge after accurate sessions", () => {
 const p = analyzePerformance(Array.from({length:5},()=>({wpm:36,accuracy:98})));
 assert.equal(p.focus,"speed"); assert.ok(p.recommendedLevel>=3);
});
test("sprint score reports speed and accuracy", () => {
 const s=scoreSprint({correct:100,incorrect:5,elapsedSeconds:60});
 assert.equal(s.wpm,20); assert.equal(s.accuracy,95.2);
});
test("sprint WPM stays within persistence bounds", () => {
 const s=scoreSprint({correct:1000,incorrect:0,elapsedSeconds:1});
 assert.equal(s.wpm,1000);
});
test("sprint scoring handles invalid input and clamps negative scores", () => {
 assert.deepEqual(scoreSprint(null),{correct:0,incorrect:0,accuracy:100,wpm:0,score:0});
 assert.equal(scoreSprint({correct:0,incorrect:10}).score,0);
 assert.equal(scoreSprint({correct:NaN,incorrect:2}).accuracy,0);
});
test("dashboard summarizes sessions", () => {
 const d=buildDashboard([{language:"ne",wpm:20,accuracy:90},{language:"en",wpm:40,accuracy:100}]);
 assert.equal(d.total,2); assert.equal(d.bestWpm,40); assert.equal(d.languages.ne,1);
});