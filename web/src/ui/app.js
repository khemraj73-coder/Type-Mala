// Copyright (c) 2026 Khemraj Bhattarai. All rights reserved. Source-available, see LICENSE.
import {tokenizeAksharas,compareUnits,countErrors} from "../engine/akshara.js";
import {createTargetRenderer} from "./target-renderer.js";
import {calculateMetrics} from "../engine/metrics.js";
import {summarizeSessions} from "../engine/progress.js";
import {lessons} from "../content/lessons.js";
import {createCustomLesson} from "../engine/practice.js";
import {analyzePerformance,scoreSprint,buildDashboard} from "../engine/adaptive.js";
import {loadPreferences,savePreferences,playFeedbackTone} from "../engine/preferences.js";
import {layouts,layoutCoverage} from "../engine/layout.js";
import {LocalStore} from "../engine/local-store.js";
import {malaProgress} from "../engine/mala.js";
import {enableDepth} from "./depth.js";
import {APP_VERSION} from "../version.js";
import {startUpdateChecks} from "./update-popup.js";
import {RELEASES_PAGE} from "../engine/updater.js";
import {currentStreak,longestStreak,sessionsToday,weakUnits,personalBest,clampGoal,resultSummary} from "../engine/insights.js";
const $=id=>document.getElementById(id);
const packs=lessons;
const renderTarget=createTargetRenderer(document,$("target"));
const preferenceStorage=(()=>{try{return window.localStorage;}catch{return null;}})();
let preferences=loadPreferences(preferenceStorage),gameTimer=null,gameCorrect=0,gameIncorrect=0,gameStartedAt=0,adaptiveLevel=1;
let started=null,errors=0,lockedLength=0,finished=false,previousTyped="",visibleLessons=[];
let customLesson=null;
const lesson=()=>customLesson||visibleLessons[Number($("lesson").value)||0];
function render(){
 const l=lesson(),states=compareUnits(l.text,$("typing").value),blind=$("mode").value==="blind";
 const firstPending=states.findIndex(state=>state.status==="pending");
 const typedUnitCount=firstPending===-1?states.length:firstPending;
 renderTarget(l.text,states,typedUnitCount,blind);
 renderMala(blind?[]:states);
 const m=started?calculateMetrics({typed:$("typing").value,expected:l.text,startedAt:started,errors}):{grossWpm:0,accuracy:100};
 $("wpm").textContent=Math.round(m.grossWpm);$("accuracy").textContent=Math.round(m.accuracy)+"%";
 $("title").textContent=l.title;$("badge").textContent=l.verified?"PREVIEW":"PREVIEW · UNVERIFIED";
}
const BEADS=12;
function renderMala(states){
 const host=$("mala");
 if(host.children.length!==BEADS){host.replaceChildren();for(let i=0;i<BEADS;i++){const b=document.createElement("span");b.className="bead";host.append(b);}}
 const p=malaProgress(states,BEADS);
 [...host.children].forEach((bead,i)=>{bead.classList.toggle("on",i<p.lit);bead.classList.toggle("sun",p.complete&&(i===0||i===BEADS-1));});
 host.setAttribute("aria-valuenow",String(p.percent));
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
 $("hint").textContent="सही अक्षर टाइप गर्दै अघि बढ्नुहोस्।";$("next-lesson").hidden=true;$("copy-result").hidden=true;render();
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
// Desktop Python build uses the SQLite bridge; Web, Electron, Android and iOS use the on-device LocalStore.
const pythonHost=new URLSearchParams(location.search).get("host")==="pywebview";
const localStore=preferenceStorage?new LocalStore(preferenceStorage):null;
function api(){return pythonHost?window.pywebview?.api:localStore;}
async function refreshHistory(){
 if(!api())return;
 try{
  const rows=await api().list_sessions(100,preferences.profile),summary=summarizeSessions(rows),dashboard=buildDashboard(rows),plan=analyzePerformance(rows.filter(row=>row.language===$("language").value));
  adaptiveLevel=plan.recommendedLevel;
  $("average-wpm").textContent=dashboard.averageWpm.toFixed(1);
  $("average-accuracy").textContent=dashboard.averageAccuracy.toFixed(1)+"%";
  $("plan-message").textContent=plan.message+" अर्को सिफारिस गरिएको तह: "+plan.recommendedLevel;
  renderInsights(rows);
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
function lessonText(id){
 for(const lang of Object.keys(packs)){const hit=packs[lang].find(item=>item.id===id);if(hit)return hit.text;}
 return null;
}
function renderInsights(rows){
 const goal=clampGoal(preferences.dailyGoal),today=sessionsToday(rows),pct=Math.min(100,Math.round(today/goal*100));
 $("streak").textContent=currentStreak(rows);
 const longest=longestStreak(rows);$("longest-streak").textContent=longest?"सबैभन्दा लामो · Longest: "+longest:"";
 $("today-count").textContent=today+" / "+goal;
 $("goal-label").textContent=today>=goal?"आजको लक्ष्य पूरा! 🎉 · Goal reached":"आजका अभ्यास · Today";
 $("goal-bar").setAttribute("aria-valuenow",String(pct));$("goal-bar").firstElementChild.style.width=pct+"%";
 $("daily-goal").value=String(goal);
 const weak=weakUnits(rows,lessonText),host=$("weak-list");host.replaceChildren();
 if(!weak.length){host.textContent="अहिलेसम्म कमजोर अक्षर भेटिएन — राम्रो! · No weak spots yet.";return;}
 for(const w of weak){const chip=document.createElement("span");chip.className="weak-chip";chip.textContent=w.unit;const n=document.createElement("small");n.textContent="×"+w.count;chip.append(n);chip.title=w.unit+" — "+w.count+" गल्ती · mistakes";host.append(chip);}
}
$("daily-goal").addEventListener("change",e=>{updatePreferences({dailyGoal:clampGoal(e.target.value)});refreshHistory();});
$("load-custom").addEventListener("click",()=>{
 try{
  const item=createCustomLesson({text:$("custom-text").value,language:$("language").value,level:Number($("level").value)||1});
  visibleLessons.push(item);
  const option=document.createElement("option");option.value=String(visibleLessons.length-1);option.textContent=item.title+" · Custom";$("lesson").append(option);
  $("lesson").value=option.value;customLesson=item;resetPractice();customLesson=item;
  $("hint").textContent="आफ्नो पाठ अभ्यासका लागि तयार भयो।";
 }catch(error){$("hint").textContent=error.message;}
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
 const previous=previousTyped,priorErrors=errors;
 previousTyped=current;lockedLength=current.length;
 errors=countErrors(lesson().text,current);
 if(preferences.soundEnabled&&current.length>previous.length)playFeedbackTone(true,errors>priorErrors?"error":"correct");
 render();
 if(!finished&&errors===0&&current.length>0&&tokenizeAksharas(current).length===tokenizeAksharas(lesson().text).length&&current.normalize("NFC")===lesson().text.normalize("NFC"))saveResult(true);
});
$("typing").addEventListener("compositionend",()=>$("typing").dispatchEvent(new Event("input",{bubbles:true})));
$("reset").addEventListener("click",load);
let lastResult="";
async function saveResult(auto=false){
 if(finished)return;
 if(!started){$("hint").textContent="पहिले टाइप गर्नुहोस्।";return;}
 if(!api()){$("hint").textContent="यो ब्राउजरमा स्थानीय भण्डारण बन्द छ।";return;}
 const l=lesson(),m=calculateMetrics({typed:$("typing").value,expected:l.text,startedAt:started,errors});
 try{
  let best=null;
  try{best=personalBest(await api().list_sessions(100,preferences.profile),l.id);}catch{best=null;}
  await api().save_session({lesson_id:l.id,language:$("language").value,typed:$("typing").value,wpm:Math.min(1000,m.grossWpm),accuracy:m.accuracy,errors:m.errors,profile:preferences.profile});
  finished=true;lastResult=resultSummary({wpm:Math.min(1000,m.grossWpm),accuracy:m.accuracy,errors:m.errors,title:l.title},best);
  $("hint").textContent=(auto?"पाठ पूरा! · ":"")+"अभ्यास सुरक्षित भयो। "+lastResult;
  if(preferences.soundEnabled)playFeedbackTone(true,"complete");
  $("saved").textContent="Saved sessions: "+await api().session_count(preferences.profile);
  $("next-lesson").hidden=!hasNextLesson();$("copy-result").hidden=false;
  await refreshHistory();
 }catch{$("hint").textContent="नतिजा सुरक्षित गर्न सकिएन।";}
}
function hasNextLesson(){return !customLesson&&Number($("lesson").value)+1<visibleLessons.length;}
function nextLesson(){
 if(!hasNextLesson())return;
 $("lesson").value=String(Number($("lesson").value)+1);resetPractice();rememberSelection();$("typing").focus();
}
$("finish").addEventListener("click",()=>saveResult(false));
$("next-lesson").addEventListener("click",nextLesson);
$("copy-result").addEventListener("click",async()=>{
 try{await navigator.clipboard.writeText(lastResult+" — Type-Mala by KRB · Khemraj Bhattarai");$("saved").textContent="नतिजा कपी भयो · Copied.";}
 catch{$("saved").textContent=lastResult;}
});
document.addEventListener("keydown",event=>{
 if(event.ctrlKey&&event.key==="Enter"){event.preventDefault();saveResult(false);}
 else if(event.altKey&&(event.key==="n"||event.key==="N")){event.preventDefault();nextLesson();}
 else if(event.key==="Escape"&&document.activeElement===$("typing")){event.preventDefault();load();}
});
// Remember the last language, level, lesson and mode on this device.
const SELECTION_KEY="type-mala-last";
function rememberSelection(){
 try{preferenceStorage?.setItem(SELECTION_KEY,JSON.stringify({language:$("language").value,level:$("level").value,lesson:$("lesson").value,mode:$("mode").value}));}catch{/* storage may be disabled */}
}
function restoreSelection(){
 try{
  const saved=JSON.parse(preferenceStorage?.getItem(SELECTION_KEY)||"null");if(!saved||typeof saved!=="object")return;
  const pick=(id,value)=>{if(value!=null&&[...$(id).options].some(o=>o.value===String(value)))$(id).value=String(value);};
  pick("language",saved.language);if($("language").value!==(saved.language||$("language").value))return;
  load();pick("level",saved.level);populateLessons();pick("lesson",saved.lesson);pick("mode",saved.mode);resetPractice();
 }catch{/* ignore corrupt saved selection */}
}
for(const id of ["language","level","lesson","mode"])$(id).addEventListener("change",rememberSelection);
$("export").addEventListener("click",async()=>{
 if(!api())return;
 const rows=await api().export_sessions(preferences.profile),header=["id","created_at","lesson_id","language","typed","wpm","accuracy","errors"];
 const quote=v=>{let value=String(v??"");if(/^[=+\-@\t\r]/.test(value))value="'"+value;return '"'+value.replaceAll('"','""')+'"';};
 const csv=[header.join(","),...rows.map(row=>header.map(k=>quote(row[k])).join(","))].join("\r\n");
 const url=URL.createObjectURL(new Blob(["\uFEFF"+csv],{type:"text/csv;charset=utf-8"}));
 const a=document.createElement("a");a.href=url;a.download="type-mala-progress.csv";a.click();URL.revokeObjectURL(url);
});
$("backup").addEventListener("click",async()=>{
 if(!api())return;
 try{
  const backup=await api().create_backup(preferences.profile);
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
  if(!confirm("यो backup मा भएका अभ्यासहरू तिनकै सुरक्षित प्रोफाइलमा थपिनेछन्। जारी राख्ने?"))return;
  const result=await api().restore_backup(backup);
  $("saved").textContent=result.imported+" अभ्यास पुनःस्थापना भए।";
  await refreshHistory();
 }catch{$("saved").textContent="Backup गलत छ वा पुनःस्थापना गर्न सकिएन।";}
 finally{event.target.value="";}
});
$("clear-history").addEventListener("click",async()=>{
 if(!api()||!confirm("हाल चयन गरिएको प्रोफाइलको सबै अभ्यास इतिहास स्थायी रूपमा मेटाउने?"))return;
 await api().delete_all_data(preferences.profile);$("saved").textContent="अभ्यास इतिहास मेटाइयो।";await refreshHistory();
});

function applyPreferences(){
 document.documentElement.style.setProperty("--font-scale",String(preferences.fontScale));
 document.body.classList.toggle("high-contrast",preferences.highContrast);
 document.body.classList.toggle("reduced-motion",preferences.reducedMotion);
 $("font-scale").value=String(preferences.fontScale);
 $("high-contrast").checked=preferences.highContrast;
 $("reduced-motion").checked=preferences.reducedMotion;
 $("sound-enabled").checked=preferences.soundEnabled;
 $("active-profile").value=preferences.profile;
}
function updatePreferences(patch){preferences=savePreferences(preferenceStorage,{...preferences,...patch});applyPreferences();}
$("font-scale").addEventListener("change",e=>updatePreferences({fontScale:Number(e.target.value)}));
$("high-contrast").addEventListener("change",e=>updatePreferences({highContrast:e.target.checked}));
$("reduced-motion").addEventListener("change",e=>updatePreferences({reducedMotion:e.target.checked}));
$("sound-enabled").addEventListener("change",e=>updatePreferences({soundEnabled:e.target.checked}));
$("active-profile").addEventListener("change",e=>{updatePreferences({profile:e.target.value});refreshHistory();});
$("save-profile").addEventListener("click",()=>{
 const name=$("new-profile").value.trim().slice(0,40);if(!name)return;
 const profiles=JSON.parse(preferenceStorage?.getItem("type-mala-profiles")||'["default"]');
 if(!profiles.includes(name))profiles.push(name);
 preferenceStorage?.setItem("type-mala-profiles",JSON.stringify(profiles));
 if(![...$("active-profile").options].some(o=>o.value===name)){const o=document.createElement("option");o.value=name;o.textContent=name;$("active-profile").append(o);}
 $("active-profile").value=name;$("new-profile").value="";updatePreferences({profile:name});refreshHistory();
});
try{for(const name of JSON.parse(preferenceStorage?.getItem("type-mala-profiles")||'["default"]')){
 if(![...$("active-profile").options].some(o=>o.value===name)){const o=document.createElement("option");o.value=name;o.textContent=name;$("active-profile").append(o);}
}}catch{}
function updateLayoutInfo(){
 const id=$("keyboard-layout").value,layout=layouts[id],coverage=layoutCoverage(id),shift=$("keyboard-shift").checked;
 $("layout-status").textContent=coverage.supported+" / "+(coverage.supported+coverage.missing)+" keys mapped · "+(layout.verified?"Verified":"Reference map — physical verification required");
 const rows=[["Backquote","Digit1","Digit2","Digit3","Digit4","Digit5","Digit6","Digit7","Digit8","Digit9","Digit0","Minus","Equal"],
 ["KeyQ","KeyW","KeyE","KeyR","KeyT","KeyY","KeyU","KeyI","KeyO","KeyP","BracketLeft","BracketRight","Backslash"],
 ["KeyA","KeyS","KeyD","KeyF","KeyG","KeyH","KeyJ","KeyK","KeyL","Semicolon","Quote"],
 ["KeyZ","KeyX","KeyC","KeyV","KeyB","KeyN","KeyM","Comma","Period","Slash"]];
 const host=$("keyboard-visual");host.replaceChildren();
 rows.forEach(row=>{
  const line=document.createElement("div");line.className="keyboard-row";
  row.forEach(code=>{
   const key=document.createElement("span");key.className="keyboard-key";
   const output=shift?(layout.shifted[code]??layout.map[code]):layout.map[code];
   key.textContent=(code.startsWith("Key")?code.slice(3):code.replace("Digit",""))+" · "+(output??"—");
   key.setAttribute("aria-label",code+" outputs "+(output??"unmapped"));
   line.append(key);
  });
  host.append(line);
 });
}
$("keyboard-layout").addEventListener("change",updateLayoutInfo);
$("keyboard-shift").addEventListener("change",updateLayoutInfo);
async function finishGame(){
 if($("game-input").disabled)return;
 if(gameTimer){clearInterval(gameTimer);gameTimer=null;}
 $("game-input").disabled=true;
 const elapsed=Math.max(1,Math.round((performance.now()-gameStartedAt)/1000));
 const result=scoreSprint({correct:gameCorrect,incorrect:gameIncorrect,elapsedSeconds:elapsed});
 $("game-result").textContent="Score "+result.score+" · "+result.wpm+" WPM · "+result.accuracy+"% accuracy";
 if(api()&&gameCorrect+gameIncorrect>0){
  try{
   await api().save_session({lesson_id:"typing-sprint",language:$("language").value,typed:$("game-input").value,wpm:Math.min(1000,result.wpm),accuracy:result.accuracy,errors:gameIncorrect,profile:preferences.profile});
   await refreshHistory();
  }catch{$("game-result").textContent+=" · नतिजा सुरक्षित भएन";}
 }
}
$("game-start").addEventListener("click",()=>{
 if(gameTimer)clearInterval(gameTimer);
 const source=packs[$("language").value].map(x=>x.text);
 $("game-target").textContent=source[Math.floor(Math.random()*source.length)];
 $("game-input").value="";$("game-input").disabled=false;$("game-input").focus();
 gameCorrect=0;gameIncorrect=0;gameStartedAt=performance.now();$("game-time").textContent=$("game-mode").value==="accuracy"?"30":"60";
 let remaining=$("game-mode").value==="accuracy"?30:60;
 gameTimer=setInterval(()=>{remaining--;$("game-time").textContent=String(remaining);if(remaining<=0)finishGame();},1000);
 $("game-result").textContent="टाइप गर्न सुरु गर्नुहोस्!";
});
$("game-input").addEventListener("input",()=>{
 const target=tokenizeAksharas($("game-target").textContent),typed=tokenizeAksharas($("game-input").value);
 gameCorrect=0;gameIncorrect=0;
 typed.forEach((unit,index)=>{if(unit===target[index])gameCorrect++;else gameIncorrect++;});
 if($("game-mode").value==="accuracy"&&gameIncorrect>0)finishGame();
});
$("game-stop").addEventListener("click",finishGame);
$("use-adaptive-level").addEventListener("click",()=>{$("level").value=String(adaptiveLevel);populateLessons();resetPractice();$("hint").textContent="तपाईंको अभ्यासअनुसार सिफारिस गरिएको तह "+adaptiveLevel+" चयन गरियो।";});
load();restoreSelection();applyPreferences();updateLayoutInfo();
$("app-version").textContent="v"+APP_VERSION;
enableDepth(document,()=>preferences.reducedMotion||preferences.highContrast);
if("serviceWorker" in navigator&&/^https?:$/.test(location.protocol)&&!window.Capacitor&&!pythonHost){
 navigator.serviceWorker.register("./service-worker.js").catch(()=>{});
}
if(api()) refreshHistory();
window.addEventListener("pywebviewready",refreshHistory);
function openExternal(url){
 if(pythonHost&&window.pywebview?.api?.open_url){window.pywebview.api.open_url(url);return;}
 window.open(url,"_blank","noopener");
}
const updates=startUpdateChecks({doc:document,current:APP_VERSION,storage:preferenceStorage,openExternal});
$("check-update").addEventListener("click",async()=>{
 $("update-status").textContent="जाँच हुँदैछ… · Checking…";
 const r=await updates.checkNow();
 $("update-status").textContent=r==="available"?"नयाँ संस्करण भेटियो · Update found":r==="offline"?"इन्टरनेट छैन · You are offline":"तपाईंसँग पछिल्लो संस्करण छ · You are up to date";
});
