/* Private listening diary. Audio is recorded locally only, never sent to Praim. */
'use strict';
let gsRecDb=null,gsRecItems=[],gsRecRun=null,gsRecStarting=false,gsRecEpoch=0,gsRecTimer=0,gsRecUrl=null,gsRecA='',gsRecB='',gsRecMessage='Mikrofon ausgeschaltet.';
const gsRecLimit=300_000;
function gsRecEl(id){return document.getElementById(id)}
function gsRecStatus(text){gsRecMessage=text;const el=gsRecEl('gsRecStatus');if(el)el.textContent=text}
function gsRecOpenDb(){return new Promise((resolve,reject)=>{if(gsRecDb){resolve(gsRecDb);return}if(!window.indexedDB){reject(Error('Lokale Audioablage nicht verfügbar.'));return}const req=indexedDB.open('guitar-studio-recordings',1);req.onupgradeneeded=()=>req.result.createObjectStore('recordings',{keyPath:'id'});req.onsuccess=()=>{gsRecDb=req.result;resolve(gsRecDb)};req.onerror=()=>reject(req.error)})}
async function gsRecRead(){const db=await gsRecOpenDb();return new Promise((resolve,reject)=>{const r=db.transaction('recordings','readonly').objectStore('recordings').getAll();r.onsuccess=()=>resolve(r.result.sort((a,b)=>b.at.localeCompare(a.at)));r.onerror=()=>reject(r.error)})}
async function gsRecWrite(item,remove=false){const db=await gsRecOpenDb();return new Promise((resolve,reject)=>{const tx=db.transaction('recordings','readwrite'),st=tx.objectStore('recordings');if(remove)st.delete(item.id);else st.put(item);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error)})}
function gsRecTime(ms){const s=Math.floor(Math.max(0,ms)/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
function gsRecControls(){const active=!!gsRecRun||gsRecStarting;const a=gsRecEl('gsRecStart'),b=gsRecEl('gsRecStop');if(a)a.disabled=active;if(b)b.disabled=!active}
function gsRecReleasePlayer(){const p=gsRecEl('gsRecPlayer');if(p){p.pause();p.removeAttribute('src');p.load()}if(gsRecUrl)URL.revokeObjectURL(gsRecUrl);gsRecUrl=null}
function gsRecPlayback(id){const item=gsRecItems.find(x=>x.id===id);if(!item)return;gsRecReleasePlayer();const p=gsRecEl('gsRecPlayer');if(!p)return;gsRecUrl=URL.createObjectURL(item.blob);p.src=gsRecUrl;gsRecEl('gsRecNow').textContent=item.name;p.play().catch(()=>gsRecStatus('Zum Abspielen die Wiedergabetaste verwenden.'))}
function gsRecList(){
 const list=gsRecEl('gsRecList');if(!list)return;
 list.innerHTML=gsRecItems.length?gsRecItems.map(x=>'<div class="rep-item"><button class="rep-song" data-rec-play="'+esc(x.id)+'"><strong>'+esc(x.name)+'</strong><small>'+esc(new Date(x.at).toLocaleString('de-DE'))+' · '+gsRecTime(x.duration)+'</small></button><button data-rec-download="'+esc(x.id)+'" title="Aufnahme herunterladen">↓</button><button data-rec-remove="'+esc(x.id)+'" title="Aufnahme löschen">×</button></div>').join(''):'<p class="small">Noch keine Aufnahmen.</p>';
 const choices='<option value="">Aufnahme wählen</option>'+gsRecItems.map(x=>'<option value="'+esc(x.id)+'">'+esc(x.name)+' · '+gsRecTime(x.duration)+'</option>').join('');
 const a=gsRecEl('gsRecA'),b=gsRecEl('gsRecB');a.innerHTML=b.innerHTML=choices;a.value=gsRecA;b.value=gsRecB;
}
function gsRecStop(message='Aufnahme wird gespeichert.'){
 gsRecEpoch++;gsRecStarting=false;clearTimeout(gsRecTimer);gsRecTimer=0;const r=gsRecRun;gsRecRun=null;
 if(r){r.duration=Math.min(gsRecLimit,Math.max(0,performance.now()-r.started));try{if(r.recorder.state!=='inactive')r.recorder.stop()}catch{}r.stream.getTracks().forEach(t=>t.stop())}
 gsRecStatus(r?message:'Mikrofon ausgeschaltet.');gsRecControls()
}
async function gsRecStart(){
 if(gsRecRun||gsRecStarting)return;
 if(!window.isSecureContext||!navigator.mediaDevices?.getUserMedia||typeof MediaRecorder==='undefined'){gsRecStatus('Aufnahme benötigt HTTPS, Mikrofon und einen MediaRecorder-fähigen Browser.');return}
 if(page!=='improv'){stop();repDestroy();gsRecReleasePlayer();}const name=gsRecEl('gsRecName')?.value.trim().slice(0,100)||'Gitarrenübung '+new Date().toLocaleDateString('de-DE'),token=++gsRecEpoch;gsRecStarting=true;gsRecControls();gsRecStatus('Warte auf Mikrofonfreigabe …');let stream=null;
 try{
  await gsRecOpenDb();if(token!==gsRecEpoch||!['recordings','improv'].includes(page))return;
  stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false},video:false});
  if(token!==gsRecEpoch||!['recordings','improv'].includes(page)){stream.getTracks().forEach(t=>t.stop());return}
  const mime=['audio/webm;codecs=opus','audio/mp4','audio/ogg;codecs=opus'].find(x=>MediaRecorder.isTypeSupported?.(x));
  const recorder=mime?new MediaRecorder(stream,{mimeType:mime}):new MediaRecorder(stream),r={recorder,stream,chunks:[],started:performance.now(),duration:0,name,at:new Date().toISOString()};
  gsRecRun=r;gsRecStarting=false;
  recorder.ondataavailable=e=>{if(e.data?.size)r.chunks.push(e.data)};
  recorder.onstop=async()=>{stream.getTracks().forEach(t=>t.stop());if(gsRecRun===r){r.duration=Math.min(gsRecLimit,performance.now()-r.started);gsRecRun=null;clearTimeout(gsRecTimer);gsRecControls()}
   const blob=new Blob(r.chunks,{type:recorder.mimeType||r.chunks[0]?.type||'audio/webm'});if(!blob.size){gsRecStatus('Keine Audiodaten gespeichert.');return}
   if(blob.size>50*1024*1024){gsRecStatus('Aufnahme überschreitet das lokale 50-MB-Limit.');return}
   try{const item={id:crypto.randomUUID?.()||gsSyncId(),name:r.name,at:r.at,duration:r.duration,blob};await gsRecWrite(item);gsRecItems=await gsRecRead();gsRecStatus('Aufnahme lokal gespeichert.');if(page==='recordings')gsRecList()}catch(e){gsRecStatus('Speichern fehlgeschlagen: '+e.message)}
  };
  recorder.onerror=()=>{if(gsRecRun===r)gsRecStop('Aufnahmefehler.');};
  stream.getAudioTracks().forEach(t=>t.addEventListener('ended',()=>{if(gsRecRun===r)gsRecStop('Mikrofonverbindung beendet.')}));recorder.start(500);gsRecStatus('● Aufnahme läuft – Mikrofon aktiv.');gsRecControls();
  const tick=()=>{if(gsRecRun!==r)return;const ms=performance.now()-r.started;const el=gsRecEl('gsRecClock');if(el)el.textContent=gsRecTime(ms);if(ms>=gsRecLimit){gsRecStop('Zeitlimit erreicht. Aufnahme wird gespeichert.');return}gsRecTimer=setTimeout(tick,200)};tick();
 }catch(e){if(stream)stream.getTracks().forEach(t=>t.stop());if(token===gsRecEpoch){gsRecRun=null;gsRecStarting=false;gsRecControls();gsRecStatus(e.name==='NotAllowedError'?'Mikrofonzugriff verweigert.':e.message||'Aufnahme fehlgeschlagen.')}}
}
async function gsRecPage(){
 $('#content').innerHTML='<div class="eyebrow">Dein Klang</div><h1>Aufnahmestudio</h1><div class="panel"><h2>Eigene Aufnahme</h2><p class="small">Nimm dein eigenes Gitarrenspiel auf. Das Mikrofon wird nur nach deinem ausdrücklichen Start aktiviert. Audio bleibt lokal auf diesem Gerät und wird nicht auf den Praim übertragen. Maximal fünf Minuten pro Aufnahme.</p><div class="rhythm-form"><label>Titel<input id="gsRecName" maxlength="100" placeholder="z. B. A-Blues – 70 BPM"></label></div><div class="rhythm-pulse" id="gsRecClock">0:00</div><div class="row"><button id="gsRecStart" class="primary">● Aufnahme starten</button><button id="gsRecStop" disabled>■ Aufnahme beenden</button></div><p id="gsRecStatus" class="mic-status" role="status">'+esc(gsRecMessage)+'</p></div><div class="panel"><h2>Aufnahmen vergleichen</h2><div class="rhythm-form"><label>Aufnahme A<select id="gsRecA"></select></label><label>Aufnahme B<select id="gsRecB"></select></label></div><div class="row"><button id="gsRecPlayA">A anhören</button><button id="gsRecPlayB">B anhören</button></div><p id="gsRecNow" class="small">Keine Aufnahme ausgewählt</p><audio id="gsRecPlayer" controls preload="none" style="width:100%"></audio><h3>Meine Aufnahmen</h3><div id="gsRecList"></div></div><div class="panel"><h2>Worauf du achten kannst</h2><ol class="small"><li>Vergleiche gleichmäßiges Tempo und saubere Tonwechsel.</li><li>Achte auf Dynamik, Nebengeräusche und musikalische Phrasierung.</li><li>Nimm dieselbe Übung nach einigen Tagen erneut auf und vergleiche A/B.</li></ol></div>';
 gsRecEl('gsRecStart').onclick=gsRecStart;gsRecEl('gsRecStop').onclick=()=>gsRecStop();gsRecEl('gsRecA').onchange=e=>gsRecA=e.target.value;gsRecEl('gsRecB').onchange=e=>gsRecB=e.target.value;gsRecEl('gsRecPlayA').onclick=()=>gsRecPlayback(gsRecA);gsRecEl('gsRecPlayB').onclick=()=>gsRecPlayback(gsRecB);
 try{gsRecItems=await gsRecRead();if(page==='recordings')gsRecList()}catch(e){gsRecStatus(e.message)}gsRecControls()
}
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b||page!=='recordings')return;if(b.dataset.recPlay)gsRecPlayback(b.dataset.recPlay);if(b.dataset.recDownload){const item=gsRecItems.find(x=>x.id===b.dataset.recDownload);if(!item)return;const url=URL.createObjectURL(item.blob),a=document.createElement('a');a.href=url;a.download=item.name.replace(/[\\/:*?"<>|]/g,'_')+'.'+(item.blob.type.includes('mp4')?'m4a':item.blob.type.includes('ogg')?'ogg':'webm');a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}if(b.dataset.recRemove){const item=gsRecItems.find(x=>x.id===b.dataset.recRemove);if(!item||!window.confirm('Diese lokale Aufnahme endgültig löschen?'))return;gsRecReleasePlayer();try{await gsRecWrite(item,true);gsRecItems=await gsRecRead();gsRecList()}catch(e){gsRecStatus(e.message)}}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&(gsRecRun||gsRecStarting))gsRecStop('Aufnahme wegen Tabwechsel beendet.')});
window.addEventListener('pagehide',()=>{if(gsRecRun||gsRecStarting)gsRecStop();gsRecReleasePlayer()});
