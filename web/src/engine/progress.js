// SPDX-License-Identifier: LicenseRef-KRB-Source-Available
// Copyright (c) 2026 Khemraj Bhattarai
export function summarizeSessions(sessions=[]){
 const total=sessions.length;
 if(!total)return{total:0,averageWpm:0,averageAccuracy:0,bestWpm:0,languages:{}};
 const languages={};
 for(const s of sessions){const key=s.language||"unknown";languages[key]=(languages[key]||0)+1;}
 return{total,averageWpm:sessions.reduce((n,s)=>n+Number(s.wpm||0),0)/total,averageAccuracy:sessions.reduce((n,s)=>n+Number(s.accuracy||0),0)/total,bestWpm:Math.max(...sessions.map(s=>Number(s.wpm||0))),languages};
}
