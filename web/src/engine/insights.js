// Copyright (c) 2026 Khemraj Bhattarai. All rights reserved. Source-available, see LICENSE.
// On-device practice insights: streak, daily goal, weak aksharas, personal best. No data leaves the device.
import {tokenizeAksharas} from "./akshara.js";

// SQLite "YYYY-MM-DD HH:MM:SS" is UTC; ISO strings pass through.
export function parseCreated(value){
 if(typeof value!=="string"||!value)return null;
 const iso=/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}(:\d{2})?$/.test(value)?value.replace(" ","T")+"Z":value;
 const d=new Date(iso);
 return Number.isNaN(d.getTime())?null:d;
}
const dayKey=d=>d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate();
function practiceDays(rows){
 const set=new Set();
 for(const r of rows||[]){const d=parseCreated(r.created_at);if(d)set.add(dayKey(d));}
 return set;
}
export function currentStreak(rows,now=new Date()){
 const days=practiceDays(rows);let cursor=new Date(now.getFullYear(),now.getMonth(),now.getDate());
 if(!days.has(dayKey(cursor)))cursor.setDate(cursor.getDate()-1);
 let n=0;
 while(days.has(dayKey(cursor))){n++;cursor.setDate(cursor.getDate()-1);}
 return n;
}
export function longestStreak(rows){
 const keys=[...practiceDays(rows)].sort((a,b)=>a-b);
 let best=0,run=0,prev=null;
 for(const k of keys){
  const y=Math.floor(k/10000),m=Math.floor(k/100)%100-1,d=k%100;
  const date=new Date(y,m,d);
  if(prev){const next=new Date(prev);next.setDate(next.getDate()+1);run=dayKey(next)===k?run+1:1;}else run=1;
  best=Math.max(best,run);prev=date;
 }
 return best;
}
export function sessionsToday(rows,now=new Date()){
 const key=dayKey(now);let n=0;
 for(const r of rows||[]){const d=parseCreated(r.created_at);if(d&&dayKey(d)===key)n++;}
 return n;
}
// Count the aksharas a learner most often mistypes, by comparing saved text with the lesson.
export function weakUnits(rows,textById,limit=8){
 const counts=new Map();
 for(const r of rows||[]){
  const expected=textById(r.lesson_id);if(!expected||typeof r.typed!=="string")continue;
  const exp=tokenizeAksharas(expected),got=tokenizeAksharas(r.typed);
  got.forEach((unit,i)=>{if(i<exp.length&&unit!==exp[i]){const u=exp[i];if(u.trim())counts.set(u,(counts.get(u)||0)+1);}});
 }
 return [...counts].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).slice(0,limit).map(([unit,count])=>({unit,count}));
}
export function personalBest(rows,lessonId){
 let best=null;
 for(const r of rows||[])if(r.lesson_id===lessonId){const w=Number(r.wpm)||0;if(best===null||w>best)best=w;}
 return best;
}
export function clampGoal(value){const n=Math.round(Number(value));return Number.isFinite(n)?Math.min(20,Math.max(1,n)):3;}
export function resultSummary({wpm,accuracy,errors,title},best){
 const base=`${title} · ${Math.round(wpm)} WPM · ${Math.round(accuracy)}% accuracy · ${errors} errors`;
 return best!==null&&wpm>best?base+" · 🎉 New personal best!":base;
}
