import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const html=readFileSync(new URL("../../web/index.html",import.meta.url),"utf8");
const license=readFileSync(new URL("../../LICENSE",import.meta.url),"utf8");
test("About shows the owner branding",()=>{
 assert.match(html,/Khemraj Bhattarai · KRB/);
 assert.match(html,/Developer • Builder • Innovator/);
 assert.match(html,/id="check-update"/);
});
test("old studio branding is gone",()=>assert.doesNotMatch(html+license,/KRB STUDIO/i));
test("license is source-available proprietary",()=>{
 assert.match(license,/All rights reserved/);
 assert.doesNotMatch(license,/Permission is hereby granted, free of charge/);
});
test("every screen element for goals exists",()=>{for(const id of ["streak","today-count","daily-goal","weak-list","next-lesson","copy-result"])assert.match(html,new RegExp('id="'+id+'"'));});
