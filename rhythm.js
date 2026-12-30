/* Guitar Studio 1.3: timed training, using the audio clock and a local onset worklet. */
'use strict';
const rhythmPatterns={
 quarter:{name:'Viertelnoten',offsets:[0,1,2,3]},
 eighth:{name:'Achtelnoten',offsets:[0,.5,1,1.5,2,2.5,3,3.5]},
 offbeat:{name:'Offbeats',offsets:[.5,1.5,2.5,3.5]},
 mixed:{name:'Viertel und Achtel mit Pausen',offsets:[0,.5,1.5,2,3.5]}
};
function rhythmPrefsLoad(){const p=storage.get('rhythmPrefs',{});return {mode:p.mode==='lesson'?'lesson':'rhythm',pattern:rhythmPatterns[p.pattern]?p.pattern:'quarter',bpm:Number.isInteger(p.bpm)&&p.bpm>=40&&p.bpm<=140?p.bpm:70,bars:[2,4,8].includes(p.bars)?p.bars:4,tolerance:[40,60,90].includes(p.tolerance)?p.tolerance:60,offset:Number.isFinite(p.offset)&&p.offset>=-200&&p.offset<=300?p.offset:0,click:!!p.click,lesson:typeof p.lesson==='string'?p.lesson:'g05'};}
function rhythmAllowedLesson(l){return !!l&&l.bars?.length>0&&!['c08','c09','e08','e09','e10','f10','b06','x10','x11','x12'].includes(l.id)&&l.bars.every(b=>b.reduce((sum,e)=>sum+(typeof e?.duration==='number'?e.duration:1),0)===4)}
function rhythmBeatLabel(beat){return String(Math.floor(beat)+1)+(beat%1?' &':'')}
function rhythmBuildPlan(prefs,lesson=null){
 const beat=60/prefs.bpm,targets=[],bars=prefs.mode==='lesson'?lesson.bars.length:prefs.bars;
 for(let b=0;b<bars;b++){
  if(prefs.mode==='lesson'){
   let offset=0;for(const raw of lesson.bars[b]){const e=typeof raw?.duration==='number'?raw:{duration:1,notes:Array.isArray(raw)?raw:[raw]};if(e.notes.length){const n=e.notes.length===1?e.notes[0]:null;targets.push({bar:b+1,beat:offset,time:(b*4+offset)*beat,midi:n?.m??null,string:n?.s??null,fret:n?.f??null,chord:e.notes.length>1})}offset+=e.duration}
  }else for(const offset of rhythmPatterns[prefs.pattern].offsets)targets.push({bar:b+1,beat:offset,time:(b*4+offset)*beat,midi:null,chord:false})
 }
 const gap=targets.reduce((min,t,i)=>i?Math.min(min,t.time-targets[i-1].time):min,beat);
 const window=Math.min(.23,gap*.46),tolerance=Math.min(prefs.tolerance/1000,window);
 return {targets,bars,beat,duration:bars*4*beat,window,tolerance};
}
function rhythmMatchState(plan){return {plan,hits:plan.targets.map(()=>null),extra:0,idToIndex:new Map(),expired:0}}
function rhythmMatchOnset(state,time,id){
 const {plan,hits}=state;
 let nearest=-1,distance=Infinity;
 for(let i=0;i<plan.targets.length;i++){const d=Math.abs(time-plan.targets[i].time);if(d<distance){nearest=i;distance=d}}
 if(nearest<0||distance>plan.window||hits[nearest]){state.extra++;return {type:'extra'}}
 const error=time-plan.targets[nearest].time,target=plan.targets[nearest];
 const status=Math.abs(error)<=plan.tolerance?'good':error<0?'early':'late';
 const hit={status,error,id,pitch:target.midi===null?'skip':'pending',heard:null};
 hits[nearest]=hit;state.idToIndex.set(id,nearest);return {type:status,index:nearest,error}
}
function rhythmMatchPitch(state,id,pitch){
 const index=state.idToIndex.get(id);if(index===undefined)return;const hit=state.hits[index],target=state.plan.targets[index];if(target.midi===null||!hit)return;
 hit.heard=pitch?.name??null;hit.pitch=!pitch?'unknown':pitch.midi===target.midi&&Math.abs(pitch.cents)<=35?'correct':'wrong'
}
function rhythmSummary(state,limit=Infinity){
 const targets=state.plan.targets,hits=state.hits;
 const rows=targets.map((t,i)=>({target:t,hit:hits[i]})).filter(r=>r.target.time<=limit);
 const observed=rows.filter(r=>r.hit),errors=observed.map(r=>r.hit.error),pitchRows=rows.filter(r=>r.target.midi!==null),correct=pitchRows.filter(r=>r.hit?.pitch==='correct').length;
 const count=status=>observed.filter(r=>r.hit.status===status).length;
 return {rows,good:count('good'),early:count('early'),late:count('late'),missed:rows.length-observed.length,extra:state.extra,total:rows.length,correct,pitchTotal:pitchRows.length,pitchWrong:pitchRows.filter(r=>r.hit?.pitch==='wrong').length,pitchUnknown:pitchRows.filter(r=>r.hit&&['unknown','pending'].includes(r.hit.pitch)).length,mean:errors.length?Math.round(errors.reduce((a,b)=>a+b,0)/errors.length*1000):null};
}
let rhythmPrefs=null,rhythmPendingLesson=null,rhythmRun=null,rhythmContext=null,rhythmStream=null,rhythmSource=null,rhythmNode=null,rhythmGain=null,rhythmFrame=0,rhythmEpoch=0,rhythmStarting=false,rhythmOscillators=[];
function rhythmEl(id){return document.getElementById(id)}
function rhythmText(id,s){const e=rhythmEl(id);if(e)e.textContent=s}
function rhythmStatus(s,error=false){const e=rhythmEl('rhythmStatus');if(e){e.textContent=s;e.className='mic-status'+(error?' mic-error':'')}}
function rhythmControls(active){for(const id of ['rhythmMode','rhythmPattern','rhythmBpm','rhythmBars','rhythmTolerance','rhythmOffset','rhythmClick','rhythmLesson','rhythmStart']){const e=rhythmEl(id);if(e)e.disabled=active}const stop=rhythmEl('rhythmStop');if(stop)stop.disabled=!active}
function rhythmClose(){
 if(rhythmFrame)cancelAnimationFrame(rhythmFrame);rhythmFrame=0;
 for(const o of rhythmOscillators)try{o.stop()}catch{}rhythmOscillators=[];
 for(const n of [rhythmSource,rhythmNode,rhythmGain])if(n)try{n.disconnect()}catch{}
 if(rhythmNode)rhythmNode.port.onmessage=null;
 if(rhythmStream)for(const t of rhythmStream.getTracks())try{t.stop()}catch{}
 if(rhythmContext)try{rhythmContext.close().catch(()=>{})}catch{}
 rhythmContext=rhythmStream=rhythmSource=rhythmNode=rhythmGain=null;
}
function rhythmStop(message='Training beendet.',showResult=true){
 const run=rhythmRun,now=rhythmContext?.currentTime??0;
 rhythmEpoch++;rhythmStarting=false;rhythmRun=null;rhythmClose();
 if(page==='rhythm'){rhythmControls(false);rhythmStatus(message);if(run&&showResult)rhythmShowResults(run,Math.max(-1,now-run.start-run.plan.window));}
}
function rhythmShowResults(run,limit=Infinity){
 const s=rhythmSummary(run.state,limit),e=rhythmEl('rhythmResult');if(!e)return;if(!run.skillLogged&&s.total&&typeof gsSkillAdd==='function'){run.skillLogged=true;gsSkillAdd({mode:'rhythm',correct:s.good,total:s.total,bpm:run.prefs.bpm});if(s.pitchTotal)gsSkillAdd({mode:'pitch',correct:s.correct,total:s.pitchTotal,bpm:run.prefs.bpm})}const rate=s.total?Math.round(s.good/s.total*100):0;
 e.hidden=false;e.innerHTML='<h2>Dein Ergebnis</h2><div class="rhythm-results-grid">'+[['Im Timing',rate+' %'],['Pünktlich',s.good],['Zu früh',s.early],['Zu spät',s.late],['Verpasst',s.missed],['Zusätzliche Anschläge',s.extra]].map(([l,v])=>'<div><strong>'+v+'</strong><small>'+l+'</small></div>').join('')+'</div>'+(s.pitchTotal?'<h3>Tonhöhe</h3><div class="rhythm-results-grid">'+[['Richtig',s.correct+' / '+s.pitchTotal],['Falsch',s.pitchWrong],['Nicht erkannt',s.pitchUnknown]].map(([l,v])=>'<div><strong>'+v+'</strong><small>'+l+'</small></div>').join('')+'</div><p class="small">Akkordgruppen zählen nur fürs Timing. Verpasste Einzeltöne werden nicht als falsch erkannt gewertet.</p>':'')+(s.mean!==null?'<p class="small">Mittlerer Zeitversatz: '+(s.mean>0?'+':'')+s.mean+' ms. Ein konstanter Versatz kann durch Geräte- oder Ausgabelatenz entstehen.</p>':'')+'<details><summary>Einzelne Anschläge anzeigen</summary><div class="rhythm-table-scroll"><table class="rhythm-table"><thead><tr><th>Takt / Schlag</th><th>Timing</th><th>Tonhöhe</th></tr></thead><tbody>'+s.rows.map(({target:t,hit:h})=>'<tr><td>'+t.bar+' / '+rhythmBeatLabel(t.beat)+'</td><td class="'+(h?.status==='good'?'rh-good':h?'rh-warn':'rh-bad')+'">'+(h?(h.error>0?'+':'')+Math.round(h.error*1000)+' ms':'Verpasst')+'</td><td>'+(t.midi!==null?micName(t.midi)+' · '+(h?h.pitch==='correct'?'✓':h.pitch==='wrong'?'Erkannt: '+esc(h.heard||'–'):'nicht erkannt':'–'):'–')+'</td></tr>').join('')+'</tbody></table></div></details>';
}
function rhythmClickAt(ctx,time,accent){
 const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=accent?1100:750;o.type='sine';g.gain.setValueAtTime(0,time);g.gain.linearRampToValueAtTime(.055,time+.002);g.gain.exponentialRampToValueAtTime(.0001,time+.045);o.connect(g);g.connect(ctx.destination);o.start(time);o.stop(time+.05);rhythmOscillators.push(o);
}
function rhythmRenderSlots(plan,bar,slot=-1){
 const targets=plan.targets.filter(t=>t.bar===bar);
 document.querySelectorAll('[data-rhythm-slot]').forEach((el,i)=>{const expected=targets.some(t=>Math.abs(t.beat-i/2)<.001);el.classList.toggle('expected',expected);el.classList.toggle('current',i===slot);el.textContent=rhythmBeatLabel(i/2)+(expected?' •':'')});
}
function rhythmUpdate(run,now){
 const elapsed=now-run.start,beat=run.plan.beat;
 if(elapsed<0){rhythmRenderSlots(run.plan,1);const count=Math.max(1,Math.min(4,Math.ceil(-elapsed/beat)));rhythmText('rhythmPulse',String(5-count));rhythmText('rhythmTarget','Bereit machen');rhythmText('rhythmPosition','4 Schläge Vorlauf');const cells=document.querySelectorAll('[data-rhythm-beat]');cells.forEach((c,i)=>c.classList.toggle('on',i===4-count));return}
 const bar=Math.min(run.plan.bars,Math.floor(elapsed/(beat*4))+1),beatIndex=Math.min(3,Math.floor((elapsed%(beat*4))/beat));
 const slot=Math.min(7,Math.floor((elapsed%(beat*4))/(beat/2)));rhythmText('rhythmPulse',rhythmBeatLabel(slot/2));rhythmRenderSlots(run.plan,bar,slot);rhythmText('rhythmPosition','Takt '+bar+' / '+run.plan.bars);
 document.querySelectorAll('[data-rhythm-beat]').forEach((c,i)=>c.classList.toggle('on',i===beatIndex));
 const next=run.plan.targets.findIndex((t,i)=>!run.state.hits[i]&&t.time+run.plan.window>=elapsed);
 const t=next>=0?run.plan.targets[next]:null;rhythmText('rhythmTarget',t?(t.midi!==null?micName(t.midi)+' · S'+t.string+' / Bund '+t.fret:t.chord?'Akkord anschlagen':'Anschlag')+' · Takt '+t.bar+' / '+rhythmBeatLabel(t.beat):'Letzter Takt');
 const progress=rhythmEl('rhythmProgress');if(progress){progress.max=run.plan.duration;progress.value=Math.min(elapsed,run.plan.duration)}
 const s=rhythmSummary(run.state,elapsed-run.plan.window);
 rhythmText('rhythmGood',String(s.good));rhythmText('rhythmMiss',String(s.missed));rhythmText('rhythmExtra',String(s.extra));
}
async function rhythmStart(){
 if(rhythmStarting||rhythmRun)return;
 if(!window.isSecureContext||!navigator.mediaDevices?.getUserMedia){rhythmStatus('Mikrofonzugriff benötigt einen unterstützten Browser über HTTPS oder localhost.',true);return}
 const AC=window.AudioContext||window.webkitAudioContext;if(!AC||typeof AudioWorkletNode==='undefined'){rhythmStatus('Dieser Browser unterstützt AudioWorklet nicht. Versuche es mit einem aktuellen Chrome, Firefox oder Safari.',true);return}
 stop();repDestroy();const token=++rhythmEpoch;rhythmStarting=true;rhythmControls(true);rhythmStatus('Warte auf Mikrofonfreigabe …');let stream=null,ctx=null;
 try{
  ctx=new AC();rhythmContext=ctx;const resume=ctx.resume();resume.catch(()=>{});
  if(!ctx.audioWorklet){throw Error('AudioWorklet ist nicht verfügbar.')}
  stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false,channelCount:1},video:false});
  if(token!==rhythmEpoch||page!=='rhythm'){stream.getTracks().forEach(t=>t.stop());ctx.close().catch(()=>{});return}
  rhythmStream=stream;await resume;await ctx.audioWorklet.addModule('./rhythm-worklet.js');
  if(token!==rhythmEpoch||page!=='rhythm'){stream.getTracks().forEach(t=>t.stop());ctx.close().catch(()=>{});return}
  const prefs={...rhythmPrefs},lesson=all.find(l=>l.id===prefs.lesson);if(prefs.mode==='lesson'&&!rhythmAllowedLesson(lesson))throw Error('Bitte eine geeignete Lektion auswählen.');
  const plan=rhythmBuildPlan(prefs,lesson),state=rhythmMatchState(plan),start=ctx.currentTime+.2+4*plan.beat;
  const run={prefs,plan,state,start};rhythmRun=run;rhythmStarting=false;
  rhythmSource=ctx.createMediaStreamSource(stream);rhythmNode=new AudioWorkletNode(ctx,'guitar-rhythm-onsets',{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[1],processorOptions:{capture:prefs.mode==='lesson'}});rhythmGain=ctx.createGain();rhythmGain.gain.value=0;rhythmSource.connect(rhythmNode);rhythmNode.connect(rhythmGain);rhythmGain.connect(ctx.destination);
  rhythmNode.port.onmessage=e=>{
   if(token!==rhythmEpoch||rhythmRun!==run)return;const d=e.data;
   if(d.type==='onset'){
    const time=d.time-start-prefs.offset/1000;
    if(time< -plan.window||time>plan.duration+plan.window)return;
    const r=rhythmMatchOnset(state,time,d.id);
    rhythmText('rhythmFeedback',r.type==='extra'?'Zusätzlicher Anschlag':(r.type==='good'?'✓ Im Timing':r.type==='early'?'Zu früh':'Zu spät')+' · '+(r.error>=0?'+':'')+Math.round(r.error*1000)+' ms');
    const f=rhythmEl('rhythmFeedback');if(f)f.dataset.state=r.type==='good'?'good':r.type==='extra'?'bad':'warn';
   }else if(d.type==='pitch'&&state.idToIndex.has(d.id)){
    const index=state.idToIndex.get(d.id);if(plan.targets[index].midi===null)return;
    const pitch=micDetectPitch(new Float32Array(d.buffer),d.rate),p=pitch?micPitch(pitch.hz,440):null;rhythmMatchPitch(state,d.id,p);
    rhythmText('rhythmPitch',p?(state.hits[index].pitch==='correct'?'✓ ':'✕ ')+'Erkannt: '+p.name+' · Ziel: '+micName(plan.targets[index].midi):'Tonhöhe nicht sicher erkannt.');
   }
  };
  if(prefs.click)for(let b=-4;b<plan.bars*4;b++)rhythmClickAt(ctx,start+b*plan.beat,b%4===0);
  const result=rhythmEl('rhythmResult');if(result)result.hidden=true;rhythmText('rhythmFeedback','Warte auf den Vorzähler.');rhythmText('rhythmPitch','–');rhythmText('rhythmGood','0');rhythmText('rhythmMiss','0');rhythmText('rhythmExtra','0');rhythmStatus('Mikrofon aktiv · vier Schläge Vorzähler.');
  const step=()=>{if(token!==rhythmEpoch||rhythmRun!==run)return;const now=ctx.currentTime;rhythmUpdate(run,now);
   if(now>=start+plan.duration+plan.window+.20){rhythmStop('Einheit abgeschlossen.',false);rhythmShowResults(run);rhythmText('rhythmPulse','✓');rhythmText('rhythmTarget','Geschafft!');return}
   rhythmFrame=requestAnimationFrame(step);
  };rhythmFrame=requestAnimationFrame(step);stream.getAudioTracks().forEach(t=>t.addEventListener('ended',()=>{if(token===rhythmEpoch)rhythmStop('Mikrofonverbindung beendet.')}));
 }catch(e){if(stream)stream.getTracks().forEach(t=>t.stop());if(ctx)try{ctx.close().catch(()=>{})}catch{}if(token!==rhythmEpoch)return;rhythmStop('Training konnte nicht gestartet werden.',false);rhythmStatus(e.name==='NotAllowedError'?'Mikrofonzugriff verweigert. Erlaube ihn in den Website-Einstellungen.':e.message||'Audio-Fehler.',true)}
}
function rhythmPage(){
 rhythmPrefs=rhythmPrefsLoad();if(rhythmPendingLesson){rhythmPrefs.mode='lesson';rhythmPrefs.lesson=rhythmPendingLesson;const l=all.find(x=>x.id===rhythmPendingLesson);if(l)rhythmPrefs.bpm=l.bpm;rhythmPrefs=rhythmPrefsLoadFrom(rhythmPrefs);storage.set('rhythmPrefs',rhythmPrefs);rhythmPendingLesson=null}
 const p=rhythmPrefs,eligible=all.filter(rhythmAllowedLesson);if(!eligible.some(l=>l.id===p.lesson))p.lesson=eligible[0]?.id;
 const isLesson=p.mode==='lesson';
 $('#content').innerHTML='<div class="eyebrow">Präzision & Rhythmus</div><h1>Rhythmustrainer</h1><div class="panel rhythm-settings"><h2>Deine Übung</h2><div class="rhythm-form"><label>Modus<select id="rhythmMode"><option value="rhythm" '+(!isLesson?'selected':'')+'>Rhythmus · Anschläge</option><option value="lesson" '+(isLesson?'selected':'')+'>Noten im Takt</option></select></label>'+(isLesson?'<label>Lektion<select id="rhythmLesson">'+eligible.map(l=>'<option value="'+l.id+'" '+(l.id===p.lesson?'selected':'')+'>'+esc(l.name)+'</option>').join('')+'</select></label>':'<label>Rhythmus<select id="rhythmPattern">'+Object.entries(rhythmPatterns).map(([v,x])=>'<option value="'+v+'" '+(v===p.pattern?'selected':'')+'>'+x.name+'</option>').join('')+'</select></label><label>Takte<select id="rhythmBars">'+[2,4,8].map(v=>'<option value="'+v+'" '+(v===p.bars?'selected':'')+'>'+v+'</option>').join('')+'</select></label>')+'<label>Tempo (BPM)<input id="rhythmBpm" type="number" min="40" max="140" value="'+p.bpm+'"></label><label>Timing-Toleranz<select id="rhythmTolerance">'+[40,60,90].map(v=>'<option value="'+v+'" '+(v===p.tolerance?'selected':'')+'>±'+v+' ms</option>').join('')+'</select></label><label>Latenzausgleich (ms)<input id="rhythmOffset" type="number" min="-200" max="300" step="5" value="'+p.offset+'"></label></div><div class="row"><label><input id="rhythmClick" type="checkbox" '+(p.click?'checked':'')+'> Hörbares Metronom (Kopfhörer empfohlen)</label></div><p class="small">Standardmäßig visuelles Metronom. Lautsprecher-Klicks können fälschlich als Gitarrenanschläge erkannt werden. Bei konstant verspäteter Messung kannst du einen positiven Zeitversatz abziehen; die reale Gerätelatenz wird nicht automatisch gemessen.</p>'+(isLesson?'<p class="small">Gerade 4/4-Lektion: Einzeltöne werden auf Tonhöhe und Timing geprüft, Akkordgruppen nur auf Timing. Übungen mit speziellen verbundenen Tönen/Shuffle sind ausgeschlossen. Standardstimmung, A4 = 440 Hz.</p>':'<p class="small">Spiele jeden geforderten Anschlag, beispielsweise auf einer einzelnen Saite oder einem gedämpften Akkord. Die Tonhöhe ist in diesem Modus unerheblich.</p>')+'</div><div class="panel rhythm-live"><div class="row space"><h2>Jetzt üben</h2><span id="rhythmPosition" class="small">Vier Schläge Vorzähler</span></div><div class="rhythm-pulse" id="rhythmPulse">–</div><div class="rhythm-beats">'+[1,2,3,4].map(n=>'<span data-rhythm-beat="'+n+'">'+n+'</span>').join('')+'</div><div class="rhythm-slots" aria-label="Zählleiste: Punkt markiert erwarteten Anschlag">'+Array.from({length:8},(_,i)=>'<span data-rhythm-slot="'+i+'">'+rhythmBeatLabel(i/2)+'</span>').join('')+'</div><p class="small" style="text-align:center">• = Anschlag · grünes Feld = aktuelle Zählzeit</p><p class="rhythm-target" id="rhythmTarget">Bereit zum Start</p><p class="mic-feedback" id="rhythmFeedback">Spiele mit dem Metronom.</p><p class="small" id="rhythmPitch">–</p><progress id="rhythmProgress" max="1" value="0"></progress><div class="rhythm-results-grid"><div><strong id="rhythmGood">0</strong><small>Pünktlich</small></div><div><strong id="rhythmMiss">0</strong><small>Verpasst</small></div><div><strong id="rhythmExtra">0</strong><small>Zusätzlich</small></div></div><div class="mic-actions"><button class="primary" id="rhythmStart">Mikrofon & Training starten</button><button id="rhythmStop" disabled>■ Stoppen</button></div><div class="mic-status" id="rhythmStatus" role="status">Mikrofon ist ausgeschaltet.</div><p class="small">Die Bewertung ist eine Näherung anhand von Transienten. Spiele einzelne klar getrennte Anschläge; Legato, leise Anschläge und Umgebungsgeräusche können Fehler verursachen. Audio wird lokal analysiert, nicht gespeichert oder übertragen.</p></div><div class="panel" id="rhythmResult" hidden></div>';
 const controls={rhythmMode:'mode',rhythmPattern:'pattern',rhythmBars:'bars',rhythmBpm:'bpm',rhythmTolerance:'tolerance',rhythmOffset:'offset',rhythmClick:'click',rhythmLesson:'lesson'};
 for(const [id,key] of Object.entries(controls)){const e=rhythmEl(id);if(e)e.onchange=ev=>{const val=ev.target.type==='checkbox'?ev.target.checked:['bars','bpm','offset','tolerance'].includes(key)?Number(ev.target.value):ev.target.value;p[key]=val;if(key==='lesson'){const l=all.find(x=>x.id===val);if(l)p.bpm=l.bpm}rhythmPrefs=rhythmPrefsLoadFrom(p);storage.set('rhythmPrefs',rhythmPrefs);rhythmPage()}}
 rhythmRenderSlots(rhythmBuildPlan(p,eligible.find(l=>l.id===p.lesson)),1);rhythmEl('rhythmStart').onclick=rhythmStart;rhythmEl('rhythmStop').onclick=()=>rhythmStop('Training abgebrochen.');
}
function rhythmPrefsLoadFrom(p){return {...p,bpm:Math.max(40,Math.min(140,Math.round(Number(p.bpm)||70))),offset:Math.max(-200,Math.min(300,Math.round(Number(p.offset)||0)))}}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(b?.dataset.rhythmLesson){rhythmPendingLesson=b.dataset.rhythmLesson;go('rhythm')}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&(rhythmRun||rhythmStarting))rhythmStop('Mikrofon wegen Tabwechsel ausgeschaltet.',false)});
window.addEventListener('pagehide',()=>{if(rhythmRun||rhythmStarting)rhythmStop('Mikrofon ausgeschaltet.',false)});
