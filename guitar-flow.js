/* Guitar Flow — scrolling tablature and local onset/pitch scoring. */
'use strict';
const flowStandard=[64,59,55,50,45,40];
function flowLessonChart(lesson){
 const events=[],bars=[];let beat=0;
 for(const [bar,b] of lesson.bars.entries()){bars.push({bar:bar+1,beat});for(const raw of b){
  const e=typeof raw?.duration==='number'?raw:{duration:1,notes:Array.isArray(raw)?raw:[raw]};
  if(!Number.isFinite(e.duration)||e.duration<=0)throw Error('Ungültiger Notenwert.');
  const notes=e.notes.map(n=>({string:n.s,fret:n.f,midi:n.m,...(n.r?{right:n.r}:{}),...(n.l?{finger:n.l}:{})}));
  if(notes.length)events.push({beat,bar:bar+1,notes,duration:e.duration});
  beat+=e.duration;
 }}
 return {bars,id:lesson.id,title:lesson.name,bpm:lesson.bpm,tuning:flowStandard,events,duration:beat};
}
function flowNoteTechnique(n,b){
 if(n.isDead)return 'X';
 if(n.hasBend)return 'B';
 if(n.vibrato>0)return 'V';
 if(n.slideInType>0||n.slideOutType>0)return 'S';
 if(n.isHammerPullDestination)return 'H/P';
 if(n.harmonicType>0)return 'Harm';
 if(n.isPalmMute||b.isPalmMute)return 'PM';
 return b.graceType>0?'gr':'';
}
function flowScoreChart(score,instrument,first,last,title,smart=null){
 const {staff,tuning,capo=0}=instrument;
 if(tuning.length!==6)throw Error('Guitar Flow unterstützt derzeit sechs Saiten.');
 const events=[],bars=[],noteOrigins=new Map();let offset=0,graces=0,skipped=0,techniques=0;
 for(let i=first;i<=last;i++){
  const bar=staff.bars[i],master=score.masterBars[i];bars.push({bar:i+1,beat:offset});
  if(!bar||!master)throw Error('Taktbereich ungültig.');
  let barEnd=0;
  for(const voice of bar.voices||[]){
   let cursor=0;
   for(const b of voice.beats||[]){
    const duration=b.playbackDuration/960;
    if(!Number.isFinite(duration)||duration<0){skipped++;continue;}
    const relative=Number.isFinite(b.playbackStart)?b.playbackStart/960:cursor;
    const displayed=Number.isFinite(b.displayStart)?b.displayStart/960:relative;
    const writtenDuration=Number.isFinite(b.displayDuration)&&b.displayDuration>0?b.displayDuration/960:duration;
    cursor=relative+duration;barEnd=Math.max(barEnd,cursor,displayed+writtenDuration);
    if(b.isRest||b.isEmpty)continue;
    const ornament=b.graceType>0,notes=[];
    for(const n of b.notes||[]){
     if(n.isTieDestination){
      // A tie extends the originating note; it is not a second attack.
      const origin=noteOrigins.get(n.tieOrigin);
      if(origin){origin.note.duration=Math.max(origin.note.duration??origin.duration,offset+relative+Math.max(.03125,duration)-origin.time);origin.note.notatedDuration=Math.max(origin.note.notatedDuration??origin.notatedDuration,offset+displayed+Math.max(.03125,writtenDuration)-origin.notatedTime);noteOrigins.set(n,origin);}
      continue;
     }
     if(n.isPercussion){skipped++;continue;}
     const alternative=smart?.map.get(n);
     const pos=repFretPositions(instrument,[{...b,notes:[n]}]).positions;
     const p=alternative?{row:alternative.string-1,fret:alternative.fret,midi:alternative.midi}:pos.sort((a,b)=>a.fret-b.fret||a.row-b.row)[0];
     if(!p){skipped++;continue;}
     const technique=flowNoteTechnique(n,b);
     if(technique&&technique!=='gr')techniques++;
     const note={string:p.row+1,fret:n.isDead?'×':p.fret,midi:n.isDead?null:p.midi,...(technique?{technique}:{}),...(technique==='B'&&n.bendPoints?.length?{bend:n.bendPoints.map(p=>({offset:p.offset,value:p.value}))}:{}),...(alternative&&smart.showFingers!==false?{finger:alternative.displayFinger??alternative.finger}:{}),...(ornament?{ornament:true}:{})};
     notes.push(note);noteOrigins.set(n,{note,time:offset+relative,notatedTime:offset+displayed,duration:Math.max(.03125,duration),notatedDuration:Math.max(.03125,writtenDuration)});
    }
    if(notes.length){if(ornament)graces++;events.push({beat:offset+relative,notatedBeat:offset+displayed,bar:i+1,notes,duration:Math.max(.03125,duration),notatedDuration:Math.max(.03125,writtenDuration),ornament,...(smart?.byBeat?.get(b)?.prepare?.length?{prepare:smart.byBeat.get(b).prepare.map(p=>({string:p.string,fret:p.fret,finger:p.finger}))}:{})});}
   }
  }
  const length=Number(master.timeSignatureNumerator)*4/Number(master.timeSignatureDenominator);
  offset+=Math.max(barEnd,Number.isFinite(length)&&length>0?length:0);
 }
 events.sort((a,b)=>a.beat-b.beat);
 return {bars,id:null,title,bpm:score.tempo||60,tuning:tuning.map(n=>n+capo),events,duration:offset,imported:true,graces,skipped,techniques,...(smart?{smart:true}:{})};
}
function flowPlan(chart,bpm,first=1,last=Infinity,simplify=false){
 const chosen=chart.events.filter(e=>e.bar>=first&&e.bar<=last&&(!simplify||!e.ornament)).map(e=>({...e,beat:simplify?(e.notatedBeat??e.beat):e.beat,duration:simplify?(e.notatedDuration??e.duration):e.duration})).sort((a,b)=>a.beat-b.beat);
 if(!chosen.length)throw Error('Keine spielbaren Noten in diesem Bereich.');
 const beat=60/bpm,base=Math.min(chart.bars.find(b=>b.bar===first)?.beat??0,chosen[0].beat);
 const after=chart.bars.find(e=>e.bar>last);
 const duration=Math.max((after?.beat??chart.duration)-base,chosen.at(-1).beat-base+.25)*beat;
 const targets=[];
 for(const e of chosen){
  const time=(e.beat-base)*beat,previous=targets.at(-1),notes=e.notes.map(n=>{
   const value=simplify?(n.notatedDuration??n.duration??e.duration):(n.duration??e.duration);
   const length=Math.max(.03125,Number.isFinite(value)&&value>0?value:1)*beat;
   return {...n,duration:Math.max(.001,Math.min(length,duration-time))};
  });
  const held=Math.max(...notes.map(n=>n.duration));
  if(previous&&Math.abs(previous.time-time)<.00001){
   for(const n of notes){const old=previous.notes.find(x=>x.string===n.string&&x.fret===n.fret&&x.midi===n.midi);if(old)old.duration=Math.max(old.duration,n.duration);else previous.notes.push(n);}
   previous.duration=Math.max(previous.duration,held);if(e.prepare?.length)previous.prepare=e.prepare;
   previous.midi=previous.notes.length===1?previous.notes[0].midi:null;
  }else targets.push({time,bar:e.bar,notes,duration:held,prepare:e.prepare,midi:notes.length===1?notes[0].midi:null});
 }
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
 for(const id of ['flowSelect','flowBpm','flowFrom','flowTo','flowMode','flowOffset','flowStart','flowTest','flowVolume','flowEffect','proRepeat','proGoal','proSpeed','proBass','proTreble','proFx','proFingers']){const el=flowEl(id);if(el)el.disabled=running;}
 if(flowEl('flowStop'))flowEl('flowStop').disabled=!running;
}
function flowStop(message='Bereit.'){
 if(typeof proCancelRepeat==='function')proCancelRepeat();
 flowEpoch++;flowStarting=false;flowRun=null;
 if(flowFrame)cancelAnimationFrame(flowFrame);flowFrame=0;
 if(flowAudioTimer)clearInterval(flowAudioTimer);flowAudioTimer=0;if(flowTestTimer)clearTimeout(flowTestTimer);flowTestTimer=0;
 for(const source of flowSounds){try{source.stop()}catch{}}flowSounds.clear();
 if(flowNode)flowNode.port.onmessage=null;
 for(const n of [flowNode,flowSource,flowGain])try{n?.disconnect()}catch{}
 for(const t of flowStream?.getTracks()||[])try{t.stop()}catch{}
 if(flowCtx)try{flowCtx.close().catch(()=>{})}catch{}
 flowCtx=flowStream=flowNode=flowSource=flowGain=null;
 flowControls(false);const skip=flowEl('proStepSkip');if(skip)skip.hidden=true;flowText('flowStatus',message);
}
function flowOpenExam(lesson){flowImported={...flowLessonChart(lesson),id:null,title:lesson.name,exam:true};flowPending="imported";go("flow");}
function flowOpenLesson(id){flowPending=id;go('flow');}
function flowOpenScore(score,instrument,first,last,title,smart=null){
 try{flowImported=flowScoreChart(score,instrument,first,last,title+(smart?' · Smart Fingering':''),smart);if(!flowImported.events.length)throw Error('Keine spielbaren Noten.');flowPending='imported';go('flow');}
 catch(e){repMessage('Guitar Flow: '+e.message,true);}
}
function flowPage(){
 const source=flowPending||storage.get('flowLesson','g05');flowPending=null;
 const options=courses.map(c=>'<optgroup label="'+esc(c.name)+'">'+c.lessons.map(l=>'<option value="'+esc(l.id)+'">'+esc(l.name)+'</option>').join('')+'</optgroup>').join('');
 flowEl('content').innerHTML='<div class="row space"><h1>Guitar Flow <small class="flow-version">3.9</small></h1><button data-page="repertoire">Repertoire →</button><button data-page="exam">Leistungsabzeichen →</button></div><div class="panel flow-panel"><div class="flow-config"><label>Übung<select id="flowSelect">'+options+(flowImported?'<optgroup label="Eigene Übung / Repertoire"><option value="imported">'+esc(flowImported.title)+'</option></optgroup>':'')+'</select></label><label>Tempo (BPM)<input id="flowBpm" type="number" min="25" max="200"></label><label>Von Takt<select id="flowFrom"></select></label><label>Bis Takt<select id="flowTo"></select></label><label>Modus<select id="flowMode"><option value="sound">Mit Ton · ohne Mikrofon</option><option value="mic">Mikrofon · ohne Referenzton</option><option value="step">Schrittmodus · Mikrofon</option><option value="visual">Lautlos mitspielen</option></select></label><label>Gitarrenklang<select id="flowEffect"><option value="nylon">Klassik · Nylon</option><option value="steel">Akustik · Stahl</option><option value="clean">E-Gitarre · Clean</option><option value="drive">Crunch / Overdrive</option><option value="delay">Lead / Delay</option><option value="hall">Clean / Hall</option></select></label><label>Latenz (ms)<input id="flowOffset" type="number" min="-200" max="300" step="10" value="0"></label></div><div class="flow-transport row"><button id="flowStart" class="primary">▶ Start</button><button id="flowStop" disabled>■ Stopp</button><button id="flowTest" type="button">🔊 Ton testen</button><label class="flow-volume">Lautstärke <strong id="flowVolumeLabel">80 %</strong><input id="flowVolume" type="range" min="10" max="100" step="5" value="80"></label><span id="flowStatus" role="status">Bereit.</span></div>' +(typeof proFlowMarkup==='function'?proFlowMarkup():'')+'<div class="flow-hud"><div><small>Punkte</small><strong id="flowScore">0</strong></div><div><small>Treffer</small><strong id="flowHits">0</strong></div><div><small>Takt</small><strong id="flowBar">–</strong></div><div><small>Serie</small><strong id="flowStreak">0</strong></div></div><div class="flow-field"><div id="flowLanes" class="flow-lanes"></div><div id="flowRoad" class="flow-road" aria-hidden="true"><div class="flow-hitline"><span>SPIELEN</span></div><div id="flowNotes"></div></div></div><progress id="flowProgress" value="0" max="1"></progress><button id="proStepSkip" hidden>Ton überspringen</button><p id="proPrepare" class="small"></p><p id="flowFeedback" class="flow-feedback" role="status">Bundzahl an der Spiellinie anschlagen, bis zum Ende des Balkens halten.</p><p id="flowResult" class="small" role="status"></p><p id="flowHint" class="small"></p><p class="small">Mit Ton: höre die Gitarrentöne beim Erreichen der Spiellinie. Der gewählte Gitarrenklang wirkt auf die Referenztöne und den Tontest, nicht auf dein Mikrofon. Im Mikrofonmodus bleibt die Referenz stumm, damit sie nicht als dein Spiel erkannt wird. Balkenlänge = Notenwert. Pausen lassen Lücken. Einzeltöne: Tonhöhe und Anschlagzeit; Akkorde: nur Anschlagzeit. Klangdauer und Akkordtöne: experimentelle Hinweise, keine sichere Bewertung. Das Mikrofon kann die gewählte Saite bei gleicher Tonhöhe nicht unterscheiden. Audio wird lokal analysiert und nicht gespeichert.</p></div>';
 const select=flowEl('flowSelect');select.value=source;if(!select.value)select.value='g05';
 const load=()=>{flowText('flowScore','0');flowText('flowHits','0');flowText('flowStreak','0');flowChart=select.value==='imported'?flowImported:flowLessonChart(all.find(l=>l.id===select.value)||all[0]);if(flowChart.id)storage.set('flowLesson',flowChart.id);
  const bars=flowChart.bars.map(b=>b.bar);const opts=bars.map(b=>'<option value="'+b+'">'+b+'</option>').join('');flowEl('flowFrom').innerHTML=flowEl('flowTo').innerHTML=opts;flowEl('flowFrom').value=bars[0];flowEl('flowTo').value=bars.at(-1);flowEl('flowBpm').value=flowChart.bpm;
  flowEl('flowLanes').innerHTML=flowChart.tuning.map((m,i)=>'<div><b>'+micName(m)+'</b><small>S'+(i+1)+'</small></div>').join('');
  flowText('flowHint',flowChart.imported?(flowChart.smart?'Smart Fingering aktiv · kleine Zahl = Greiffinger. ':'')+'Import: gewählter Taktbereich in notierter Reihenfolge, festes Tempo (keine Wiederholungszeichen oder Tempoautomation). '+(flowChart.graces?'Verzierungsnoten: '+flowChart.graces+' · im Mikrofonmodus vereinfacht. ':'')+(flowChart.techniques?'Technikhinweise: B=Bend, S=Slide, V=Vibrato, H/P=Hammer-on/Pull-off, PM=Palm Mute, Harm=Flageolett. Klang vereinfacht. ':'')+(flowChart.skipped?'Nicht darstellbare Noten: '+flowChart.skipped+'.':''):'Wähle die Lektion und den Taktbereich. Vier Schläge Vorlauf helfen beim Einstieg.');preview();
 };
 const preview=()=>{if(typeof proCancelRepeat==='function')proCancelRepeat();try{const p=flowPlan(flowChart,Number(flowEl('flowBpm').value)||60,Number(flowEl('flowFrom').value),Number(flowEl('flowTo').value));if(typeof proFlowSettings==='function'){p.speed=proFlowSettings().speed;p.fingers=proFlowSettings().fingers;}flowPaint({plan:p,state:rhythmMatchState(p),visual:true},-p.beat*2);flowText('flowStatus','Bereit.');flowText('flowResult','');}catch(e){flowText('flowResult',e.message);}};
 select.onchange=load;for(const id of ['flowBpm','flowFrom','flowTo'])flowEl(id).onchange=preview;
 flowEl('flowStart').onclick=flowStart;flowEl('flowStop').onclick=()=>flowStop('Training beendet.');
 flowEl('flowTest').onclick=flowTestAudio;const volume=flowEl('flowVolume');volume.value=String(Math.max(10,Math.min(100,Number(storage.get('flowVolume',80))||80)));volume.oninput=()=>{flowText('flowVolumeLabel',volume.value+' %');storage.set('flowVolume',Number(volume.value));};flowText('flowVolumeLabel',volume.value+' %');const effect=flowEl('flowEffect');effect.value=storage.get('flowEffect','nylon');if(!effect.value)effect.value='nylon';effect.onchange=()=>storage.set('flowEffect',effect.value);if(typeof proBindFlow==='function')proBindFlow(preview);const skip=flowEl('proStepSkip');if(skip)skip.onclick=()=>{if(flowRun?.step)flowAdvance(flowRun,false);};load();
}
// Position and length share the same time scale, so a held note's end crosses the play line
// precisely at release time. Keep a bar visible even when its attack has scrolled off screen.
function flowNoteGeometry(plan,target,n,elapsed){
 const look=Math.max(2.4,plan.beat*3),line=.17,scale=(1-line)/look*(plan.speed||1);
 const start=line+(target.time-elapsed)*scale,end=start+(n.duration??target.duration)*scale;
 return {start,end,width:end-start,held:elapsed>=target.time&&elapsed<target.time+(n.duration??target.duration)};
}
function flowPaint(run,elapsed){
 const {plan,state}=run,road=flowEl('flowRoad'),notes=flowEl('flowNotes');if(!road||!notes)return;
 const pieces=[];if(plan.fingers&&!plan.hands&&typeof proRightHand==='function'){let right='m';plan.hands=new Map();for(const [i,t] of plan.targets.entries()){const h=proRightHand(t.notes,right);plan.hands.set(i,h.map);right=h.last;}}const hands=plan.hands||new Map();
 for(const [i,t] of plan.targets.entries()){
  const bounds=flowNoteGeometry(plan,t,{duration:t.duration},elapsed);if(bounds.start>=1.06)break;if(bounds.end<=-.06)continue;
  for(const n of t.notes){const geometry=flowNoteGeometry(plan,t,n,elapsed);if(geometry.end>-.06)pieces.push({t,i,n,...geometry});}
 }
 const status=({t,i})=>!run.visual&&elapsed>=t.time-plan.window?state.hits[i]?flowGrade(state.hits[i]):elapsed>t.time+plan.window?'miss':'':'';
 const lane=n=>((n.string-.5)*100/6).toFixed(2);
 const tails=pieces.map(p=>{const left=Math.max(0,p.start),right=Math.min(1,p.end);if(right<=left)return '';return '<span class="flow-note-tail '+status(p)+(p.held?' holding':'')+'" style="left:'+(left*100).toFixed(3)+'%;width:'+((right-left)*100).toFixed(3)+'%;top:calc('+lane(p.n)+'% + 15px);--lane:'+p.n.string+'"></span>';}).join('');
 const heads=pieces.filter(p=>p.start>-.06&&p.start<1.06).map(p=>{const n=p.n;return '<span class="flow-note '+status(p)+'" style="left:'+(p.start*100).toFixed(2)+'%;top:'+lane(n)+'%;--lane:'+n.string+'">'+n.fret+(n.technique&&n.technique!=='X'?'<small>'+esc(n.technique)+'</small>':'')+(n.finger?'<i class="sf-flow-finger">'+n.finger+'</i>':'')+(hands.get(p.i)?.get(n.string)?'<i class="pro-right">'+hands.get(p.i).get(n.string)+'</i>':'')+'</span>';}).join('');
 notes.innerHTML=tails+heads;
 const progress=flowEl('flowProgress');progress.value=Math.max(0,elapsed);progress.max=plan.duration;
 const current=plan.targets.find(t=>t.time>=elapsed-plan.window)||plan.targets.at(-1);flowText('flowBar',elapsed<0?'–':current.bar);if(flowEl('proPrepare'))flowText('proPrepare',current.prepare?.length?'Griff vorbereiten: '+current.prepare.map(p=>'S'+p.string+'/'+p.fret+(p.finger?' (Finger '+p.finger+')':'')).join(', '):'');
 if(elapsed<0)flowText('flowStatus','Vorzähler: '+Math.min(4,Math.ceil(-elapsed/plan.beat)));
 else flowText('flowStatus',run.step?'Schrittmodus · warte auf richtigen Ton':run.audible?'Tonwiedergabe · Mitspielen':run.visual?'Lautlos mitspielen':'Mikrofon aktiv');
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
function flowEffect(){const value=flowEl('flowEffect')?.value;return ['nylon','steel','clean','drive','delay','hall'].includes(value)?value:'nylon';}
function flowVoice(preset){return preset==='nylon'||preset==='steel'?preset:'electric';}
function flowRig(ctx,preset){
 const settings=typeof proFlowSettings==='function'?proFlowSettings():{bass:0,treble:0,fx:65},strength=settings.fx/65;
 let destination=ctx.destination;
 if(typeof ctx.createDynamicsCompressor==='function'){
  const comp=ctx.createDynamicsCompressor();comp.threshold.value=-16;comp.knee.value=16;comp.ratio.value=2.2;comp.attack.value=.012;comp.release.value=.15;comp.connect(destination);destination=comp;
 }
 if((settings.bass||settings.treble)&&ctx.createBiquadFilter){const low=ctx.createBiquadFilter(),high=ctx.createBiquadFilter();low.type='lowshelf';low.frequency.value=220;low.gain.value=settings.bass;high.type='highshelf';high.frequency.value=2200;high.gain.value=settings.treble;low.connect(high);high.connect(destination);destination=low;}
 if(['nylon','steel','clean'].includes(preset)||strength===0)return destination;
 const input=ctx.createGain(),dry=ctx.createGain();let signal=input;
 if(preset==='drive'||preset==='delay'){
  const drive=ctx.createWaveShaper(),curve=new Float32Array(2048),amount=1+(preset==='drive'?2.5:1.2)*strength;
  for(let i=0;i<curve.length;i++){const x=i/(curve.length-1)*2-1;curve[i]=Math.tanh(x*amount)/Math.tanh(amount);}
  drive.curve=curve;drive.oversample='2x';input.connect(drive);signal=drive;if(ctx.createBiquadFilter){const cabinet=ctx.createBiquadFilter();cabinet.type='lowpass';cabinet.frequency.value=preset==='drive'?3800:5100;cabinet.Q.value=.75;drive.connect(cabinet);signal=cabinet;}dry.gain.value=.45;
 }else dry.gain.value=.82;
 signal.connect(dry);dry.connect(destination);
 if(preset==='delay'){
  const delay=ctx.createDelay(1),feedback=ctx.createGain(),wet=ctx.createGain();delay.delayTime.value=.28;feedback.gain.value=.27;wet.gain.value=.23*strength;
  signal.connect(delay);delay.connect(feedback);feedback.connect(delay);delay.connect(wet);wet.connect(destination);
 }else if(preset==='hall'){
  const reverb=ctx.createConvolver(),wet=ctx.createGain(),length=Math.round(ctx.sampleRate*1.5),buffer=ctx.createBuffer(2,length,ctx.sampleRate);
  for(let c=0;c<2;c++){const d=buffer.getChannelData(c);for(let i=0;i<length;i++)d[i]=(Math.random()*2-1)*(1-i/length)**2.8;}
  reverb.buffer=buffer;wet.gain.value=.25*strength;signal.connect(reverb);reverb.connect(wet);wet.connect(destination);
 }
 return input;
}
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
  for(const n of target.notes)if(Number.isInteger(n.midi)){const duration=Math.max(.08,Math.min((n.duration??target.duration)*.94,8));flowTrackSound(pluck(n.midi,Math.max(now,when),duration,ctx,.36*run.volume/Math.sqrt(target.notes.length),run.output,flowVoice(run.effect||'nylon'),n));}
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
  flowTrackSound(pluck(64,when+.55,.65,ctx,.36*volume,flowRig(ctx,flowEffect()),flowVoice(flowEffect())));
  flowText('flowStatus','Tontest: Signalton + Gitarrenton');
  flowTestTimer=setTimeout(()=>{if(token===flowEpoch)flowStop('Tontest beendet · Ton gehört? Medienlautstärke prüfen, falls nicht.');},['delay','hall'].includes(flowEffect())?2600:1500);
 }catch(e){if(token===flowEpoch)flowStop('Tontest: '+(e.message||'Audio-Fehler'));}
}
function flowAdvance(run,correct){const i=run.stepIndex,t=run.plan.targets[i];if(!t)return;if(correct)run.state.hits[i]={status:'good',error:0,pitch:t.midi===null?'skip':'correct'};run.stepIndex++;run.stepOnset=null;flowText('flowFeedback',correct?'✓ Weiter zum nächsten Ton':'Übersprungen');}
async function flowStart(){
 if(flowStarting||flowRun)return;if(typeof proCancelRepeat==='function')proCancelRepeat();
 const bpm=Number(flowEl('flowBpm').value),offset=Number(flowEl('flowOffset').value),mode=flowEl('flowMode').value,audible=mode==='sound',stepMode=mode==='step',visual=mode!=='mic'&&!stepMode;
 if(!Number.isFinite(bpm)||bpm<25||bpm>200||!Number.isFinite(offset)||offset< -200||offset>300){flowText('flowStatus','Bitte gültiges Tempo und Latenz eingeben.');return;}
 let plan;try{plan=flowPlan(flowChart,bpm,Number(flowEl('flowFrom').value),Number(flowEl('flowTo').value),!visual)}catch(e){flowText('flowStatus',e.message);return;}
 const pro=typeof proFlowSettings==='function'?proFlowSettings():{repeat:'off',speed:1,fingers:false};plan.speed=pro.speed;plan.fingers=pro.fingers;stop();const token=++flowEpoch;flowStarting=true;flowControls(true);flowText('flowResult','');flowText('flowFeedback','An der Linie anschlagen, bis zum Balkenende halten.');flowText('flowScore','0');flowText('flowHits',visual?'–':'0');flowText('flowStreak',visual?'–':'0');
 const valid=()=>token===flowEpoch&&page==='flow';
 let ctx=null,stream=null;
 try{
  if(!visual){
   const AC=window.AudioContext||window.webkitAudioContext;
   if(!window.isSecureContext||!navigator.mediaDevices?.getUserMedia||!AC||typeof AudioWorkletNode==='undefined')throw Error('Mikrofonmodus benötigt HTTPS und einen aktuellen Browser. Mitspielmodus funktioniert ohne Mikrofon.');
   flowText('flowStatus','Warte auf Mikrofonfreigabe …');ctx=new AC();flowCtx=ctx;const resume=ctx.resume();resume.catch(()=>{});
   stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false,channelCount:1},video:false});
   if(!valid()){stream.getTracks().forEach(t=>t.stop());ctx.close().catch(()=>{});return;}
   flowStream=stream;await resume;await ctx.audioWorklet.addModule('./rhythm-worklet.js?v=370');
   if(!valid()){stream.getTracks().forEach(t=>t.stop());ctx.close().catch(()=>{});return;}
  }else if(audible){
   const AC=window.AudioContext||window.webkitAudioContext;if(!AC)throw Error('Dieser Browser unterstützt keine Tonwiedergabe.');
   ctx=new AC();flowCtx=ctx;await ctx.resume();
   if(valid()&&ctx.state&&ctx.state!=='running')throw Error('Audio blockiert. Bitte Ton testen.');
   if(!valid()){ctx.close().catch(()=>{});return;}
  }
  const clock=()=>ctx?ctx.currentTime:performance.now()/1000;
  const run={plan,state:rhythmMatchState(plan),visual,audible,volume:flowVolume(),output:audible?flowRig(ctx,flowEffect()):null,effect:flowEffect(),start:clock()+4*plan.beat+.08,bpm,nextTone:0,nextCount:0,first:Number(flowEl('flowFrom').value),last:Number(flowEl('flowTo').value),pro,step:stepMode,stepIndex:0,stepOnset:null,sustain:[],chords:[]};flowRun=run;flowStarting=false;const skip=flowEl('proStepSkip');if(skip)skip.hidden=!stepMode;
  if(!visual){
   flowSource=ctx.createMediaStreamSource(stream);flowNode=new AudioWorkletNode(ctx,'guitar-rhythm-onsets',{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[1],processorOptions:{capture:true,sustain:!stepMode}});flowGain=ctx.createGain();flowGain.gain.value=0;flowSource.connect(flowNode);flowNode.connect(flowGain);flowGain.connect(ctx.destination);
   flowNode.port.onmessage=e=>{if(!valid()||flowRun!==run)return;const d=e.data;
    if(run.step){if(clock()<run.start)return;const t=plan.targets[run.stepIndex];if(!t)return;if(d.type==='onset'){run.stepOnset=d.id;flowText('flowFeedback','Ton wird erkannt …');}else if(d.type==='pitch'&&d.id===run.stepOnset){const data=new Float32Array(d.buffer);if(t.midi===null){const proof=typeof proChordEvidence==='function'?proChordEvidence(data,d.rate,t.notes.map(n=>n.midi)):null;if(proof?.complete)flowAdvance(run,true);else flowText('flowFeedback','Akkord nicht sicher erkannt · erneut spielen oder überspringen.');}else{const p=micDetectPitch(data,d.rate),pitch=p&&micPitch(p.hz);if(pitch?.midi===t.midi&&Math.abs(pitch.cents)<=35)flowAdvance(run,true);else flowText('flowFeedback','Ziel: '+micName(t.midi)+' · '+(pitch?.name||'Ton nicht sicher erkannt'));}}return;}
    if(d.type==='level'){if(typeof proSustain==='function')proSustain(run,d.time-run.start-offset/1000,d.rms);return;}
    if(d.type==='onset'){const time=d.time-run.start-offset/1000;if(time< -plan.window||time>plan.duration+plan.window)return;const r=rhythmMatchOnset(run.state,time,d.id);if(typeof proSustain==='function'&&run.sustainActive){const q=run.sustainActive;proSustain(run,time,0);run.sustainActive=null;}if(r.index!==undefined){const t=plan.targets[r.index],next=plan.targets[r.index+1];if(t.midi!==null&&t.duration>=.3&&(!next||next.time-t.time>=t.duration*.95)&&Number.isFinite(d.strength))run.sustainActive={start:time,last:time,duration:t.duration,threshold:Math.max(.003,d.strength*.085)};}flowText('flowFeedback',r.type==='extra'?'Zusätzlicher Anschlag':(r.type==='good'?'Im Timing':r.type==='early'?'Zu früh':'Zu spät')+' · '+Math.round(r.error*1000)+' ms');}
    else if(d.type==='pitch'&&run.state.idToIndex.has(d.id)){const i=run.state.idToIndex.get(d.id);if(plan.targets[i].midi===null){if(typeof proChordEvidence==='function'){const evidence=proChordEvidence(new Float32Array(d.buffer),d.rate,plan.targets[i].notes.map(n=>n.midi));run.chords.push(evidence);flowText('flowFeedback','Akkord-Hinweis: '+evidence.found.length+' erwartete Tonhöhen nachweisbar · Timing bewertet');}return;}const p=micDetectPitch(new Float32Array(d.buffer),d.rate);rhythmMatchPitch(run.state,d.id,p?micPitch(p.hz):null);const h=run.state.hits[i];flowText('flowFeedback',h.pitch==='correct'?'✓ '+h.heard+' · '+({good:'im Timing',early:'zu früh',late:'zu spät'})[h.status]:h.pitch==='wrong'?'Falscher Ton: '+h.heard+' · Ziel: '+micName(plan.targets[i].midi):'Tonhöhe nicht sicher erkannt.');}
    flowRenderScore(run,clock()-run.start);
   };
   stream.getAudioTracks().forEach(t=>t.addEventListener('ended',()=>{if(valid())flowStop('Mikrofonverbindung beendet.');}));
  }
  if(audible){
   const schedule=()=>{if(!valid()||flowRun!==run)return;try{flowScheduleAudio(run,ctx)}catch(e){flowStop('Tonwiedergabe fehlgeschlagen: '+e.message);}};
   schedule();if(valid())flowAudioTimer=setInterval(schedule,35);
  }
  const step=()=>{if(!valid()||flowRun!==run)return;let elapsed=clock()-run.start;if(run.step&&elapsed>=0)elapsed=plan.targets[run.stepIndex]?.time??(plan.duration+plan.window+1);if(audible){try{flowScheduleAudio(run,ctx)}catch(e){flowStop("Tonwiedergabe fehlgeschlagen: "+e.message);return;}}flowPaint(run,elapsed);if(!visual)flowRenderScore(run,elapsed);
   if(elapsed>=plan.duration+plan.window+.4+(audible&&['delay','hall'].includes(run.effect)?1.5:0)){const s=flowStats(run.state);flowStop('Abgeschlossen.');if(skip)skip.hidden=true;flowEl('flowNotes').innerHTML='';flowText('flowFeedback',visual?'Mitspielrunde abgeschlossen.':'Ergebnis: '+s.hits+' von '+s.total+' Treffern · '+s.score+' Punkte');if(!visual){flowText('flowResult','Timing: '+s.good+'/'+s.total+' · Tonhöhe: '+(s.pitchTotal?s.correct+'/'+s.pitchTotal:'keine Einzeltöne')+' · Verpasst: '+s.missed+' · Extra: '+s.extra);if(!run.step){gsSkillAdd({mode:'rhythm',correct:s.good,total:s.total,bpm});if(s.pitchTotal)gsSkillAdd({mode:'pitch',correct:s.correct,total:s.pitchTotal,bpm});}else flowText('flowResult','Schrittmodus: '+s.hits+'/'+s.total+' erkannt · ohne Timingwertung.');}if(typeof proFlowComplete==='function'){proFlowComplete(run);proScheduleRound(run);}return;}
   flowFrame=requestAnimationFrame(step);
  };flowFrame=requestAnimationFrame(step);
 }catch(e){if(stream&&stream!==flowStream)stream.getTracks().forEach(t=>t.stop());if(ctx&&ctx!==flowCtx)ctx.close().catch(()=>{});if(valid())flowStop(e.name==='NotAllowedError'?'Mikrofonzugriff verweigert. Wähle ggf. Mit Ton.':e.message||'Audio-Fehler.');}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&(flowStarting||flowRun||(typeof proRepeatTimer!=='undefined'&&proRepeatTimer)))flowStop('Wegen Tabwechsel beendet.');});
window.addEventListener('pagehide',()=>flowStop());
document.addEventListener('click',e=>{const b=e.target.closest('button[data-flow-lesson]');if(b)flowOpenLesson(b.dataset.flowLesson);});
