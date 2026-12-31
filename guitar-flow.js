/* Guitar Flow — scrolling tablature and local onset/pitch scoring. */
'use strict';
const flowStandard=[64,59,55,50,45,40];
function flowLessonChart(lesson){
 const events=[],bars=[];let beat=0;
 for(const [bar,b] of lesson.bars.entries()){bars.push({bar:bar+1,beat});for(const raw of b){
  const e=typeof raw?.duration==='number'?raw:{duration:1,notes:Array.isArray(raw)?raw:[raw]};
  if(!Number.isFinite(e.duration)||e.duration<=0)throw Error('Ungültiger Notenwert.');
  const notes=e.notes.map(n=>({string:n.s,fret:n.f,midi:n.m}));
  if(notes.length)events.push({beat,bar:bar+1,notes,duration:e.duration});
  beat+=e.duration;
 }}
 return {bars,id:lesson.id,title:lesson.name,bpm:lesson.bpm,tuning:flowStandard,events,duration:beat};
}
function flowScoreChart(score,instrument,first,last,title){
 const {staff,tuning,capo=0}=instrument;
 if(tuning.length!==6)throw Error('Guitar Flow unterstützt derzeit sechs Saiten.');
 const events=[],bars=[];let offset=0;
 for(let i=first;i<=last;i++){
  const bar=staff.bars[i],master=score.masterBars[i];bars.push({bar:i+1,beat:offset});
  if(!bar||!master)throw Error('Taktbereich ungültig.');
  const voices=bar.voices.filter(v=>v.beats.some(b=>!b.isRest&&!b.isEmpty&&b.notes?.length));
  if(voices.length>1)throw Error('Bitte eine einstimmig notierte Gitarrenspur wählen (mehrere Stimmen werden noch nicht unterstützt).');
  let beat=offset;
  for(const b of (voices[0]||bar.voices[0])?.beats||[]){
   const duration=b.playbackDuration/960;
   if(!Number.isFinite(duration)||duration<0)throw Error('Notendauer konnte nicht gelesen werden.');
   if(b.graceType>0)throw Error('Verzierungsnoten werden noch nicht unterstützt.');
   const notes=[];
   for(const n of b.notes||[]){
    if(n.isTieDestination)continue;
    if(n.isDead||n.isPercussion)throw Error('Dead Notes und Schlaggeräusche werden noch nicht unterstützt.');
    const pos=repFretPositions(instrument,[{...b,notes:[n]}]).positions;
    const p=pos.sort((a,b)=>a.fret-b.fret||a.row-b.row)[0];
    if(!p)throw Error('Eine Note besitzt keine spielbare Gitarrenposition.');
    notes.push({string:p.row+1,fret:p.fret,midi:p.midi});
   }
   if(notes.length)events.push({beat,bar:i+1,notes,duration});
   beat+=duration;
  }
  // Full notated bar duration (including silent measures); linear written order.
  const length=Number(master.timeSignatureNumerator)*4/Number(master.timeSignatureDenominator);
  offset=Math.max(beat,offset+(Number.isFinite(length)&&length>0?length:0));
 }
 return {bars,id:null,title,bpm:score.tempo||60,tuning:tuning.map(n=>n+capo),events,duration:offset,imported:true};
}
function flowPlan(chart,bpm,first=1,last=Infinity){
 const chosen=chart.events.filter(e=>e.bar>=first&&e.bar<=last);
 if(!chosen.length)throw Error('Keine spielbaren Noten in diesem Bereich.');
 const beat=60/bpm,base=chart.bars.find(b=>b.bar===first)?.beat??0;
 const after=chart.bars.find(e=>e.bar>last);
 const duration=Math.max((after?.beat??chart.duration)-base,chosen.at(-1).beat-base+.25)*beat;
 const targets=chosen.map(e=>({time:(e.beat-base)*beat,bar:e.bar,notes:e.notes,duration:(e.duration||1)*beat,midi:e.notes.length===1?e.notes[0].midi:null}));
 const gap=targets.reduce((m,t,i)=>i?Math.min(m,t.time-targets[i-1].time):m,beat);
 const window=Math.min(.23,gap*.46);
 if(window<=0)throw Error('Überlappende Notenereignisse werden noch nicht unterstützt.');
 return {targets,beat,duration,window,tolerance:Math.min(.10,window)};
}
function flowGrade(hit){
 if(!hit)return 'miss';
 if(hit.status==='good'&&['correct','skip'].includes(hit.pitch))return 'hit';
 if(hit.pitch==='pending')return 'pending';
 return 'warn';
}
function flowStats(state){
 const s=rhythmSummary(state),hits=state.hits.filter(h=>flowGrade(h)==='hit').length;
 return {...s,hits,score:hits*100};
}
let flowChart=null,flowImported=null,flowPending=null,flowRun=null,flowCtx=null,flowStream=null,flowNode=null,flowSource=null,flowGain=null,flowFrame=0,flowEpoch=0,flowStarting=false,flowAudioTimer=0,flowTestTimer=0;
const flowSounds=new Set();
const flowEl=id=>document.getElementById(id);
function flowText(id,x){const el=flowEl(id);if(el&&el.textContent!==String(x))el.textContent=x;}
function flowControls(running){
 for(const id of ['flowSelect','flowBpm','flowFrom','flowTo','flowMode','flowOffset','flowStart','flowTest','flowVolume']){const el=flowEl(id);if(el)el.disabled=running;}
 if(flowEl('flowStop'))flowEl('flowStop').disabled=!running;
}
function flowStop(message='Bereit.'){
 flowEpoch++;flowStarting=false;flowRun=null;
 if(flowFrame)cancelAnimationFrame(flowFrame);flowFrame=0;
 if(flowAudioTimer)clearInterval(flowAudioTimer);flowAudioTimer=0;if(flowTestTimer)clearTimeout(flowTestTimer);flowTestTimer=0;
 for(const source of flowSounds){try{source.stop()}catch{}}flowSounds.clear();
 if(flowNode)flowNode.port.onmessage=null;
 for(const n of [flowNode,flowSource,flowGain])try{n?.disconnect()}catch{}
 for(const t of flowStream?.getTracks()||[])try{t.stop()}catch{}
 if(flowCtx)try{flowCtx.close().catch(()=>{})}catch{}
 flowCtx=flowStream=flowNode=flowSource=flowGain=null;
 flowControls(false);flowText('flowStatus',message);
}
function flowOpenLesson(id){flowPending=id;go('flow');}
function flowOpenScore(score,instrument,first,last,title){
 try{flowImported=flowScoreChart(score,instrument,first,last,title);if(!flowImported.events.length)throw Error('Keine spielbaren Noten.');flowPending='imported';go('flow');}
 catch(e){repMessage('Guitar Flow: '+e.message,true);}
}
function flowPage(){
 const source=flowPending||storage.get('flowLesson','g05');flowPending=null;
 const options=courses.map(c=>'<optgroup label="'+esc(c.name)+'">'+c.lessons.map(l=>'<option value="'+esc(l.id)+'">'+esc(l.name)+'</option>').join('')+'</optgroup>').join('');
 flowEl('content').innerHTML='<div class="row space"><h1>Guitar Flow <small class="flow-version">2.6.2</small></h1><button data-page="repertoire">Repertoire →</button></div><div class="panel flow-panel"><div class="flow-config"><label>Übung<select id="flowSelect">'+options+(flowImported?'<optgroup label="Repertoire"><option value="imported">'+esc(flowImported.title)+'</option></optgroup>':'')+'</select></label><label>Tempo (BPM)<input id="flowBpm" type="number" min="25" max="200"></label><label>Von Takt<select id="flowFrom"></select></label><label>Bis Takt<select id="flowTo"></select></label><label>Modus<select id="flowMode"><option value="sound">Mit Ton · ohne Mikrofon</option><option value="mic">Mikrofon · ohne Referenzton</option><option value="visual">Lautlos mitspielen</option></select></label><label>Latenz (ms)<input id="flowOffset" type="number" min="-200" max="300" step="10" value="0"></label></div><div class="flow-transport row"><button id="flowStart" class="primary">▶ Start</button><button id="flowStop" disabled>■ Stopp</button><button id="flowTest" type="button">🔊 Ton testen</button><label class="flow-volume">Lautstärke <strong id="flowVolumeLabel">80 %</strong><input id="flowVolume" type="range" min="10" max="100" step="5" value="80"></label><span id="flowStatus" role="status">Bereit.</span></div><div class="flow-hud"><div><small>Punkte</small><strong id="flowScore">0</strong></div><div><small>Treffer</small><strong id="flowHits">0</strong></div><div><small>Takt</small><strong id="flowBar">–</strong></div><div><small>Serie</small><strong id="flowStreak">0</strong></div></div><div class="flow-field"><div id="flowLanes" class="flow-lanes"></div><div id="flowRoad" class="flow-road" aria-hidden="true"><div class="flow-hitline"><span>SPIELEN</span></div><div id="flowNotes"></div></div></div><progress id="flowProgress" value="0" max="1"></progress><p id="flowFeedback" class="flow-feedback" role="status">Spiele die Bundzahl, sobald sie die Spiellinie erreicht.</p><p id="flowResult" class="small" role="status"></p><p id="flowHint" class="small"></p><p class="small">Mit Ton: höre die Gitarrentöne beim Erreichen der Spiellinie. Im Mikrofonmodus bleibt die Referenz stumm, damit sie nicht als dein Spiel erkannt wird. Einzeltöne: Tonhöhe und Timing. Akkorde: nur Anschlagzeit, nicht alle Akkordtöne. Das Mikrofon kann die gewählte Saite bei gleicher Tonhöhe nicht unterscheiden. Audio wird lokal analysiert und nicht gespeichert.</p></div>';
 const select=flowEl('flowSelect');select.value=source;if(!select.value)select.value='g05';
 const load=()=>{flowText('flowScore','0');flowText('flowHits','0');flowText('flowStreak','0');flowChart=select.value==='imported'?flowImported:flowLessonChart(all.find(l=>l.id===select.value)||all[0]);if(flowChart.id)storage.set('flowLesson',flowChart.id);
  const bars=flowChart.bars.map(b=>b.bar);const opts=bars.map(b=>'<option value="'+b+'">'+b+'</option>').join('');flowEl('flowFrom').innerHTML=flowEl('flowTo').innerHTML=opts;flowEl('flowFrom').value=bars[0];flowEl('flowTo').value=bars.at(-1);flowEl('flowBpm').value=flowChart.bpm;
  flowEl('flowLanes').innerHTML=flowChart.tuning.map((m,i)=>'<div><b>'+micName(m)+'</b><small>S'+(i+1)+'</small></div>').join('');
  flowText('flowHint',flowChart.imported?'Import: gewählter Taktbereich in notierter Reihenfolge, festes Tempo (keine Wiederholungszeichen oder Tempoautomation).':'Wähle die Lektion und den Taktbereich. Vier Schläge Vorlauf helfen beim Einstieg.');preview();
 };
 const preview=()=>{try{const p=flowPlan(flowChart,Number(flowEl('flowBpm').value)||60,Number(flowEl('flowFrom').value),Number(flowEl('flowTo').value));flowPaint({plan:p,state:rhythmMatchState(p),visual:true},-p.beat*2);flowText('flowStatus','Bereit.');flowText('flowResult','');}catch(e){flowText('flowResult',e.message);}};
 select.onchange=load;for(const id of ['flowBpm','flowFrom','flowTo'])flowEl(id).onchange=preview;
 flowEl('flowStart').onclick=flowStart;flowEl('flowStop').onclick=()=>flowStop('Training beendet.');
 flowEl('flowTest').onclick=flowTestAudio;const volume=flowEl('flowVolume');volume.value=String(Math.max(10,Math.min(100,Number(storage.get('flowVolume',80))||80)));volume.oninput=()=>{flowText('flowVolumeLabel',volume.value+' %');storage.set('flowVolume',Number(volume.value));};flowText('flowVolumeLabel',volume.value+' %');load();
}
function flowPaint(run,elapsed){
 const {plan,state}=run,road=flowEl('flowRoad'),notes=flowEl('flowNotes');if(!road||!notes)return;
 const look=Math.max(2.4,plan.beat*3),line=.17;
 const visible=plan.targets.map((t,i)=>({t,i,x:line+(t.time-elapsed)/look*(1-line)})).filter(a=>a.x>-.06&&a.x<1.06);
 notes.innerHTML=visible.flatMap(({t,i,x})=>t.notes.map(n=>'<span class="flow-note '+(!run.visual&&elapsed>=t.time-plan.window?state.hits[i]?flowGrade(state.hits[i]):elapsed>t.time+plan.window?'miss':'':'')+'" style="left:'+(x*100).toFixed(2)+'%;top:'+((n.string-.5)*100/6).toFixed(2)+'%;--lane:'+n.string+'">'+n.fret+'</span>')).join('');
 const progress=flowEl('flowProgress');progress.value=Math.max(0,elapsed);progress.max=plan.duration;
 const current=plan.targets.find(t=>t.time>=elapsed-plan.window)||plan.targets.at(-1);flowText('flowBar',elapsed<0?'–':current.bar);
 if(elapsed<0)flowText('flowStatus','Vorzähler: '+Math.min(4,Math.ceil(-elapsed/plan.beat)));
 else flowText('flowStatus',run.audible?'Tonwiedergabe · Mitspielen':run.visual?'Lautlos mitspielen':'Mikrofon aktiv');
}
function flowRenderScore(run,elapsed=-Infinity){
 const s=flowStats(run.state);let streak=0;for(const [i,h] of run.state.hits.entries()){if(flowGrade(h)==='hit')streak++;else if(h||run.plan.targets[i].time+run.plan.window<elapsed)streak=0;else break;}
 flowText('flowScore',s.score);flowText('flowHits',s.hits+' / '+s.total);flowText('flowStreak',streak);
}
// Look-ahead scheduling shares the same audio clock as the scrolling notes.
function flowTrackSound(source){
 if(!source)return;
 flowSounds.add(source);const ended=source.onended;
 source.onended=()=>{try{ended?.call(source)}finally{flowSounds.delete(source)}};
}
function flowVolume(){const value=Number(flowEl('flowVolume')?.value);return Number.isFinite(value)&&value>=10&&value<=100?value/100:.8;}
function flowCountClick(ctx,when,accent,volume=.8){
 const source=ctx.createOscillator(),gain=ctx.createGain();
 source.frequency.value=accent?1050:720;gain.gain.setValueAtTime(.18*volume,when);
 gain.gain.exponentialRampToValueAtTime(.001,when+.06);
 source.connect(gain);gain.connect(ctx.destination);
 flowTrackSound(source);source.start(when);source.stop(when+.07);
}
function flowScheduleAudio(run,ctx){
 const now=ctx.currentTime,horizon=now+.35;
 while(run.nextCount<4){
  const i=run.nextCount,when=run.start+(i-4)*run.plan.beat;if(when>horizon)break;
  run.nextCount++;if(when>=now-.08)flowCountClick(ctx,Math.max(now,when),i===0,run.volume);
 }
 const targets=run.plan.targets;
 while(run.nextTone<targets.length){
  const target=targets[run.nextTone],when=run.start+target.time;if(when>horizon)break;
  run.nextTone++;if(when<now-.10)continue;
  const duration=Math.max(.08,Math.min(target.duration*.94,8));
  for(const n of target.notes)flowTrackSound(pluck(n.midi,Math.max(now,when),duration,ctx,.36*run.volume/Math.sqrt(target.notes.length)));
 }
}
// Separate, immediate reference-tone test: no microphone permission or timing loop.
async function flowTestAudio(){
 if(flowRun||flowStarting)return;
 stop();const token=++flowEpoch;flowStarting=true;flowControls(true);flowText('flowStatus','Ton wird gestartet …');
 try{
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)throw Error('Web Audio wird nicht unterstützt.');
  const ctx=new AC();flowCtx=ctx;await ctx.resume();
  if(token!==flowEpoch||page!=='flow'){ctx.close().catch(()=>{});return;}
  if(ctx.state&&ctx.state!=='running')throw Error('Audio blockiert – bitte erneut auf Ton testen tippen.');
  const when=ctx.currentTime+.03,volume=flowVolume(),osc=ctx.createOscillator(),gain=ctx.createGain();
  osc.frequency.value=440;gain.gain.setValueAtTime(.2*volume,when);gain.gain.exponentialRampToValueAtTime(.001,when+.4);osc.connect(gain);gain.connect(ctx.destination);
  flowTrackSound(osc);osc.start(when);osc.stop(when+.42);
  flowTrackSound(pluck(64,when+.55,.65,ctx,.36*volume));
  flowText('flowStatus','Tontest: Signalton + Gitarrenton');
  flowTestTimer=setTimeout(()=>{if(token===flowEpoch)flowStop('Tontest beendet · Ton gehört? Medienlautstärke prüfen, falls nicht.');},1500);
 }catch(e){if(token===flowEpoch)flowStop('Tontest: '+(e.message||'Audio-Fehler'));}
}
async function flowStart(){
 if(flowStarting||flowRun)return;
 const bpm=Number(flowEl('flowBpm').value),offset=Number(flowEl('flowOffset').value),mode=flowEl('flowMode').value,audible=mode==='sound',visual=mode!=='mic';
 if(!Number.isFinite(bpm)||bpm<25||bpm>200||!Number.isFinite(offset)||offset< -200||offset>300){flowText('flowStatus','Bitte gültiges Tempo und Latenz eingeben.');return;}
 let plan;try{plan=flowPlan(flowChart,bpm,Number(flowEl('flowFrom').value),Number(flowEl('flowTo').value))}catch(e){flowText('flowStatus',e.message);return;}
 stop();const token=++flowEpoch;flowStarting=true;flowControls(true);flowText('flowResult','');flowText('flowFeedback','Spiele an der Markierung.');flowText('flowScore','0');flowText('flowHits',visual?'–':'0');flowText('flowStreak',visual?'–':'0');
 const valid=()=>token===flowEpoch&&page==='flow';
 let ctx=null,stream=null;
 try{
  if(!visual){
   const AC=window.AudioContext||window.webkitAudioContext;
   if(!window.isSecureContext||!navigator.mediaDevices?.getUserMedia||!AC||typeof AudioWorkletNode==='undefined')throw Error('Mikrofonmodus benötigt HTTPS und einen aktuellen Browser. Mitspielmodus funktioniert ohne Mikrofon.');
   flowText('flowStatus','Warte auf Mikrofonfreigabe …');ctx=new AC();flowCtx=ctx;const resume=ctx.resume();resume.catch(()=>{});
   stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false,channelCount:1},video:false});
   if(!valid()){stream.getTracks().forEach(t=>t.stop());ctx.close().catch(()=>{});return;}
   flowStream=stream;await resume;await ctx.audioWorklet.addModule('./rhythm-worklet.js');
   if(!valid()){stream.getTracks().forEach(t=>t.stop());ctx.close().catch(()=>{});return;}
  }else if(audible){
   const AC=window.AudioContext||window.webkitAudioContext;if(!AC)throw Error('Dieser Browser unterstützt keine Tonwiedergabe.');
   ctx=new AC();flowCtx=ctx;await ctx.resume();
   if(valid()&&ctx.state&&ctx.state!=='running')throw Error('Audio blockiert. Bitte Ton testen.');
   if(!valid()){ctx.close().catch(()=>{});return;}
  }
  const clock=()=>ctx?ctx.currentTime:performance.now()/1000;
  const run={plan,state:rhythmMatchState(plan),visual,audible,volume:flowVolume(),start:clock()+4*plan.beat+.08,bpm,nextTone:0,nextCount:0};flowRun=run;flowStarting=false;
  if(!visual){
   flowSource=ctx.createMediaStreamSource(stream);flowNode=new AudioWorkletNode(ctx,'guitar-rhythm-onsets',{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[1],processorOptions:{capture:true}});flowGain=ctx.createGain();flowGain.gain.value=0;flowSource.connect(flowNode);flowNode.connect(flowGain);flowGain.connect(ctx.destination);
   flowNode.port.onmessage=e=>{if(!valid()||flowRun!==run)return;const d=e.data;
    if(d.type==='onset'){const time=d.time-run.start-offset/1000;if(time< -plan.window||time>plan.duration+plan.window)return;const r=rhythmMatchOnset(run.state,time,d.id);flowText('flowFeedback',r.type==='extra'?'Zusätzlicher Anschlag':(r.type==='good'?'Im Timing':r.type==='early'?'Zu früh':'Zu spät')+' · '+Math.round(r.error*1000)+' ms');}
    else if(d.type==='pitch'&&run.state.idToIndex.has(d.id)){const i=run.state.idToIndex.get(d.id);if(plan.targets[i].midi===null)return;const p=micDetectPitch(new Float32Array(d.buffer),d.rate);rhythmMatchPitch(run.state,d.id,p?micPitch(p.hz):null);const h=run.state.hits[i];flowText('flowFeedback',h.pitch==='correct'?'✓ '+h.heard+' · '+({good:'im Timing',early:'zu früh',late:'zu spät'})[h.status]:h.pitch==='wrong'?'Falscher Ton: '+h.heard+' · Ziel: '+micName(plan.targets[i].midi):'Tonhöhe nicht sicher erkannt.');}
    flowRenderScore(run,clock()-run.start);
   };
   stream.getAudioTracks().forEach(t=>t.addEventListener('ended',()=>{if(valid())flowStop('Mikrofonverbindung beendet.');}));
  }
  if(audible){
   const schedule=()=>{if(!valid()||flowRun!==run)return;try{flowScheduleAudio(run,ctx)}catch(e){flowStop('Tonwiedergabe fehlgeschlagen: '+e.message);}};
   schedule();if(valid())flowAudioTimer=setInterval(schedule,35);
  }
  const step=()=>{if(!valid()||flowRun!==run)return;const elapsed=clock()-run.start;if(audible){try{flowScheduleAudio(run,ctx)}catch(e){flowStop("Tonwiedergabe fehlgeschlagen: "+e.message);return;}}flowPaint(run,elapsed);if(!visual)flowRenderScore(run,elapsed);
   if(elapsed>=plan.duration+plan.window+.4){const s=flowStats(run.state);flowStop('Abgeschlossen.');flowEl('flowNotes').innerHTML='';flowText('flowFeedback',visual?'Mitspielrunde abgeschlossen.':'Ergebnis: '+s.hits+' von '+s.total+' Treffern · '+s.score+' Punkte');if(!visual){flowText('flowResult','Timing: '+s.good+'/'+s.total+' · Tonhöhe: '+(s.pitchTotal?s.correct+'/'+s.pitchTotal:'keine Einzeltöne')+' · Verpasst: '+s.missed+' · Extra: '+s.extra);gsSkillAdd({mode:'rhythm',correct:s.good,total:s.total,bpm});if(s.pitchTotal)gsSkillAdd({mode:'pitch',correct:s.correct,total:s.pitchTotal,bpm});}return;}
   flowFrame=requestAnimationFrame(step);
  };flowFrame=requestAnimationFrame(step);
 }catch(e){if(stream&&stream!==flowStream)stream.getTracks().forEach(t=>t.stop());if(ctx&&ctx!==flowCtx)ctx.close().catch(()=>{});if(valid())flowStop(e.name==='NotAllowedError'?'Mikrofonzugriff verweigert. Wähle ggf. Mit Ton.':e.message||'Audio-Fehler.');}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&(flowStarting||flowRun))flowStop('Wegen Tabwechsel beendet.');});
window.addEventListener('pagehide',()=>flowStop());
document.addEventListener('click',e=>{const b=e.target.closest('button[data-flow-lesson]');if(b)flowOpenLesson(b.dataset.flowLesson);});
