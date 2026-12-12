// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Khemraj Bhattarai
export function calculateMetrics({typed="",expected="",startedAt,endedAt=performance.now(),errors=0}){const minutes=Math.max((endedAt-startedAt)/60000,1/60000),a=Array.from(typed),e=Array.from(expected),correct=a.filter((c,i)=>c===e[i]).length,accuracy=a.length?correct/a.length*100:100,grossWpm=a.length/5/minutes;return{grossWpm,netWpm:Math.max(0,grossWpm-errors/minutes),cpm:a.length/minutes,accuracy,errors};}
