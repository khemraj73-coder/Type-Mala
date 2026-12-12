// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Khemraj Bhattarai
const C="[\\u0915-\\u0939\\u0958-\\u095F\\u0978-\\u097F]",V="[\\u093E-\\u094C\\u094F-\\u0957\\u0962-\\u0963]",M="[\\u0900-\\u0903\\u093C\\u093D\\u094D\\u0951-\\u0954\\u0964-\\u0965\\u200C\\u200D]*";
const CLUSTER=new RegExp(`(?:\\u0930\\u094D)?${C}(?:\\u094D(?:${C}))*${V}?${M}`,"u");
export function tokenizeAksharas(input){const chars=Array.from(input.normalize("NFC")),out=[];for(let i=0;i<chars.length;){const rest=chars.slice(i).join(""),m=rest.match(CLUSTER);if(m&&m.index===0){out.push(m[0]);i+=Array.from(m[0]).length;continue;}const c=chars[i];if(/\\s/u.test(c)||/[\\p{P}\\p{S}]/u.test(c)){out.push(c);i++;continue;}if(/\\p{M}/u.test(c)&&out.length)out[out.length-1]+=c;else out.push(c);i++;}return out;}
export function compareUnits(expected,actual){const a=tokenizeAksharas(expected),b=tokenizeAksharas(actual);return a.map((unit,index)=>({unit,status:index>=b.length?"pending":b[index]===unit?"correct":"wrong"}));}
