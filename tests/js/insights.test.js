import test from "node:test";
import assert from "node:assert/strict";
import {parseCreated,currentStreak,longestStreak,sessionsToday,weakUnits,personalBest,clampGoal,resultSummary} from "../../web/src/engine/insights.js";
const at=(y,m,d)=>({created_at:`${y}-${String(m).padStart(2,"0")}-${String(d).padStart(2,"0")}T12:00:00Z`});
const now=new Date(2027,0,10,12,0,0);
test("parseCreated accepts SQLite and ISO, rejects junk",()=>{
 assert.ok(parseCreated("2027-01-01 10:00:00"));assert.ok(parseCreated("2027-01-01T10:00:00Z"));
 assert.equal(parseCreated("nope"),null);assert.equal(parseCreated(5),null);
});
test("current streak counts consecutive days ending today or yesterday",()=>{
 assert.equal(currentStreak([at(2027,1,10),at(2027,1,9),at(2027,1,8)],now),3);
 assert.equal(currentStreak([at(2027,1,9),at(2027,1,8)],now),2);
 assert.equal(currentStreak([at(2027,1,5)],now),0);
 assert.equal(currentStreak([],now),0);
});
test("longest streak finds the best run",()=>{
 assert.equal(longestStreak([at(2027,1,1),at(2027,1,2),at(2027,1,3),at(2027,1,7),at(2027,1,8)]),3);
 assert.equal(longestStreak([]),0);
});
test("sessions today",()=>assert.equal(sessionsToday([at(2027,1,10),at(2027,1,10),at(2027,1,9)],now),2));
test("weak units ranks mistyped aksharas",()=>{
 const rows=[{lesson_id:"a",typed:"cbt"},{lesson_id:"a",typed:"cbx"},{lesson_id:"a",typed:"abc"},{lesson_id:"zz",typed:"x"}];
 const w=weakUnits(rows,id=>id==="a"?"abt":null);
 assert.deepEqual(w,[{unit:"a",count:2},{unit:"t",count:2}]);
});
test("weak units handles Devanagari aksharas",()=>{
 const w=weakUnits([{lesson_id:"n",typed:"कका"}],()=>"कखा");
 assert.deepEqual(w,[{unit:"खा",count:1}]);
});
test("personal best and goal clamp",()=>{
 assert.equal(personalBest([{lesson_id:"a",wpm:20},{lesson_id:"a",wpm:31},{lesson_id:"b",wpm:90}],"a"),31);
 assert.equal(personalBest([],"a"),null);
 assert.equal(clampGoal(99),20);assert.equal(clampGoal(0),1);assert.equal(clampGoal("x"),3);
});
test("result summary flags a personal best",()=>{
 assert.match(resultSummary({wpm:40,accuracy:97.2,errors:2,title:"L1"},30),/personal best/);
 assert.doesNotMatch(resultSummary({wpm:20,accuracy:97,errors:2,title:"L1"},30),/personal best/);
});
