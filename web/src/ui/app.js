// SPDX-License-Identifier: MIT
// Copyright (c) 2026 Khemraj Bhattarai
import {tokenizeAksharas,compareUnits,countErrors} from "../engine/akshara.js";
import {calculateMetrics} from "../engine/metrics.js";
import {summarizeSessions} from "../engine/progress.js";
import {lessons} from "../content/lessons.js";
const $=id=>document.getElementById(id);
const packs=lessons;
let started=null,errors=0,lockedLength=0,finished=false,previousTyped="",visibleLessons=[];
let customLesson=null;
const lesson=()=>customLesson||visibleLessons[Number($("lesson").value)||0];
function render(){
 const l=lesson(),states=compareUnits(l.text,$("typing").value),blind=$("mode").value==="blind";
 $("target").replaceChildren();
 for(let i=0;i<states.length;i++){
  const span=document.createElement("span");span.className="unit";
  if(!blind){if(states[i].status==="correct")span.classList.add("done");if(states[i].status==="wrong")span.classList.add("wrong");if(i===tokenizeAksharas($("typing").value).length)span.classList.add("current");}
  span.textContent=blind?"•":states[i].unit;$("target").append(span);
 }
 const m=started?calculateMetrics({typed:$("typing").value,expected:l.text,startedAt:started,errors}):{grossWpm:0,accuracy:100};
 $("wpm").textContent=Math.round(m.grossWpm);$("accuracy").textContent=Math.round(m.accuracy)+"%";
 $("title").textContent=l.title;$("badge").textContent=l.verified?"PREVIEW":"PREVIEW · UNVERIFIED";
}
function populateLessons(){
 const lang=$("language").value,level=Number($("level").value)||1;
 visibleLessons=packs[lang].filter(item=>item.level===level);
 $("lesson").replaceChildren();
 visibleLessons.forEach((item,index)=>{
  const option=document.createElement("option");option.value=String(index);
  option.textContent=item.title+(item.verified?"":" · अप्रमाणित");$("lesson").append(option);
 });
}
function resetPractice(){
 customLesson=null;
 $("typing").value="";started=null;errors=0;lockedLength=0;finished=false;previousTyped="";
 $("hint").textContent="सही अक्षर टाइप गर्दै अघि बढ्नुहोस्।";render();
}
function load(){
 const lang=$("language").value;
 $("level").replaceChildren();
 [...new Set(packs[lang].map(item=>item.level))].forEach(level=>{
  const option=document.createElement("option");option.value=String(level);
  option.textContent=(lang==="ne"?"तह ":"Level ")+level;$("level").append(option);
 });
 populateLessons();resetPractice();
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
$("load-custom").addEventListener("click",()=>{
 const text=$("custom-text").value.normalize("NFC").trim();
 if(!text){$("hint").textContent="पहिले अभ्यास गर्नुपर्ने पाठ लेख्नुहोस्।";return;}
 if(Array.from(text).length>1000){$("hint").textContent="पाठ १,००० अक्षरभन्दा छोटो हुनुपर्छ।";return;}
 const item={id:"custom-"+Date.now(),title:$("language").value==="ne"?"आफ्नै पाठ":"Custom passage",text,language:$("language").value,level:Number($("level").value)||1,verified:false};
 visibleLessons.push(item);
 const option=document.createElement("option");option.value=String(visibleLessons.length-1);option.textContent=item.title+" · Custom";$("lesson").append(option);
 $("lesson").value=option.value;customLesson=item;resetPractice();customLesson=item;
 $("hint").textContent="आफ्नो पाठ अभ्यासका लागि तयार भयो।";
});
$("language").addEventListener("change",load);
$("level").addEventListener("change",()=>{populateLessons();resetPractice();});
$("lesson").addEventListener("change",resetPractice);
$("mode").addEventListener("change",()=>{lockedLength=$("typing").value.length;previousTyped=$("typing").value;render();});
$("typing").addEventListener("keydown",event=>{
 if($("mode").value==="noBackspace"&&event.key==="Backspace")event.preventDefault();
});
$("typing").addEventListener("input",event=>{
 if(event.isComposing||finished)return;
 let current=$("typing").value;
 if($("mode").value==="noBackspace"&&!current.startsWith(previousTyped)){
  $("typing").value=previousTyped;current=previousTyped;
  $("hint").textContent="No-backspace मोडमा पहिले टाइप गरेको पाठ मेटाउन मिल्दैन।";
 }
 if($("mode").value==="stop"){
  const typedUnits=tokenizeAksharas(current),expectedUnits=tokenizeAksharas(lesson().text);
  const validPrefix=typedUnits.every((unit,index)=>unit===expectedUnits[index]);
  if(!validPrefix){
   $("typing").value=previousTyped;current=previousTyped;
   $("hint").textContent="गलत अक्षर रोकियो। सही अक्षर फेरि टाइप गर्नुहोस्।";
  }
 }
 if(!started)started=performance.now();
 previousTyped=current;lockedLength=current.length;
 errors=countErrors(lesson().text,current);
 render();
});
$("typing").addEventListener("compositionend",()=>$("typing").dispatchEvent(new Event("input",{bubbles:true})));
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
 const quote=v=>{let value=String(v??"");if(/^[=+\-@\t\r]/.test(value))value="'"+value;return '"'+value.replaceAll('"','""')+'"';};
 const csv=[header.join(","),...rows.map(row=>header.map(k=>quote(row[k])).join(","))].join("\r\n");
 const url=URL.createObjectURL(new Blob(["\uFEFF"+csv],{type:"text/csv;charset=utf-8"}));
 const a=document.createElement("a");a.href=url;a.download="type-mala-progress.csv";a.click();URL.revokeObjectURL(url);
});
$("backup").addEventListener("click",async()=>{
 if(!api())return;
 try{
  const backup=await api().create_backup();
  const blob=new Blob([JSON.stringify(backup,null,2)],{type:"application/json"});
  const url=URL.createObjectURL(blob),a=document.createElement("a");
  a.href=url;a.download="type-mala-backup.json";a.click();URL.revokeObjectURL(url);
  $("saved").textContent="Backup डाउनलोड भयो। सुरक्षित स्थानमा राख्नुहोस्।";
 }catch{$("saved").textContent="Backup बनाउन सकिएन।";}
});
$("restore").addEventListener("click",()=>$("backup-file").click());
$("backup-file").addEventListener("change",async event=>{
 const file=event.target.files?.[0];if(!file)return;
 if(file.size>5*1024*1024){$("saved").textContent="Backup फाइल ५ MB भन्दा ठूलो छ।";event.target.value="";return;}
 if(!api())return;
 try{
  const backup=JSON.parse(await file.text());
  if(!confirm("यो backup का अभ्यासहरू हालको इतिहासमा थपिनेछन्। जारी राख्ने?"))return;
  const result=await api().restore_backup(backup);
  $("saved").textContent=result.imported+" अभ्यास पुनःस्थापना भए।";
  await refreshHistory();
 }catch{$("saved").textContent="Backup गलत छ वा पुनःस्थापना गर्न सकिएन।";}
 finally{event.target.value="";}
});
$("clear-history").addEventListener("click",async()=>{
 if(!api()||!confirm("सबै अभ्यास इतिहास स्थायी रूपमा मेटाउने?"))return;
 await api().delete_all_data();$("saved").textContent="अभ्यास इतिहास मेटाइयो।";await refreshHistory();
});
load();
if(api()) refreshHistory();
window.addEventListener("pywebviewready",refreshHistory);
