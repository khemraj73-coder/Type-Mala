// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Khemraj Bhattarai
import {tokenizeAksharas,compareUnits,countErrors} from "../engine/akshara.js";
import {calculateMetrics} from "../engine/metrics.js";
import {summarizeSessions} from "../engine/progress.js";
const $=id=>document.getElementById(id);
const packs={
 en:[{id:"en-start",title:"English · First words",text:"calm hands make clear words. practice a little every day.",verified:true}],
 ne:[{id:"ne-start",title:"नेपाली · पहिलो अभ्यास",text:"मेरो घर सफा छ। म हरेक दिन नयाँ कुरा सिक्छु।",verified:false}]
};
let started=null,errors=0,lockedLength=0,finished=false;
const lesson=()=>packs[$("language").value][Number($("lesson").value)||0];
function render(){
 const l=lesson(),states=compareUnits(l.text,$("typing").value),blind=$("mode").value==="blind";
 $("target").replaceChildren();
 for(let i=0;i<states.length;i++){
  const span=document.createElement("span");span.className="unit";
  if(!blind){if(states[i].status==="correct")span.classList.add("done");if(states[i].status==="wrong")span.classList.add("wrong");if(i===tokenizeAksharas($("typing").value).length)span.classList.add("current");}
  span.textContent=states[i].unit;$("target").append(span);
 }
 const m=started?calculateMetrics({typed:$("typing").value,expected:l.text,startedAt:started,errors}):{grossWpm:0,accuracy:100};
 $("wpm").textContent=Math.round(m.grossWpm);$("accuracy").textContent=Math.round(m.accuracy)+"%";
 $("title").textContent=l.title;$("badge").textContent=l.verified?"PREVIEW":"PREVIEW · UNVERIFIED";
}
function load(){
 const lang=$("language").value;
 $("lesson").replaceChildren();
 packs[lang].forEach((l,i)=>{const option=document.createElement("option");option.value=String(i);option.textContent=l.title+(l.verified?"":" · अप्रमाणित");$("lesson").append(option);});
 $("typing").value="";started=null;errors=0;lockedLength=0;finished=false;$("hint").textContent="सही अक्षर टाइप गर्दै अघि बढ्नुहोस्।";render();
}
function api(){return window.pywebview?.api;}
async function refreshHistory(){
 if(!api())return;
 try{
  const rows=await api().list_sessions(100),summary=summarizeSessions(rows);
  $("total").textContent=summary.total;$("best").textContent=summary.bestWpm.toFixed(1);
  $("history-list").replaceChildren();
  if(!rows.length){$("history-list").textContent="अहिलेसम्म अभ्यास सुरक्षित गरिएको छैन।";return;}
  for(const row of rows.slice(0,10)){
   const item=document.createElement("div");item.className="history-row";
   const left=document.createElement("span");left.textContent=(row.language==="ne"?"नेपाली":"English")+" · "+row.lesson_id;
   const right=document.createElement("span");right.textContent=Number(row.wpm).toFixed(1)+" WPM · "+Number(row.accuracy).toFixed(0)+"%";
   item.append(left,right);$("history-list").append(item);
  }
 }catch{$("history-list").textContent="स्थानीय अभ्यास इतिहास उपलब्ध छैन।";}
}
$("language").addEventListener("change",load);
$("lesson").addEventListener("change",load);
$("mode").addEventListener("change",()=>{lockedLength=$("typing").value.length;render();});
$("typing").addEventListener("keydown",event=>{
 if($("mode").value==="noBackspace"&&event.key==="Backspace")event.preventDefault();
});
$("typing").addEventListener("input",()=>{
 if(finished)return;
 if(!started)started=performance.now();
 if($("mode").value==="noBackspace"&&$("typing").value.length<lockedLength)$("typing").value=$("typing").value.padEnd(lockedLength," ");
 lockedLength=$("typing").value.length;
 errors=countErrors(lesson().text,$("typing").value);
 if($("mode").value==="stop"&&errors){$("typing").value=Array.from($("typing").value).slice(0,-1).join("");errors=countErrors(lesson().text,$("typing").value);}
 render();
});
$("reset").addEventListener("click",load);
$("finish").addEventListener("click",async()=>{
 if(!started){$("hint").textContent="पहिले टाइप गर्नुहोस्।";return;}
 if(!api()){$("hint").textContent="डेस्कटप भण्डारण सुरु भएको छैन।";return;}
 const m=calculateMetrics({typed:$("typing").value,expected:lesson().text,startedAt:started,errors});
 try{
  await api().save_session({lesson_id:lesson().id,language:$("language").value,typed:$("typing").value,wpm:m.grossWpm,accuracy:m.accuracy,errors:m.errors});
  finished=true;$("hint").textContent="अभ्यास सुरक्षित भयो।";$("saved").textContent="Saved sessions: "+await api().session_count();await refreshHistory();
 }catch{$("hint").textContent="नतिजा सुरक्षित गर्न सकिएन।";}
});
$("export").addEventListener("click",async()=>{
 if(!api())return;
 const rows=await api().export_sessions(),header=["id","created_at","lesson_id","language","typed","wpm","accuracy","errors"];
 const quote=v=>'"'+String(v??"").replaceAll('"','""')+'"';
 const csv=[header.join(","),...rows.map(row=>header.map(k=>quote(row[k])).join(","))].join("\r\n");
 const url=URL.createObjectURL(new Blob(["\uFEFF"+csv],{type:"text/csv;charset=utf-8"}));
 const a=document.createElement("a");a.href=url;a.download="type-mala-progress.csv";a.click();URL.revokeObjectURL(url);
});
$("clear-history").addEventListener("click",async()=>{
 if(!api()||!confirm("सबै अभ्यास इतिहास स्थायी रूपमा मेटाउने?"))return;
 await api().delete_all_data();$("saved").textContent="अभ्यास इतिहास मेटाइयो।";await refreshHistory();
});
load();
window.addEventListener("pywebviewready",refreshHistory);
