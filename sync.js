/* Private single-profile synchronization. Local course data remains usable offline. */
'use strict';
const gsSyncPrefix='gs-sync-op:',gsSyncConfig='gs-sync-config';
function gsRawGet(key,fallback){try{return JSON.parse(localStorage.getItem('gs-'+key))??fallback}catch{return fallback}}
function gsRawSet(key,value){localStorage.setItem('gs-'+key,JSON.stringify(value))}
function gsSyncSettings(){return gsRawGet('sync-config',null)}
let gsSyncSequence=0;
function gsSyncId(){return Date.now().toString(36).padStart(10,'0')+'.'+(++gsSyncSequence).toString(36).padStart(8,'0')+'.'+Array.from(crypto.getRandomValues(new Uint8Array(12)),v=>v.toString(16).padStart(2,'0')).join('')}
function gsLessonId(id){return typeof id==='string'&&/^[a-z][0-9]{1,2}$/.test(id)}
function gsSyncCompatible(id){return gsLessonId(id)&&(id.length===3||gsRawGet('sync-legacy',false))}
function gsSyncEndpoint(value){const u=new URL(value.trim());if(u.protocol!=='https:'||u.username||u.password||u.search||u.hash)throw Error('Bitte eine vertrauenswürdige HTTPS-API-Adresse ohne Zugangsdaten eingeben.');return u.href.replace(/\/$/,'')}
function gsHistoryValue(h){return {id:h.id,date:h.date,minutes:Number(h.minutes),rating:h.rating}}
function gsHistoryRecords(history){
 const seen=new Map();
 return (Array.isArray(history)?history:[]).filter(h=>h&&(h.id==='free'||gsLessonId(h.id))&&/^\d{4}-\d{2}-\d{2}$/.test(h.date)&&Number.isInteger(Number(h.minutes))&&Number(h.minutes)>=1&&Number(h.minutes)<=180&&['hard','repeat','solid'].includes(h.rating)).map(h=>{
 const value=gsHistoryValue(h),base=[value.id,value.date,value.minutes,value.rating].join('.'),n=(seen.get(base)||0)+1;seen.set(base,n);
 return {key:'history:'+(typeof h.syncId==='string'&&/^[A-Za-z0-9_.:-]{1,180}$/.test(h.syncId)?h.syncId:'legacy.'+base+'.'+n),value};
 });
}
function gsSyncPending(){const result=[];for(let i=0;i<localStorage.length;i++){const key=localStorage.key(i);if(key?.startsWith(gsSyncPrefix)){try{const op=JSON.parse(localStorage.getItem(key));if(op&&op.id)result.push(op)}catch{}}}return result.sort((a,b)=>a.id.localeCompare(b.id))}
let gsSyncTimer=0,gsSyncBusy=false,gsSyncStatus='Noch nicht verbunden.',gsSyncReady=false;
function gsSyncSchedule(){if(!gsSyncReady||!gsSyncSettings())return;clearTimeout(gsSyncTimer);gsSyncTimer=setTimeout(gsSyncRun,700)}
function gsSyncEnqueue(key,value,seed=false){const id=gsSyncId();localStorage.setItem(gsSyncPrefix+id,JSON.stringify({id,key,value,seed}));gsSyncSchedule()}
function gsSyncTrack(key,old,value){
 if(!gsSyncSettings())return;
 try{
  if(key==='done'){const before=new Set(Array.isArray(old)?old:[]),after=new Set(Array.isArray(value)?value:[]);for(const id of new Set([...before,...after]))if(gsSyncCompatible(id)&&before.has(id)!==after.has(id))gsSyncEnqueue('done:'+id,after.has(id))}
  else if(key==='studyHistory'){const before=new Set(gsHistoryRecords(old).map(r=>r.key));for(const r of gsHistoryRecords(value))if(!before.has(r.key)&&(r.value.id==='free'||gsSyncCompatible(r.value.id)))gsSyncEnqueue(r.key,r.value)}
  else if(key==='studyPrefs'||key==='path'){if(JSON.stringify(old)!==JSON.stringify(value))gsSyncEnqueue('pref:'+key,key==='studyPrefs'?studyPreferences(value):value)}
  else if(key==='visited'){const before=new Set(old||[]);for(const id of value||[])if(gsSyncCompatible(id)&&!before.has(id))gsSyncEnqueue('visited:'+id,true)}
  else if(key==='lastLesson'&&gsSyncCompatible(value)&&old!==value)gsSyncEnqueue('lastLesson',value);
 }catch{gsSyncStatus='Lokale Synchronisierungswarteschlange konnte nicht gespeichert werden.';gsSyncDrawStatus()}
}
function gsSyncSeed(){
 for(const id of gsRawGet('done',[]))if(gsSyncCompatible(id))gsSyncEnqueue('done:'+id,true,true);
 for(const id of new Set([...gsRawGet('visited',[]),...gsRawGet('done',[])]))if(gsSyncCompatible(id))gsSyncEnqueue('visited:'+id,true,true);
 for(const r of gsHistoryRecords(gsRawGet('studyHistory',[])))if(r.value.id==='free'||gsSyncCompatible(r.value.id))gsSyncEnqueue(r.key,r.value,true);
 for(const key of ['studyPrefs','path']){const value=gsRawGet(key,null);if(value!==null)gsSyncEnqueue('pref:'+key,key==='studyPrefs'?studyPreferences(value):value,true)}
 const last=gsRawGet('lastLesson',null);if(gsSyncCompatible(last))gsSyncEnqueue('lastLesson',last,true);
}
function gsSyncMerge(records,pending){
 const merged={...records};
 for(const op of pending)if((!op.seed&&!op.key.startsWith('history:'))||!Object.hasOwn(merged,op.key))merged[op.key]=op.value;
 return merged;
}
function gsSyncApply(records){
 const oldDone=JSON.stringify(gsRawGet('done',[])),oldHistory=JSON.stringify(gsRawGet('studyHistory',[])),oldPrefs=JSON.stringify(gsRawGet('studyPrefs',null)),oldPath=gsRawGet('path',null);
 const legacy=gsRawGet('sync-legacy',false),oldLocalHistory=gsRawGet('studyHistory',[]);
 const entries=Object.entries(records),completed=entries.filter(([k,v])=>k.startsWith('done:')&&v===true).map(([k])=>k.slice(5)),visited=entries.filter(([k,v])=>k.startsWith('visited:')&&v===true).map(([k])=>k.slice(8));
 const history=entries.filter(([k,v])=>k.startsWith('history:')&&v&&typeof v==='object').map(([k,v])=>({...v,syncId:k.slice(8)})).sort((a,b)=>a.date.localeCompare(b.date)||a.syncId.localeCompare(b.syncId));
 if(!legacy){for(const id of gsRawGet('done',[]))if(gsLessonId(id)&&id.length===2&&!completed.includes(id))completed.push(id);for(const id of gsRawGet('visited',[]))if(gsLessonId(id)&&id.length===2&&!visited.includes(id))visited.push(id);history.push(...oldLocalHistory.filter(h=>gsLessonId(h.id)&&h.id.length===2))}
 gsRawSet('done',completed);gsRawSet('visited',visited);gsRawSet('studyHistory',history);
 for(const k of ['studyPrefs','path'])if(Object.hasOwn(records,'pref:'+k))gsRawSet(k,records['pref:'+k]);
 if(gsLessonId(records.lastLesson)&&(legacy||gsRawGet('lastLesson','').length!==2))gsRawSet('lastLesson',records.lastLesson);
 done=completed;progress();if(typeof gsFreeDrawProgress==='function')gsFreeDrawProgress();
 // Do not restart a score, microphone exercise or unsaved form during synchronization.
 document.querySelectorAll('.lesson[data-open]').forEach(b=>{const mark=b.lastElementChild;if(mark)mark.textContent=done.includes(b.dataset.open)?'✓':'→'});
 const complete=document.getElementById('complete');if(complete&&current)complete.textContent=done.includes(current.id)?'✓ Abgeschlossen · Rückgängig':'✓ Übung abgeschlossen';if(typeof gsRefreshCourseMarkers==='function')gsRefreshCourseMarkers();
 if(page==='home'&&(oldDone!==JSON.stringify(completed)||oldHistory!==JSON.stringify(history)||oldPrefs!==JSON.stringify(gsRawGet('studyPrefs',null))||oldPath!==gsRawGet('path',null)))home();
}
function gsSyncDrawStatus(){
 const counts={gsSyncVisited:gsRawGet('visited',[]).length,gsSyncDone:gsRawGet('done',[]).length,gsSyncMinutes:gsRawGet('studyHistory',[]).reduce((sum,h)=>sum+Number(h.minutes||0),0)};for(const [id,value] of Object.entries(counts)){const node=document.getElementById(id);if(node)node.textContent=String(value)}
 const last=gsRawGet('lastLesson',null),resume=document.getElementById('gsSyncResume'),resumeButton=document.getElementById('gsSyncResumeButton'),lesson=typeof all!=='undefined'?all.find(l=>l.id===last):null;if(resume&&resumeButton){resume.hidden=!lesson;if(lesson){const title=document.getElementById('gsSyncLastLesson');if(title)title.textContent=lesson.name;resumeButton.dataset.open=lesson.id}}
 const status=document.getElementById('gsSyncStatus');if(status)status.textContent=gsSyncStatus;
 const label=document.getElementById('gsSyncPending');if(label){try{label.textContent=gsSyncPending().length+' Änderungen warten auf Synchronisierung.'}catch{label.textContent='Lokale Warteschlange nicht verfügbar.'}}
 const badge=document.getElementById('gsSyncBadge');if(badge)badge.textContent=gsSyncSettings()?(gsSyncBusy?'Synchronisiere …':gsSyncStatus):'Nur lokal';
}
async function gsSyncRun(){
 if(gsSyncBusy)return;const config=gsSyncSettings();if(!config)return;
 gsSyncBusy=true;gsSyncStatus='Synchronisiere …';gsSyncDrawStatus();
 let timeout,controller,serverData;
 try{
  do{
   const pending=gsSyncPending().slice(0,200);controller=new AbortController();timeout=setTimeout(()=>controller.abort(),15000);
   const response=await fetch(config.endpoint+'/v1/sync',{method:'POST',headers:{'Authorization':'Bearer '+config.token,'Content-Type':'application/json'},body:JSON.stringify({ops:pending}),cache:'no-store',credentials:'omit',redirect:'error',signal:controller.signal});
   clearTimeout(timeout);
   if(!response.ok)throw Error(response.status===401?'Zugangsschlüssel abgelehnt. Bitte prüfen.':'Serverfehler ('+response.status+').');
   const data=await response.json();serverData=data;
   if(!data.records||typeof data.records!=='object'||Array.isArray(data.records)||!Array.isArray(data.ack)||pending.some(op=>!data.ack.includes(op.id)))throw Error('Ungültige Serverantwort.');
   const latest=gsSyncSettings();if(!latest||latest.endpoint!==config.endpoint||latest.token!==config.token)throw Error('Verbindung geändert.');
   // Apply before removing acknowledgements: a crash can safely retry idempotent operations.
   if(data.features?.includes('legacy-ids')&&!gsRawGet('sync-legacy',false)){
    // Earlier APIs rejected old single-digit course IDs. Seed their existing local data once.
    gsRawSet('sync-legacy',true);
    for(const id of gsRawGet('done',[]))if(gsLessonId(id)&&id.length===2)gsSyncEnqueue('done:'+id,true,true);
    for(const id of gsRawGet('visited',[]))if(gsLessonId(id)&&id.length===2)gsSyncEnqueue('visited:'+id,true,true);
    for(const r of gsHistoryRecords(gsRawGet('studyHistory',[])))if(gsLessonId(r.value.id)&&r.value.id.length===2)gsSyncEnqueue(r.key,r.value,true);
    const last=gsRawGet('lastLesson',null);if(gsLessonId(last)&&last.length===2)gsSyncEnqueue('lastLesson',last,true);
   }
   const ack=new Set(data.ack),remaining=gsSyncPending().filter(op=>!ack.has(op.id));
   gsSyncApply(gsSyncMerge(data.records,remaining));
   for(const op of pending)localStorage.removeItem(gsSyncPrefix+op.id);
   if(!remaining.length)break;
  }while(true);
  gsRawSet('sync-last',new Date().toISOString());gsSyncStatus='Synchronisiert · '+new Date().toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'});
  if(typeof gsSkillMerge==='function'&&serverData?.features?.includes('skills-v1')){
   try{
    gsSkillMerge(serverData.records);
    // Skill events are immutable and retried separately from the course queue.
    let records=serverData.records;
    while(true){
     const skillOps=gsSkillMissing(records,serverData.features).slice(0,200);if(!skillOps.length)break;
     controller=new AbortController();timeout=setTimeout(()=>controller.abort(),15000);
     const result=await fetch(config.endpoint+'/v1/sync',{method:'POST',headers:{'Authorization':'Bearer '+config.token,'Content-Type':'application/json'},body:JSON.stringify({ops:skillOps}),cache:'no-store',credentials:'omit',redirect:'error',signal:controller.signal});
     clearTimeout(timeout);if(!result.ok)throw Error('Training: HTTP '+result.status);
     const payload=await result.json();if(!payload.records||!Array.isArray(payload.ack)||skillOps.some(op=>!payload.ack.includes(op.id)||!Object.hasOwn(payload.records,op.key)))throw Error('Training: ungültige Antwort');
     records=payload.records;gsSkillMerge(records);
    }
    gsSyncStatus+=' · Training synchronisiert';
   }catch{gsSyncStatus+=' · Training lokal (erneuter Versuch folgt)'}
  }else if(typeof gsSkillMerge==='function'){gsSyncStatus+=' · Trainingsdaten lokal (Praim-Update nötig)'}

 }catch(e){gsSyncStatus='Lokal gespeichert · '+(e.name==='AbortError'?'Zeitüberschreitung':e.message==='Failed to fetch'?'Praim nicht erreichbar':e.message||'Verbindung fehlgeschlagen');}
 finally{clearTimeout(timeout);gsSyncBusy=false;gsSyncDrawStatus()}
}
function gsSyncVisit(id){if(!gsLessonId(id))return;const visited=storage.get('visited',[]);if(!visited.includes(id))storage.set('visited',[...visited,id]);storage.set('lastLesson',id)}
function gsSyncPage(){
 const settings=gsSyncSettings(),visited=storage.get('visited',[]),last=storage.get('lastLesson',null),lesson=all.find(l=>l.id===last),lastSync=gsRawGet('sync-last',null);
 $('#content').innerHTML='<div class="eyebrow">Persönlicher Lernstand</div><h1>Geräte synchronisieren</h1><div class="panel"><div class="row space"><h2>Dein Fortschritt</h2><span class="small" id="gsSyncBadge"></span></div><div class="rhythm-results-grid"><div><strong id="gsSyncVisited">'+visited.length+'</strong><small>Besucht</small></div><div><strong id="gsSyncDone">'+done.length+'</strong><small>Abgeschlossen</small></div><div><strong id="gsSyncMinutes">'+studyLog().reduce((s,h)=>s+Number(h.minutes||0),0)+'</strong><small>Übungsminuten</small></div></div>'+'<div id="gsSyncResume" class="row space" '+(!lesson?'hidden':'')+'><span>Zuletzt besucht: <strong id="gsSyncLastLesson">'+esc(lesson?.name||'')+'</strong></span><button id="gsSyncResumeButton" data-open="'+esc(lesson?.id||'')+'">Fortsetzen →</button></div>'+'</div><div class="panel"><h2>Verbindung zum Praim</h2><p class="small">Verbinde deine Geräte mit derselben persönlichen HTTPS-Adresse und demselben Zugangsschlüssel. Die Anmeldung bleibt auf diesem Gerät gespeichert. Importierte Noten, Audio und Repertoire-Dateien werden nicht übertragen.</p><div class="rhythm-form"><label>HTTPS-API-Adresse<input id="gsSyncEndpoint" type="url" autocomplete="off" placeholder="https://dein-server.example/guitar" value="'+esc(settings?.endpoint||'')+'"></label><label>Persönlicher Zugangsschlüssel<input id="gsSyncToken" type="password" autocomplete="off" placeholder="'+(settings?'Gespeichert · nur für Änderung eingeben':'Schlüssel vom Praim')+'"></label></div><div class="row"><button id="gsSyncConnect" class="primary">Verbinden & synchronisieren</button><button id="gsSyncNow" '+(!settings?'disabled':'')+'>Jetzt synchronisieren</button></div><p id="gsSyncStatus" role="status" class="mic-status"></p><p id="gsSyncPending" class="small"></p>'+(lastSync?'<p class="small">Letzte erfolgreiche Synchronisierung: '+esc(new Date(lastSync).toLocaleString('de-DE'))+'</p>':'')+'<p class="small">Offline werden Änderungen lokal gespeichert und bei der nächsten Verbindung automatisch übertragen. Bei gleichzeitig geänderten gleichen Lektionen/Einstellungen gilt die zuletzt auf dem Server eingegangene Änderung; Übungseinträge werden zusammengeführt.</p></div>';
 $('#gsSyncConnect').onclick=()=>{
  if(gsSyncBusy)return;
  try{
   const endpoint=gsSyncEndpoint($('#gsSyncEndpoint').value),token=$('#gsSyncToken').value.trim()||((settings?.endpoint===endpoint)?settings.token:'');
   if(token.length<32)throw Error('Bitte den persönlichen Zugangsschlüssel vom Praim eingeben.');
   const changed=!!settings&&settings.endpoint!==endpoint;
   if(changed&&!window.confirm('Nur fortfahren, wenn dies dein eigener vertrauenswürdiger Praim ist. Dein lokaler Lernstand und ausstehende Änderungen werden an die neue HTTPS-Adresse gesendet.'))return;
   if(changed)gsRawSet('sync-legacy',false);if(!settings||changed)gsSyncSeed();
   gsRawSet('sync-config',{endpoint,token});
   gsSyncPage();gsSyncRun();
  }catch(e){gsSyncStatus=e.message;gsSyncDrawStatus()}
 };
 $('#gsSyncNow').onclick=gsSyncRun;gsSyncDrawStatus();
}
function gsSyncInit(){
 gsSyncReady=true;if(gsSyncSettings())gsSyncRun();
 window.addEventListener('online',gsSyncRun);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)gsSyncRun()});
 setInterval(()=>{if(!document.hidden)gsSyncRun()},30000);
}
