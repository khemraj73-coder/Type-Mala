// SPDX-License-Identifier: LicenseRef-KRB-Source-Available
// Copyright (c) 2026 Khemraj Bhattarai
const markRE=/\p{M}/u, viramaRE=/[\u094D\u09CD\u0D4D\u0B4D\u0C4D\u0ACD\u0A4D\u0BCD\u0CCD\u0DCA]$/u;
let segmenter;
try { if (typeof Intl!=="undefined" && Intl.Segmenter) segmenter=new Intl.Segmenter("ne",{granularity:"grapheme"}); } catch {}
function fallback(value){
 const points=Array.from(value.normalize("NFC")),out=[];
 for(const point of points){
  if(!out.length){out.push(point);continue;}
  if(markRE.test(point)||out[out.length-1].endsWith("\u200D")||viramaRE.test(out[out.length-1])) out[out.length-1]+=point;
  else out.push(point);
 }
 return out;
}
export function tokenizeAksharas(input=""){
 const value=String(input).normalize("NFC");
 return segmenter?Array.from(segmenter.segment(value),x=>x.segment):fallback(value);
}
export function compareUnits(expected,actual){
 const a=tokenizeAksharas(expected),b=tokenizeAksharas(actual);
 return [...a.map((unit,i)=>({unit,status:i>=b.length?"pending":b[i]===unit?"correct":"wrong"})),...b.slice(a.length).map(unit=>({unit,status:"wrong",extra:true}))];
}
export function countErrors(expected,actual){
 const a=tokenizeAksharas(expected),b=tokenizeAksharas(actual);
 return b.reduce((n,x,i)=>n+(a[i]===x?0:1),0)+Math.max(0,b.length-a.length);
}
