/* Guitar Studio 1.6 – original educational backing engine, standard 12-bar forms. */
'use strict';
const impNames=['C','Cis','D','Es','E','F','Fis','G','As','A','B','H'];
const impForms={
 standard:{name:'12-Takt-Blues',degrees:[0,0,0,0,5,5,0,0,7,5,0,7]},
 quick:{name:'Quick Change',degrees:[0,5,0,0,5,5,0,0,7,5,0,7]},
 minor:{name:'Moll-Blues',degrees:[0,0,0,0,5,5,0,0,8,7,0,7]}
};
function impCustomProgression(text){const names={C:0,Cis:1,'C#':1,Des:1,D:2,Dis:3,'D#':3,Es:3,E:4,F:5,Fis:6,'F#':6,Ges:6,G:7,Gis:8,'G#':8,As:8,A:9,Ais:10,'A#':10,B:10,Bb:10,H:11};const tokens=String(text).trim().split(/[\s|,]+/).filter(Boolean);if(!tokens.length||tokens.length>32)throw Error('Bitte 1–32 Akkorde eingeben.');return tokens.map((token,i)=>{const a=/^(Cis|Des|Dis|Es|Fis|Ges|Gis|As|Ais|Bb|[CDEFGABH]#?)(m7|maj7|m|7)?$/.exec(token);if(!a||names[a[1]]===undefined)throw Error('Unbekannter Akkord: '+token);const root=names[a[1]],quality=a[2]||'',formula=quality==='m'?[0,3,7]:quality==='m7'?[0,3,7,10]:quality==='7'?[0,4,7,10]:quality==='maj7'?[0,4,7,11]:[0,4,7];return {bar:i+1,root,degree:'',name:token,formula,tones:formula.map(n=>(root+n)%12)};});}
const impGrooves={shuffle:'Shuffle · Swing-Achtel',straight:'Gerade Achtel · Rock',acoustic:'Fingerstyle · Arpeggio'};
const impScales={minor:{name:'Moll-Pentatonik',formula:[0,3,5,7,10]},blues:{name:'Blues-Tonleiter',formula:[0,3,5,6,7,10]},major:{name:'Dur-Pentatonik',formula:[0,2,4,7,9]}};
const impExercises={free:'Frei improvisieren',roots:'Grundtöne zum Akkordwechsel',guide:'Terz und Septime als Zielnoten',answer:'Zwei Takte spielen, zwei Takte Pause'};
const impMod=n=>((n%12)+12)%12;
function impLoad(){
 const p=storage.get('improvPrefs',{}),type=guitarTypes[p.instrument]?p.instrument:'acoustic';
 return {root:Number.isInteger(p.root)&&p.root>=0&&p.root<12?p.root:9,form:p.form==='custom'?'custom':Object.hasOwn(impForms,p.form)?p.form:'standard',custom:typeof p.custom==='string'?p.custom:'Am Dm Em Am',mix:{bass:Math.max(0,Math.min(100,Number(p.mix?.bass??100))),comp:Math.max(0,Math.min(100,Number(p.mix?.comp??100))),drums:Math.max(0,Math.min(100,Number(p.mix?.drums??100)))},groove:Object.hasOwn(impGrooves,p.groove)?p.groove:'shuffle',scale:Object.hasOwn(impScales,p.scale)?p.scale:'minor',box:['all','0','1','2','3','4'].includes(p.box)?p.box:'0',instrument:type,frets:guitarTypes[type].frets.includes(p.frets)?p.frets:guitarTypes[type].default,bpm:Number.isInteger(p.bpm)&&p.bpm>=40&&p.bpm<=180?p.bpm:80,volume:Number.isFinite(p.volume)&&p.volume>=0&&p.volume<=100?p.volume:65,loop:p.loop!==false,bass:p.bass!==false,comp:p.comp!==false,drums:p.drums!==false,targets:p.targets!==false,exercise:Object.hasOwn(impExercises,p.exercise)?p.exercise:'roots'};
}
function impProgression(root,form,custom){
 if(form==='custom')return impCustomProgression(custom||impPrefs?.custom||'Am Dm Em Am');
 return impForms[form].degrees.map((d,i)=>{const pc=impMod(root+d),minor=form==='minor'&&(d===0||d===5),formula=[0,minor?3:4,7,10];return {bar:i+1,root:pc,degree:d===0?(minor?'i7':'I7'):d===5?(minor?'iv7':'IV7'):d===8?'♭VI7':'V7',name:impNames[pc]+(minor?'m7':'7'),formula,tones:formula.map(n=>impMod(pc+n))}});
}
function impFretPlan(p,chord){
 const max=p.frets,scale=impScales[p.scale].formula.map(n=>impMod(p.root+n));let span=[0,max],grip=null;
 if(p.box!=='all'){grip=thPentGrip(p.scale==='major'?impMod(p.root+9):p.root,Number(p.box),max);span=[Math.max(0,Math.min(...grip.flat())),Math.min(max,Math.max(...grip.flat()))]}
 const points=[];strings.forEach((m,i)=>{for(let f=span[0];f<=span[1];f++){
  const pc=impMod(m+f),inBox=!grip||grip[5-i].includes(f)||(p.scale==='blues'&&pc===impMod(p.root+6)),scaleNote=inBox&&scale.includes(pc),chordIndex=chord.tones.indexOf(pc);
  const target=p.targets&&chordIndex!==-1,guide=target&&(chordIndex===1||chordIndex===3),root=target&&chordIndex===0;
  let kind=scaleNote?'scale':'blank';
  if(target)kind=root?'root':guide?'guide':'chord';
  if(p.exercise==='roots'&&target)kind=root?'root':scaleNote?'scale':'blank';
  if(p.exercise==='guide'&&target)kind=guide?'guide':root?'root':scaleNote?'scale':'blank';
  points.push({s:i+1,f,midi:m+f,pc,scaleNote,target,kind});
 }});return {span,points,scale,grip};
}
// One beat of an original accompaniment. Times in quarter-note beat units.
function impBeatEvents(chord,beat,groove,parts){
 const out=[],swing=groove==='shuffle'?2/3:.5,r=36+chord.root;
 const voice=chord.formula.slice(1).map(n=>48+chord.root+n);
 const add=(part,offset,midi,duration,velocity)=>out.push({part,offset,midi,duration,velocity});
 if(parts.bass){const steps=groove==='acoustic'?[0,7,0,7]:[0,7,10,7];add('bass',0,r+steps[beat],groove==='acoustic'?.92:.72,.8)}
 if(parts.comp){
  if(groove==='acoustic'){add('comp',0,voice[beat%voice.length],.65,.63);add('comp',.5,voice[(beat+1)%voice.length],.68,.56)}
  else{voice.forEach((n,j)=>add('comp',swing+j*.014,n,.28,.56));if(beat===0)voice.forEach((n,j)=>add('comp',j*.01,n,.46,.38))}
 }
 if(parts.drums){add(beat%2===0?'kick':'snare',0,null,.18,.66);add('hat',0,null,.085,.38);add('hat',swing,null,.07,.29)}
 return out.sort((a,b)=>a.offset-b.offset);
}
let impPrefs=null,impRun=null,impStarting=false,impEpoch=0,impPreview=0,impTimer=0,impSources=new Set(),impMaster=null,impCache=new Map(),impCacheContext=null,impLastDisplay='';
function impEl(id){return document.getElementById(id)}
function impText(id,value){const e=impEl(id);if(e)e.textContent=value}
function impControls(on){for(const id of ['impRoot','impForm','impGroove','impScale','impBox','impInstrument','impFrets','impBpm','impExercise','impLoop','impBass','impComp','impDrums','impTargets','impCustom','impApply']){const e=impEl(id);if(e)e.disabled=on}const b=impEl('impStart');if(b)b.disabled=on;const s=impEl('impStop');if(s)s.disabled=!on}
function impChordMarkup(){
 return impProgression(impPrefs.root,impPrefs.form).map((c,i)=>'<button data-imp-bar="'+i+'" class="imp-measure '+(i===impPreview?'current':'')+'"><small>Takt '+c.bar+' · '+c.degree+'</small><strong>'+esc(c.name)+'</strong></button>').join('');
}
function impBoard(chord){
 const plan=impFretPlan(impPrefs,chord),[lo,hi]=plan.span,n=hi-lo+1,board=impEl('impBoard');if(!board)return;
 board.style.setProperty('--fret-count',n);board.dataset.instrument=impPrefs.instrument;
 let html='<span class="fret-number" style="grid-column:1;grid-row:1">Bund</span><div class="fret-wood" aria-hidden="true" style="grid-column:'+(lo===0?3:2)+' / '+(n+2)+'"></div>';
 for(let f=lo;f<=hi;f++){const col=f-lo+2;html+='<span class="fret-number '+(f===0?'open-label':'')+'" style="grid-column:'+col+';grid-row:1">'+(f===0?'0 · leer':f)+'</span><div aria-hidden="true" class="fret-wire '+(f===0?'nut':'')+'" style="grid-column:'+col+'"></div>';if([3,5,7,9,12,15,17,19,21,24].includes(f))html+='<div class="fret-inlay" aria-hidden="true" style="grid-column:'+col+'"><i></i>'+(f===12||f===24?'<i></i>':'')+'</div>'}
 strings.forEach((m,i)=>html+='<span class="string-label" style="grid-column:1;grid-row:'+(i+2)+'">'+stringLabels[i]+'</span>');
 for(const p of plan.points){const name=impNames[p.pc],label=p.kind==='blank'?'·':name,style={root:'imp-root',guide:'imp-guide',chord:'imp-chord',scale:'imp-scale',blank:'train-blank'}[p.kind];
  html+='<button type="button" class="fret-cell '+style+(p.f===0?' open-cell':'')+'" data-imp-midi="'+p.midi+'" style="grid-column:'+(p.f-lo+2)+';grid-row:'+(p.s+1)+';--string-thickness:'+([1,1.3,1.7,2.1,2.6,3.2][p.s-1])+'px" aria-label="'+esc(name+' · '+p.s+'. Saite, Bund '+p.f)+'"><span class="note-dot">'+esc(label)+'</span></button>';
 }board.innerHTML=html;
}
function impExerciseText(chord,index){
 if(impPrefs.exercise==='roots')return 'Ziel: '+impNames[chord.root]+(impPrefs.targets?' (gold)':'')+' – beim Akkordwechsel treffen.';
 if(impPrefs.exercise==='guide')return 'Zieltöne: '+impNames[chord.tones[1]]+' (Terz) und '+(chord.tones[3]===undefined?'keine Septime':impNames[chord.tones[3]]+' (Septime)')+(impPrefs.targets?' – blau markiert.':'.');
 if(impPrefs.exercise==='answer')return index%4<2?'Spiele eine kurze Phrase.':'Pause: Höre dem Backingtrack zu.';
 return 'Spiele kurze Phrasen, lass Pausen und achte auf den aktuellen Akkord.';
}
function impDisplay(bar,beat,chorus=0,count=false,force=false){
 const progression=impProgression(impPrefs.root,impPrefs.form),length=progression.length,index=Math.max(0,Math.min(length-1,bar)),chord=progression[index],key=index+':'+beat+':'+chorus+':'+count;
 if(!force&&key===impLastDisplay)return;impLastDisplay=key;
 if(impPreview!==index||force){impPreview=index;impBoard(chord);const box=impEl('impMeasures');if(box)box.innerHTML=impChordMarkup()}
 impText('impCurrent',chord.name);impText('impNext',progression[(index+1)%length].name);impText('impPosition',count?'Vorzähler':chorus?'Runde '+chorus+' · Takt '+(index+1)+'/'+length:'Takt '+(index+1)+'/'+length);
 impText('impPrompt',count?'Bereit machen – vier Schläge Vorlauf.':impExerciseText(chord,index));
 document.querySelectorAll('[data-imp-beat]').forEach((el,i)=>el.classList.toggle('on',beat===i));
}
function impNodeEnd(node){node.onended=()=>impSources.delete(node);impSources.add(node)}
function impBuffer(ctx,midi,bass){
 if(impCacheContext!==ctx){impCacheContext=ctx;impCache.clear()}
 const key=midi+':'+bass;if(impCache.has(key))return impCache.get(key);
 const length=Math.floor(ctx.sampleRate*1.65),buffer=ctx.createBuffer(1,length,ctx.sampleRate),d=buffer.getChannelData(0),f=440*2**((midi-69)/12),period=Math.max(2,Math.round(ctx.sampleRate/f)),ring=new Float32Array(period);
 for(let i=0;i<period;i++)ring[i]=Math.random()*2-1;
 for(let i=0;i<length;i++){const j=i%period;d[i]=ring[j]*Math.exp(-1.7*i/length);ring[j]=(bass?.499:.4965)*(ring[j]+ring[(j+1)%period])}
 impCache.set(key,buffer);return buffer;
}
function impNoise(ctx){const key='noise';if(impCache.has(key))return impCache.get(key);const b=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.25),ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;impCache.set(key,b);return b}
function impPlayEvent(ctx,master,event,when,beatSeconds){
 const duration=Math.max(.035,Math.min(1.6,event.duration*beatSeconds)),amp=event.velocity;
 if(event.part==='bass'||event.part==='comp'){
  const node=ctx.createBufferSource(),g=ctx.createGain(),bass=event.part==='bass';node.buffer=impBuffer(ctx,event.midi,bass);
  g.gain.setValueAtTime(0,when);g.gain.linearRampToValueAtTime(amp*(bass?.34:.115),when+.004);g.gain.exponentialRampToValueAtTime(.0001,when+duration);
  node.connect(g);g.connect(master);impNodeEnd(node);node.start(when);node.stop(when+duration+.01);return;
 }
 if(event.part==='kick'||event.part==='click'){
  const node=ctx.createOscillator(),g=ctx.createGain();node.type='sine';node.frequency.setValueAtTime(event.part==='click'?(event.velocity>.7?1100:760):110,when);if(event.part==='kick')node.frequency.exponentialRampToValueAtTime(48,when+.08);
  const length=event.part==='click'?.055:.12;g.gain.setValueAtTime(amp*(event.part==='click'?.10:.23),when);g.gain.exponentialRampToValueAtTime(.0001,when+length);node.connect(g);g.connect(master);impNodeEnd(node);node.start(when);node.stop(when+length+.01);return;
 }
 const node=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),g=ctx.createGain();node.buffer=impNoise(ctx);filter.type='highpass';filter.frequency.value=event.part==='hat'?7000:1350;const len=event.part==='hat'?.045:.13;g.gain.setValueAtTime(amp*(event.part==='hat'?.10:.15),when);g.gain.exponentialRampToValueAtTime(.0001,when+len);node.connect(filter);filter.connect(g);g.connect(master);impNodeEnd(node);node.start(when);node.stop(when+len+.01);
}
function impStop(message='Begleitung gestoppt.'){
 impEpoch++;impStarting=false;impRun=null;clearTimeout(impTimer);impTimer=0;
 for(const n of impSources)try{n.stop()}catch{}impSources.clear();if(impMaster)try{impMaster.disconnect()}catch{}impMaster=null;
 if(typeof page!=='undefined'&&page==='improv'){impControls(false);impText('impStatus',message);document.querySelectorAll('[data-imp-beat]').forEach(el=>el.classList.remove('on'))}
}
async function impStart(){
 if(impStarting||impRun)return;if(!impPrefs.bass&&!impPrefs.comp&&!impPrefs.drums){impText('impStatus','Bitte mindestens eine Begleitspur einschalten.');return}
 stop();repDestroy();const token=++impEpoch;impStarting=true;impControls(true);impText('impStatus','Audio wird gestartet …');
 try{
  await context();if(token!==impEpoch||page!=='improv')return;
  const ctx=audio,beat=60/impPrefs.bpm,config={...impPrefs,mix:{...impPrefs.mix}},start=ctx.currentTime+.12+4*beat;
  impMaster=ctx.createGain();impMaster.gain.value=config.volume/100*.78;impMaster.connect(ctx.destination);
  impRun={ctx,beat,start,config,next:-4,progression:impProgression(config.root,config.form,config.custom)};impStarting=false;impLastDisplay='';impDisplay(0,-1,0,true,true);impText('impStatus','Begleitung aktiv · vier Schläge Vorzähler.');
  const step=()=>{
   const r=impRun;if(token!==impEpoch||!r)return;const now=ctx.currentTime,elapsed=(now-r.start)/r.beat,barCount=r.progression.length,total=barCount*4;
   if(!r.config.loop&&elapsed>=total+.12){impStop('Blues-Durchgang abgeschlossen.');return}
   // Do not burst-play overdue events after an interrupted scheduling callback.
   while(r.start+r.next*r.beat<now-.06)r.next++;
   while(r.start+r.next*r.beat<=now+.16&&(r.config.loop||r.next<total)){
    const index=r.next++,when=Math.max(now+.005,r.start+index*r.beat);
    if(index<0)impPlayEvent(ctx,impMaster,{part:'click',duration:.07,velocity:index===-4?.9:.55},when,r.beat);
    else{const beatIndex=index%4,chord=r.progression[Math.floor(index/4)%barCount];for(const e of impBeatEvents(chord,beatIndex,r.config.groove,r.config)){const mixKey=e.part==='bass'?'bass':e.part==='comp'?'comp':'drums',volume=(r.config.mix?.[mixKey]??100)/100;if(volume>0)impPlayEvent(ctx,impMaster,{...e,velocity:e.velocity*volume},when+e.offset*r.beat,r.beat);}}
   }
   if(elapsed<0)impDisplay(0,Math.max(-1,4+Math.floor(elapsed)),0,true);
   else{const i=r.config.loop?Math.max(0,Math.floor(elapsed)):Math.max(0,Math.min(total-1,Math.floor(elapsed)));impDisplay(Math.floor(i/4)%barCount,i%4,Math.floor(i/total)+1,false)}
   impTimer=setTimeout(step,26);
  };step();
 }catch(e){if(token===impEpoch)impStop('Audio konnte nicht gestartet werden. Bitte erneut versuchen.')}
}
function impPage(){
 impPrefs=impLoad();if(impPrefs.form==='custom'){try{impCustomProgression(impPrefs.custom);}catch{impPrefs.custom='Am Dm Em Am';}}impPreview=0;impLastDisplay='';
 const opts=(data,selected)=>Object.entries(data).map(([v,n])=>'<option value="'+esc(v)+'" '+(String(selected)===v?'selected':'')+'>'+esc(typeof n==='object'?n.name:n)+'</option>').join('');
 const types=Object.fromEntries(Object.entries(guitarTypes).map(([k,v])=>[k,v.label]));
 $('#content').innerHTML='<div class="eyebrow">Spielen nach Akkorden</div><h1>Improvisationsstudio</h1><div class="panel"><div class="row space"><h2>Deine Begleitung</h2><span class="small">'+impProgression(impPrefs.root,impPrefs.form).length+' Takte · 4/4</span></div><div class="rhythm-form"><label>Tonart<select id="impRoot">'+opts(impNames,impPrefs.root)+'</select></label><label>Form<select id="impForm">'+opts({...impForms,custom:{name:'Eigene Akkordfolge'}},impPrefs.form)+'</select></label><label>Groove<select id="impGroove">'+opts(impGrooves,impPrefs.groove)+'</select></label><label>Tempo (BPM)<input id="impBpm" type="number" min="40" max="180" value="'+impPrefs.bpm+'"></label><label>Übungsziel<select id="impExercise">'+opts(impExercises,impPrefs.exercise)+'</select></label><label>Lautstärke <span id="impVolumeLabel">'+impPrefs.volume+' %</span><input id="impVolume" type="range" min="0" max="100" value="'+impPrefs.volume+'"></label></div>'+(impPrefs.form==='custom'?'<div class="row"><label>Eigene Akkorde (ein Akkord je Takt)<input id="impCustom" value="'+esc(impPrefs.custom)+'" maxlength="300"></label><button id="impApply">Anwenden</button></div><p id="impCustomStatus" class="small">Dur, Moll, 7, m7, maj7 · deutsche Notennamen (H, B)</p>':'')+'<div class="pro-grid">'+[['bass','Bass'],['comp','Gitarre'],['drums','Schlagzeug']].map(([key,label])=>'<label>'+label+' <input id="impMix-'+key+'" type="range" min="0" max="100" value="'+impPrefs.mix[key]+'"></label>').join('')+'</div><div class="imp-checks">'+[['impBass','Bass','bass'],['impComp','Akkorde / Arpeggio','comp'],['impDrums','Schlagzeug','drums'],['impLoop','Endlosschleife','loop']].map(([id,l,k])=>'<label><input id="'+id+'" type="checkbox" '+(impPrefs[k]?'checked':'')+'> '+l+'</label>').join('')+'</div><div class="row"><button id="impStart" class="primary">▶ Begleitung starten</button><button id="impStop" disabled>■ Stopp</button></div><p id="impStatus" class="mic-status" role="status">Bereit. Vier Schläge Vorzähler.</p><details class="pro-options"><summary>Mit Begleitung aufnehmen</summary><p class="small">Mikrofonaufnahme bleibt lokal. Kopfhörer vermeiden Rückkopplung; hörbare Lautsprecher können mit aufgenommen werden.</p><label>Titel<input id="gsRecName" maxlength="100" placeholder="Mein Solo"></label><span id="gsRecClock">0:00</span><div class="row"><button id="gsRecStart">● Aufnahme</button><button id="gsRecStop" disabled>■ Aufnahme beenden</button><button data-page="recordings">Vergleichen →</button></div><p id="gsRecStatus" role="status"></p></details></div><div class="panel"><div class="row space"><h2>Akkordfolge</h2><span class="small" id="impPosition">Takt 1/12</span></div><div class="imp-measures" id="impMeasures">'+impChordMarkup()+'</div><div class="imp-now"><div><small>Aktueller Akkord</small><strong id="impCurrent">–</strong></div><div class="rhythm-beats">'+[1,2,3,4].map(n=>'<span data-imp-beat="'+n+'">'+n+'</span>').join('')+'</div><div><small>Als Nächstes</small><strong id="impNext">–</strong></div></div><p class="tip" id="impPrompt"></p></div><div class="panel fret-panel"><h2>Improvisation am Griffbrett</h2><div class="rhythm-form"><label>Tonleiter<select id="impScale">'+opts(impScales,impPrefs.scale)+'</select></label><label>Pentatonik-Box<select id="impBox">'+opts({'all':'Ganzes Griffbrett','0':'Box 1','1':'Box 2','2':'Box 3','3':'Box 4','4':'Box 5'},impPrefs.box)+'</select></label><label>Gitarrentyp<select id="impInstrument">'+opts(types,impPrefs.instrument)+'</select></label><label>Bünde<select id="impFrets">'+opts(Object.fromEntries(guitarTypes[impPrefs.instrument].frets.map(n=>[n,n+' Bünde'])),impPrefs.frets)+'</select></label></div><div class="row"><label><input id="impTargets" type="checkbox" '+(impPrefs.targets?'checked':'')+'> Akkord-Zielnoten anzeigen</label></div><div class="imp-legend"><span><i class="imp-dot scale"></i>Tonleiter</span><span><i class="imp-dot root"></i>Grundton des Akkords</span><span><i class="imp-dot guide"></i>Terz / Septime</span><span><i class="imp-dot chord"></i>Übrige Akkordtöne</span></div><div class="fretboard-scroll" tabindex="0" aria-label="Improvisations-Griffbrett"><div class="fret" id="impBoard"></div></div><p class="small">Die Box zeigt die Töne der gewählten Pentatonik; die Blues-Tonleiter ergänzt die Blue Note. Je nach Übungsziel werden nur bestimmte Akkordtöne hervorgehoben. Akkord-Zielnoten können auch außerhalb der Tonleiter liegen. Tippe auf eine Position, um den Ton zu hören.</p></div><div class="panel"><h2>Übe musikalisch</h2><ol class="small"><li>Spiele zunächst nur den Grundton bei jedem Akkordwechsel.</li><li>Ergänze kurze Phrasen aus der Pentatonik und lass Pausen.</li><li>Wähle Terz und Septime als Zieltöne. Beim Moll-Blues kann die Durterz des V7 außerhalb der Moll-Pentatonik liegen.</li><li>Wechsle die Box und die Tonart erst, wenn du dich sicher fühlst.</li></ol><p class="small">Originale, synthetisch erzeugte Übungsbegleitung nach einem allgemeinen Blues-Schema. Standardstimmung. Kein Song-Mitschnitt; keine automatische Bewertung der Improvisation.</p></div>';
 const bindings={impRoot:'root',impForm:'form',impGroove:'groove',impScale:'scale',impBox:'box',impInstrument:'instrument',impFrets:'frets',impBpm:'bpm',impExercise:'exercise',impLoop:'loop',impBass:'bass',impComp:'comp',impDrums:'drums',impTargets:'targets'};
 for(const [id,key] of Object.entries(bindings)){const el=impEl(id);el.onchange=e=>{if(impRun||impStarting)return;const t=e.target,v=t.type==='checkbox'?t.checked:['root','bpm','frets'].includes(key)?Number(t.value):t.value;impPrefs[key]=key==='bpm'?Math.max(40,Math.min(180,Math.round(v||80))):v;if(key==='instrument')impPrefs.frets=guitarTypes[v].default;storage.set('improvPrefs',impPrefs);impPage()}}
 impEl('impVolume').oninput=e=>{impPrefs.volume=Number(e.target.value);storage.set('improvPrefs',impPrefs);impText('impVolumeLabel',impPrefs.volume+' %');if(impMaster&&impRun)impMaster.gain.setTargetAtTime(impPrefs.volume/100*.78,impRun.ctx.currentTime,.025)};
 if(impEl('impApply'))impEl('impApply').onclick=()=>{if(impRun||impStarting)return;try{impCustomProgression(impEl('impCustom').value);impPrefs.custom=impEl('impCustom').value;storage.set('improvPrefs',impPrefs);impPage();}catch(e){impText('impCustomStatus',e.message);}};
 for(const key of ['bass','comp','drums']){const el=impEl('impMix-'+key);if(el)el.oninput=()=>{impPrefs.mix[key]=Number(el.value);if(impRun)impRun.config.mix[key]=Number(el.value);storage.set('improvPrefs',impPrefs);};}
 if(typeof gsRecStart==='function'){impEl('gsRecStart').onclick=gsRecStart;impEl('gsRecStop').onclick=()=>gsRecStop();gsRecControls();}
 impEl('impStart').onclick=impStart;impEl('impStop').onclick=()=>impStop();
 impDisplay(0,-1,0,false,true);
}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||typeof page==='undefined'||page!=='improv')return;if(b.dataset.impBar!==undefined&&!impRun&&!impStarting)impDisplay(Number(b.dataset.impBar),-1,0,false,true);if(b.dataset.impMidi!==undefined){const token=impEpoch;context().then(()=>{if(page==='improv'&&token===impEpoch)pluck(Number(b.dataset.impMidi),audio.currentTime,.85)}).catch(()=>{})}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&(impRun||impStarting))impStop('Begleitung beim Tabwechsel gestoppt.')});
window.addEventListener('pagehide',()=>{if(impRun||impStarting)impStop()});
