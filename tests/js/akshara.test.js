import test from "node:test";
import assert from "node:assert/strict";
import {tokenizeAksharas,compareUnits,countErrors} from "../../web/src/engine/akshara.js";
test("groups Nepali conjunct graphemes",()=>assert.deepEqual(tokenizeAksharas("क्षत्रिय"),["क्ष","त्रि","य"]));
test("keeps vowel signs and nukta attached",()=>assert.deepEqual(tokenizeAksharas("क़ि"),["क़ि"]));
test("normalizes canonically equivalent text",()=>assert.deepEqual(tokenizeAksharas("का"),tokenizeAksharas("क\u093E")));
test("keeps punctuation and whitespace",()=>assert.deepEqual(tokenizeAksharas("नमस्ते, घर!"),["न","म","स्ते",","," ","घ","र","!"]));
test("compares correct, wrong and pending units",()=>assert.deepEqual(compareUnits("क ख ग","क घ"),[{unit:"क",status:"correct"},{unit:" ",status:"correct"},{unit:"ख",status:"wrong"},{unit:" ",status:"pending"},{unit:"ग",status:"pending"}]));
test("counts substitutions and inserted units exactly once",()=>assert.equal(countErrors("abc","axcd"),2));
test("counts overtyped graphemes once",()=>assert.equal(countErrors("a","abc"),2));
test("handles empty input",()=>assert.deepEqual(tokenizeAksharas(""),[]));

test("shows unexpected extra typed graphemes as errors",()=>{
 assert.deepEqual(compareUnits("क","कख"),[
  {unit:"क",status:"correct"},{unit:"ख",status:"wrong",extra:true}
 ]);
});
