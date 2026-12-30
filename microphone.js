/* Guitar Studio 1.1 — local monophonic microphone analysis, no uploads or recording. */
'use strict';
const micNames=['C','Cis','D','Es','E','F','Fis','G','As','A','B','H'];
const micTunings={
 standard:{name:'Standard (E A D G H e)',notes:[40,45,50,55,59,64]},
 dropD:{name:'Drop D (D A D G H e)',notes:[38,45,50,55,59,64]},
 dadgad:{name:'DADGAD (D A D G A d)',notes:[38,45,50,55,57,62]},
 halfDown:{name:'Halbton tiefer',notes:[39,44,49,54,58,63]},
 openG:{name:'Open G (D G D G H d)',notes:[38,43,50,55,59,62]}
};
const micHz=(midi,a=440)=>a*2**((midi-69)/12);
const micName=m=>micNames[((m%12)+12)%12]+(Math.floor(m/12)-1);
function micPitch(hz,a=440){
 if(!Number.isFinite(hz)||hz<=0)return null;
 const value=69+12*Math.log2(hz/a),midi=Math.round(value);
 return {hz,midi,name:micName(midi),cents:(value-midi)*100};
}
// YIN-style cumulative mean normalized difference with a fixed comparison
// window, periodicity gate and parabolic interpolation. Decimation is averaged.
function micDetectPitch(input,sampleRate,minHz=52,maxHz=1600){
 if(!input||input.length<1024||!Number.isFinite(sampleRate)||sampleRate<8000)return null;
 const factor=Math.max(1,Math.floor(sampleRate/22050)),rate=sampleRate/factor,length=Math.floor(input.length/factor);
 const signal=new Float32Array(length);
 let mean=0;for(let i=0;i<length;i++){let x=0;for(let j=0;j<factor;j++)x+=input[i*factor+j];signal[i]=x/factor;mean+=signal[i]}mean/=length;
 let square=0;for(let i=0;i<length;i++){signal[i]-=mean;square+=signal[i]*signal[i]}
 const rms=Math.sqrt(square/length);if(rms<.003)return null;
 const maxTau=Math.min(Math.floor(rate/minHz),Math.floor(length/2)-1),minTau=Math.max(2,Math.floor(rate/maxHz)),window=length-maxTau-1;
 if(maxTau<=minTau||window<256)return null;
 const norm=new Float64Array(maxTau+1);norm[0]=1;let running=0,best=-1,bestVal=1;
 for(let tau=1;tau<=maxTau;tau++){
  let diff=0;for(let i=0;i<window;i++){const delta=signal[i]-signal[i+tau];diff+=delta*delta}
  running+=diff;norm[tau]=running>0?diff*tau/running:1;
  if(tau>=minTau&&norm[tau]<bestVal){bestVal=norm[tau];best=tau}
 }
 let chosen=-1;for(let tau=minTau;tau<maxTau;tau++){if(norm[tau]<.15){while(tau+1<=maxTau&&norm[tau+1]<norm[tau])tau++;chosen=tau;break}}
 if(chosen<0&&bestVal<.18)chosen=best;
 if(chosen<=0||norm[chosen]>.25)return null;
 let period=chosen;
 if(chosen>1&&chosen<maxTau){const left=norm[chosen-1],center=norm[chosen],right=norm[chosen+1],den=2*(2*center-left-right);if(Math.abs(den)>1e-12)period+=Math.max(-.5,Math.min(.5,(right-left)/den))}
 const hz=rate/period;
 if(!Number.isFinite(hz)||hz<minHz*.98||hz>maxHz*1.02)return null;
 return {hz,rms,confidence:1-norm[chosen]};
}
function micTuningTarget(hz,tuning,selected,a){
 if(selected==='chromatic'){const m=micPitch(hz,a);return {...m,target:m.midi,targetName:m.name,targetHz:micHz(m.midi,a),string:null}}
 const notes=tuning.notes;
 let index=selected==='auto'?notes.reduce((best,n,i)=>Math.abs(1200*Math.log2(hz/micHz(n,a)))<Math.abs(1200*Math.log2(hz/micHz(notes[best],a)))?i:best,0):Number(selected);
 if(!Number.isInteger(index)||index<0||index>=notes.length)index=0;
 const target=notes[index],freq=micHz(target,a);
 return {...micPitch(hz,a),cents:1200*Math.log2(hz/freq),target,targetName:micName(target),targetHz:freq,string:6-index};
}
function micPositions(midi,tuning,max=24){return tuning.notes.flatMap((open,i)=>{const fret=midi-open;return Number.isInteger(fret)&&fret>=0&&fret<=max?[{string:6-i,fret}]:[]})}
function micLessonTargets(lesson){
 const targets=[];let skipped=0;
 if(!lesson)return {targets,skipped};
 for(let bi=0;bi<lesson.bars.length;bi++)for(let j=0;j<lesson.bars[bi].length;j++){
  const raw=lesson.bars[bi][j],notes=typeof raw?.duration==='number'?raw.notes:Array.isArray(raw)?raw:[raw];
  if(notes.length!==1){skipped++;continue}
  const n=notes[0];if(n&&Number.isInteger(n.m)&&n.s>=1&&n.s<=6)targets.push({midi:n.m,string:n.s,fret:n.f,bar:bi+1,event:j+1});
 }
 return {targets,skipped};
}
function micPracticeState(){return {candidate:null,since:0,lastSignal:null,locked:null,wrongMarked:false}}
function micPracticeCheck(state,pitch,target,now,tolerance=35){
 if(!pitch){
  if(state.lastSignal===null||now-state.lastSignal>=170){state.candidate=null;state.locked=null;state.wrongMarked=false}
  return {type:'wait'};
 }
 // A sufficiently long silent gap or a different stable pitch allows a new attack.
 if(state.lastSignal!==null&&now-state.lastSignal>=220){state.candidate=null;state.locked=null;state.wrongMarked=false}
 state.lastSignal=now;
 if(state.candidate!==pitch.midi){state.candidate=pitch.midi;state.since=now;state.wrongMarked=false}
 if(now-state.since<180)return {type:'hold'};
 if(state.locked!==null&&state.locked!==pitch.midi)state.locked=null;
 if(state.locked===pitch.midi)return {type:'release'};
 if(pitch.midi===target.midi){
  if(Math.abs(pitch.cents)>tolerance)return {type:'detuned'};
  state.locked=pitch.midi;state.wrongMarked=false;return {type:'correct'};
 }
 if(state.wrongMarked)return {type:'wrongHeld'};
 state.wrongMarked=true;return {type:'wrong'};
}
let micPrefs=null,micPendingLesson=null,micSession=null,micStream=null,micContext=null,micSource=null,micAnalyser=null,micFrame=0,micEpoch=0,micStarting=false,micActive=false,micReadings=[],micLastTime=0,micLastSignal=0,micIgnoreUntil=0,micDisplayedMidi=null;
function micPrefsLoad(){const p=storage.get('micPrefs',{});return {mode:['tuner','detect','practice'].includes(p.mode)?p.mode:'tuner',tuning:micTunings[p.tuning]?p.tuning:'standard',target:['auto','chromatic','0','1','2','3','4','5'].includes(p.target)?p.target:'auto',a:Number.isInteger(p.a)&&p.a>=430&&p.a<=450?p.a:440,frets:[12,19,24].includes(p.frets)?p.frets:24,practice:p.practice==='lesson'?'lesson':'random',lesson:typeof p.lesson==='string'?p.lesson:'g05'};}
function micPrefsSave(){storage.set('micPrefs',micPrefs)}
function micEl(id){return document.getElementById(id)}
function micText(id,value){const e=micEl(id);if(e)e.textContent=value}
function micStatus(msg,error=false){const e=micEl('micStatus');if(e){e.textContent=msg;e.className='mic-status'+(error?' mic-error':'')}}
function micButtons(){const a=micEl('micStart'),b=micEl('micStop');if(a)a.disabled=micStarting||micActive;if(b)b.disabled=!micStarting&&!micActive}
function micResetSignal(){micReadings=[];micDisplayedMidi=null;micLastSignal=0;if(micSession)micSession.state=micPracticeState()}
function micCloseResources(){
 if(micFrame)cancelAnimationFrame(micFrame);micFrame=0;
 if(micSource)try{micSource.disconnect()}catch{}
 if(micAnalyser)try{micAnalyser.disconnect()}catch{}
 if(micStream)for(const track of micStream.getTracks())try{track.stop()}catch{}
 if(micContext)try{micContext.close().catch(()=>{})}catch{}
 micStream=micContext=micSource=micAnalyser=null;
}
function micStop(message='Mikrofon ist ausgeschaltet.'){
 micEpoch++;micStarting=false;micActive=false;micCloseResources();micResetSignal();micButtons();
 if(page==='mic'){micStatus(message);micClearDisplay()}
}
function micClearDisplay(){
 micText('micNote','–');micText('micHz','– Hz');micText('micCents','– Cent');micText('micDirection','Spiele einen einzelnen Ton.');micText('micConfidence','–');
 const needle=micEl('micNeedle'),meter=micEl('micMeter');if(needle)needle.style.left='50%';if(meter)meter.dataset.state='idle';
 if(micEl('micDetectedPositions'))micEl('micDetectedPositions').innerHTML='<p class="small">Spiele einen Ton, um seine möglichen Griffpositionen anzuzeigen.</p>';
 micDisplayedMidi=null;
}
async function micStart(){
 if(micActive||micStarting)return;
 if(!window.isSecureContext||!navigator.mediaDevices?.getUserMedia){micStatus('Mikrofonzugriff braucht HTTPS (GitHub Pages) oder localhost und einen unterstützten Browser.',true);return}
 const AC=window.AudioContext||window.webkitAudioContext;if(!AC){micStatus('Web Audio wird von diesem Browser nicht unterstützt.',true);return}
 stop();const token=++micEpoch;micStarting=true;micButtons();micStatus('Warte auf Mikrofonfreigabe …');
 let localContext=null,localStream=null;
 try{
  localContext=new AC();micContext=localContext;
  // Request permission from the explicit button gesture; activate Web Audio immediately.
  const resume=localContext.resume();resume.catch(()=>{});
  localStream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false,channelCount:1},video:false});
  if(token!==micEpoch||page!=='mic'){localStream.getTracks().forEach(t=>t.stop());localContext.close().catch(()=>{});return}
  micStream=localStream;await resume;
  if(token!==micEpoch||page!=='mic'){localStream.getTracks().forEach(t=>t.stop());localContext.close().catch(()=>{});return}
  micSource=localContext.createMediaStreamSource(localStream);micAnalyser=localContext.createAnalyser();
  micAnalyser.fftSize=localContext.sampleRate>96000?16384:localContext.sampleRate>48000?8192:4096;micAnalyser.smoothingTimeConstant=0;micSource.connect(micAnalyser);
  // No connection to destination: no live monitoring, recording or upload.
  micStarting=false;micActive=true;micLastTime=0;micResetSignal();micButtons();micStatus('Mikrofon aktiv · Spiele einen einzelnen Ton.');
  const samples=new Float32Array(micAnalyser.fftSize);
  const tick=now=>{if(token!==micEpoch||!micActive)return;micFrame=requestAnimationFrame(tick);if(now-micLastTime<80)return;micLastTime=now;try{micAnalyser.getFloatTimeDomainData(samples);const detected=now<micIgnoreUntil?null:micDetectPitch(samples,localContext.sampleRate);micUpdate(detected,now)}catch(e){micStop('Tonanalyse beendet: '+e.message)}};
  micFrame=requestAnimationFrame(tick);
  localStream.getAudioTracks().forEach(t=>t.addEventListener('ended',()=>{if(token===micEpoch)micStop('Mikrofonverbindung beendet.')}))
 }catch(e){
  if(localStream)localStream.getTracks().forEach(t=>t.stop());if(localContext)try{localContext.close().catch(()=>{})}catch{}
  if(token!==micEpoch)return;micStarting=false;micActive=false;micCloseResources();micButtons();
  const msg=e.name==='NotAllowedError'?'Mikrofonzugriff verweigert. Erlaube ihn in den Website-Einstellungen und versuche es erneut.':e.name==='NotFoundError'?'Kein Mikrofon gefunden. Prüfe den Anschluss oder wähle ein Eingabegerät im Browser.':e.name==='NotReadableError'?'Das Mikrofon ist nicht verfügbar oder wird bereits verwendet.':'Mikrofon konnte nicht gestartet werden: '+(e.message||e);
  micStatus(msg,true)
 }
}
function micRandomTargets(tuning,count=12){
 const pool=[];for(let i=0;i<6;i++)for(let f=0;f<=5;f++)pool.push({midi:tuning.notes[i]+f,string:6-i,fret:f});
 const targets=[];while(targets.length<count){const t=pool[Math.floor(Math.random()*pool.length)];if(!targets.length||targets.at(-1).midi!==t.midi)targets.push(t)}return targets;
}
function micNewSession(){
 let lesson=all.find(l=>l.id===micPrefs.lesson);if(micPrefs.practice==='lesson'&&(!lesson||!micLessonTargets(lesson).targets.length)){lesson=all.find(l=>micLessonTargets(l).targets.length>0);if(lesson)micPrefs.lesson=lesson.id}const data=micPrefs.practice==='lesson'?micLessonTargets(lesson):{targets:micRandomTargets(micTunings[micPrefs.tuning]),skipped:0};
 micSession={targets:data.targets,skipped:data.skipped,index:0,correct:0,wrong:0,skips:0,state:micPracticeState(),finished:false};
 micResetSignal();
}
function micPracticeRender(){
 const target=micSession?.targets[micSession.index],title=micEl('micTarget');if(!title)return;
 if(!target){title.innerHTML='<strong>'+(micSession?.finished?'Geschafft!':'Keine Einzeltöne in dieser Lektion')+'</strong><small>'+(micSession?.finished?'Training beendet. Starte eine neue Runde.':'Wähle eine Lektion mit einzelnen Noten.')+'</small>';micEl('micSkip').disabled=true;micEl('micHear').disabled=true}
 else{title.innerHTML='<strong>'+micName(target.midi)+'</strong><small>'+target.string+'. Saite · Bund '+target.fret+(target.bar?' · Takt '+target.bar+' · Gruppe '+target.event:'')+'</small>';micEl('micSkip').disabled=false;micEl('micHear').disabled=false}
 micText('micRound',micSession?Math.min(micSession.index+1,micSession.targets.length)+' / '+micSession.targets.length:'0 / 0');micText('micCorrect',String(micSession?.correct||0));micText('micWrong',String(micSession?.wrong||0));micText('micSkipped',String(micSession?.skips||0));const progress=micEl('micTrainingProgress');if(progress){progress.max=Math.max(1,micSession?.targets.length||0);progress.value=micSession?.index||0}
 micText('micPracticeNote',micPrefs.practice==='lesson'?'Einzeltöne in notierter Reihenfolge · '+(micSession?.skipped||0)+' Pausen/Akkordgruppen übersprungen. Standardstimmung.':'12 zufällige Einzeltöne in der offenen und ersten Lage (Bund 0–5).')
}
function micAdvance(skip=false){
 if(!micSession||micSession.finished||!micSession.targets[micSession.index])return;
 if(skip){micSession.skips++;micSession.state=micPracticeState();if(micReadings.length){const p=micPitch(micReadings.at(-1),micPrefs.a);micSession.state.locked=p?.midi??null}}
 else micSession.correct++;
 micSession.index++;if(micSession.index>=micSession.targets.length)micSession.finished=true;
 micPracticeRender();if(micSession.finished){if(typeof gsSkillAdd==='function')gsSkillAdd({mode:'pitch',correct:micSession.correct,total:micSession.correct+micSession.wrong+micSession.skips});micText('micFeedback','Training abgeschlossen. '+micSession.correct+' richtige Töne.');micEl('micFeedback').dataset.state='good'}
}
function micRenderPositions(midi){
 const e=micEl('micDetectedPositions');if(!e)return;const positions=micPositions(midi,micTunings[micPrefs.tuning],micPrefs.frets);
 e.innerHTML=positions.length?'<div class="mic-position-grid">'+positions.map(p=>'<span><strong>Saite '+p.string+'</strong><small>Bund '+p.fret+'</small></span>').join('')+'</div><p class="small">Mögliche Positionen desselben Tons in der gewählten Stimmung. Das Mikrofon erkennt die Tonhöhe, nicht die tatsächliche Saite.</p>':'<p class="small">Dieser Ton liegt außerhalb des eingestellten Griffbrettumfangs.</p>';
}
function micUpdate(detected,now){
 if(!detected){
  if(micPrefs.mode==='practice'&&micSession){micPracticeCheck(micSession.state,null,null,now);if(!micSession.finished&&now-micLastSignal>300){micText('micFeedback','Spiele den angezeigten Zielton.');const f=micEl('micFeedback');if(f)f.dataset.state=''}}
  if(now-micLastSignal>300){micReadings=[];if(micDisplayedMidi!==null||micEl('micNote')?.textContent!=='–')micClearDisplay()}
  return
 }
 const raw=micPitch(detected.hz,micPrefs.a);if(!raw)return;
 if(micReadings.length&&Math.abs(12*Math.log2(detected.hz/micReadings.at(-1)))>.65)micReadings=[];
 micReadings.push(detected.hz);if(micReadings.length>3)micReadings.shift();
 const sorted=micReadings.slice().sort((a,b)=>a-b),hz=sorted[Math.floor(sorted.length/2)],pitch=micPitch(hz,micPrefs.a);micLastSignal=now;
 const target=micPrefs.mode==='tuner'?micTuningTarget(hz,micTunings[micPrefs.tuning],micPrefs.target,micPrefs.a):pitch;
 const cents=target.cents,sign=cents>0?'+':'',inTune=Math.abs(cents)<=5;
 micText('micNote',pitch.name);micText('micHz',hz.toFixed(1)+' Hz');micText('micCents',sign+cents.toFixed(1)+' Cent');micText('micConfidence',Math.round(detected.confidence*100)+' % Periodizität');
 const needle=micEl('micNeedle'),meter=micEl('micMeter');if(needle)needle.style.left=(50+Math.max(-50,Math.min(50,cents)))+'%';if(meter)meter.dataset.state=inTune?'good':cents<0?'low':'high';
 const targetInfo=micPrefs.mode==='tuner'&&target.string!==null?'Ziel: '+target.targetName+' · Saite '+target.string+' · '+target.targetHz.toFixed(1)+' Hz · ':'';
 micText('micDirection',targetInfo+(inTune?'In Stimmung':cents<0?'Zu tief':'Zu hoch'));
 if(micPrefs.mode==='detect'&&micDisplayedMidi!==pitch.midi)micRenderPositions(pitch.midi);micDisplayedMidi=pitch.midi;
 if(micPrefs.mode==='practice'&&micSession&&!micSession.finished){
  const wanted=micSession.targets[micSession.index];if(!wanted)return;
  const r=micPracticeCheck(micSession.state,pitch,wanted,now),feedback=micEl('micFeedback');
  const msg={wait:'Spiele den Zielton.',hold:'Ton wird geprüft …',release:'Nächsten Ton neu anschlagen.',detuned:'Richtiger Ton, aber verstimmt. Spiele möglichst innerhalb ±35 Cent.',wrong:'Erkannt: '+pitch.name+' · Ziel: '+micName(wanted.midi),wrongHeld:'Erkannt: '+pitch.name+' · Ziel: '+micName(wanted.midi),correct:'✓ Richtig! Nächster Ton.'};
  feedback.textContent=msg[r.type];feedback.dataset.state=r.type==='correct'?'good':['wrong','wrongHeld'].includes(r.type)?'bad':'';
  if(r.type==='wrong'){micSession.wrong++;micPracticeRender()}else if(r.type==='correct')micAdvance();
 }
}
function micReference(){
 const t=micSession?.targets[micSession.index];if(!t)return;
 micIgnoreUntil=performance.now()+1800;micResetSignal();stop();const token=playToken;context().then(()=>{if(page==='mic'&&token===playToken)pluck(t.midi+12*Math.log2(micPrefs.a/440),audio.currentTime,1.1)}).catch(()=>{});
}
function microphonePage(){
 micPrefs=micPrefsLoad();if(micPendingLesson){micPrefs.mode='practice';micPrefs.practice='lesson';micPrefs.lesson=micPendingLesson;micPrefs.tuning='standard';micPendingLesson=null}if(micPrefs.mode==='practice'&&micPrefs.practice==='lesson')micPrefs.tuning='standard';
 micNewSession();micRenderPage();
}
function micRenderPage(){
 const p=micPrefs,isTuner=p.mode==='tuner',isDetect=p.mode==='detect',isPractice=p.mode==='practice';
 const tuning=micTunings[p.tuning];
 const lessons=all.filter(l=>micLessonTargets(l).targets.length>0);
 const choose=(value,selected)=>value===selected?'selected':'';
 $('#content').innerHTML='<div class="eyebrow">Spielen & hören</div><h1>Stimmgerät &amp; Tonerkennung</h1><div class="panel mic-main"><div class="mic-mode">'+[['tuner','Stimmgerät'],['detect','Tonerkennung'],['practice','Mitspieltrainer']].map(([m,label])=>'<button data-mic-mode="'+m+'" class="'+(p.mode===m?'active':'')+'" aria-pressed="'+(p.mode===m)+'">'+label+'</button>').join('')+'</div><div class="mic-settings"><label>Stimmung<select id="micTuning" '+(isPractice&&p.practice==='lesson'?'disabled':'')+'>'+Object.entries(micTunings).map(([v,t])=>'<option value="'+v+'" '+choose(v,p.tuning)+'>'+esc(t.name)+'</option>').join('')+'</select></label><label>Referenz A4 (Hz)<input type="number" id="micReferenceA" min="430" max="450" value="'+p.a+'"></label>'+(isDetect?'<label>Griffbrett<select id="micFrets">'+[12,19,24].map(f=>'<option value="'+f+'" '+choose(f,p.frets)+'>'+f+' Bünde</option>').join('')+'</select></label>':'')+'</div>'+(isTuner?'<div class="mic-string-grid"><button data-mic-target="chromatic" class="'+(p.target==='chromatic'?'active':'')+'">Chromatisch</button><button data-mic-target="auto" class="'+(p.target==='auto'?'active':'')+'">Automatische Saite</button>'+tuning.notes.map((m,i)=>'<button data-mic-target="'+i+'" class="'+(p.target===String(i)?'active':'')+'"><strong>'+micName(m)+'</strong><small>Saite '+(6-i)+'</small></button>').join('')+'</div>':'')+'<div class="mic-readout"><div class="mic-pitch"><div id="micNote">–</div><div id="micHz">– Hz</div></div><div class="mic-meter" id="micMeter" data-state="idle"><div class="mic-meter-track"><i></i><div id="micNeedle"></div></div><div class="mic-meter-labels"><span>−50</span><span>−25</span><span>0</span><span>+25</span><span>+50</span></div></div><strong id="micCents">– Cent</strong><p id="micDirection">Spiele einen einzelnen Ton.</p><small id="micConfidence">–</small></div><div class="mic-actions"><button class="primary" id="micStart">Mikrofon starten</button><button id="micStop" disabled>■ Mikrofon stoppen</button></div><div class="mic-status" id="micStatus" role="status">Mikrofon ist ausgeschaltet.</div><p class="small">Nur Einzeltöne. Spiele in ruhiger Umgebung möglichst nahe am Mikrofon. Erteile die Freigabe erst, wenn du beginnen möchtest. Die Analyse läuft lokal, ohne Aufnahme oder Übertragung.</p></div>'+(isDetect?'<div class="panel"><h2>Mögliche Griffpositionen</h2><div id="micDetectedPositions"><p class="small">Spiele einen Ton, um seine möglichen Griffpositionen anzuzeigen.</p></div></div>':'')+(isPractice?'<div class="panel mic-practice"><h2>Mitspieltrainer</h2><div class="mic-settings"><label>Übung<select id="micPracticeType"><option value="random" '+choose('random',p.practice)+'>Zufällige Einzeltöne</option><option value="lesson" '+choose('lesson',p.practice)+'>Einzeltöne einer Lektion</option></select></label>'+(p.practice==='lesson'?'<label>Lektion<select id="micLesson">'+lessons.map(l=>'<option value="'+l.id+'" '+choose(l.id,p.lesson)+'>'+esc(l.name)+'</option>').join('')+'</select></label>':'')+'</div><p class="small" id="micPracticeNote"></p><div class="mic-target" id="micTarget"></div><div class="mic-practice-controls"><button id="micHear">♪ Zielton hören</button><button id="micSkip">Überspringen →</button><button id="micRestart">Neue Runde</button></div><p id="micFeedback" class="mic-feedback" role="status">Spiele den Zielton und halte ihn kurz.</p><progress id="micTrainingProgress" max="1" value="0"></progress><div class="mic-stats"><div><strong id="micRound">0 / 0</strong><small>Notengruppe</small></div><div><strong id="micCorrect">0</strong><small>Richtig</small></div><div><strong id="micWrong">0</strong><small>Andere Töne</small></div><div><strong id="micSkipped">0</strong><small>Übersprungen</small></div></div><p class="small">Geprüft wird die exakte Tonhöhe einschließlich Oktave (±35 Cent). Griffposition und Anschlagtechnik kann das Mikrofon nicht unterscheiden. Der Trainer wartet auf einen richtig gespielten Ton; er bewertet noch keinen Rhythmus.</p></div>':'')+'<div class="panel"><h3>Stimmen nach Gehör</h3><button data-page="tools">Referenztöne & Metronom →</button></div>';
 micEl('micStart').onclick=micStart;micEl('micStop').onclick=()=>micStop();
 micEl('micTuning').onchange=e=>{p.tuning=e.target.value;micPrefsSave();micNewSession();micRenderPage()};
 micEl('micReferenceA').onchange=e=>{const a=Number(e.target.value);p.a=Number.isInteger(a)&&a>=430&&a<=450?a:440;e.target.value=p.a;micPrefsSave();micResetSignal()};
 if(isDetect)micEl('micFrets').onchange=e=>{p.frets=Number(e.target.value);micPrefsSave();micDisplayedMidi=null};
 if(isPractice){
  micEl('micPracticeType').onchange=e=>{p.practice=e.target.value;if(p.practice==='lesson')p.tuning='standard';micPrefsSave();micNewSession();micRenderPage()};
  if(micEl('micLesson'))micEl('micLesson').onchange=e=>{p.lesson=e.target.value;micPrefsSave();micNewSession();micPracticeRender()};
  micEl('micHear').onclick=micReference;micEl('micSkip').onclick=()=>micAdvance(true);micEl('micRestart').onclick=()=>{micNewSession();micPracticeRender();micText('micFeedback','Neue Runde: Spiele den Zielton.');micEl('micFeedback').dataset.state=''};
  micPracticeRender()
 }
 micButtons();if(micActive)micStatus('Mikrofon aktiv · Spiele einen einzelnen Ton.');if(micStarting)micStatus('Warte auf Mikrofonfreigabe …');micClearDisplay()
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.micLesson){micPendingLesson=b.dataset.micLesson;go('mic');return}
 if(page!=='mic'||!micPrefs)return;
 if(b.dataset.micMode){micPrefs.mode=b.dataset.micMode;if(micPrefs.mode==='practice'&&micPrefs.practice==='lesson')micPrefs.tuning='standard';micPrefsSave();micNewSession();micRenderPage()}
 if(b.dataset.micTarget!==undefined){micPrefs.target=b.dataset.micTarget;micPrefsSave();micResetSignal();micRenderPage()}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&(micActive||micStarting))micStop('Mikrofon wegen Tabwechsel ausgeschaltet.')});
window.addEventListener('pagehide',()=>{if(micActive||micStarting)micStop()});
