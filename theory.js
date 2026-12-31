/* Guitar Studio: interactive harmony and fretboard theory; no bundled song material. */
'use strict';
const thKeys=[
 ['C',0,'Am',0,['C','D','E','F','G','A','H']],
 ['G',7,'Em',1,['G','A','H','C','D','E','Fis']],
 ['D',2,'Hm',2,['D','E','Fis','G','A','H','Cis']],
 ['A',9,'Fism',3,['A','H','Cis','D','E','Fis','Gis']],
 ['E',4,'Cism',4,['E','Fis','Gis','A','H','Cis','Dis']],
 ['H',11,'Gism',5,['H','Cis','Dis','E','Fis','Gis','Ais']],
 ['Fis',6,'Dism',6,['Fis','Gis','Ais','H','Cis','Dis','Eis']],
 ['Des',1,'Bm',-5,['Des','Es','F','Ges','As','B','C']],
 ['As',8,'Fm',-4,['As','B','C','Des','Es','F','G']],
 ['Es',3,'Cm',-3,['Es','F','G','As','B','C','D']],
 ['B',10,'Gm',-2,['B','C','D','Es','F','G','A']],
 ['F',5,'Dm',-1,['F','G','A','B','C','D','E']]
];
const thMajor=[0,2,4,5,7,9,11],thMinor=[0,2,3,5,7,8,10],thPent=[0,3,5,7,10],thTuning=[40,45,50,55,59,64];
const thPitchNames=['C','Cis','D','Es','E','F','Fis','G','As','A','B','H'];
const thIntervals=['1','♭2','2','♭3','3','4','♭5','5','♭6','6','♭7','7'];
const thIntervalNames=['Prime','kleine Sekunde','große Sekunde','kleine Terz','große Terz','Quarte','Tritonus','Quinte','kleine Sexte','große Sexte','kleine Septime','große Septime'];
const thCaged=[
 {name:'C',root:0,frets:[-1,3,2,0,1,0]},
 {name:'A',root:9,frets:[-1,0,2,2,2,0]},
 {name:'G',root:7,frets:[3,2,0,0,0,3]},
 {name:'E',root:4,frets:[0,2,2,1,0,0]},
 {name:'D',root:2,frets:[-1,-1,0,2,3,2]}
];
// Relative to the root on low E; 2 notes each string, low E to high e.
const thPentBoxes=[
 [[0,3],[0,2],[0,2],[0,2],[0,3],[0,3]],
 [[3,5],[2,5],[2,5],[2,4],[3,5],[3,5]],
 [[5,7],[5,7],[5,7],[4,7],[5,8],[5,7]],
 [[7,10],[7,10],[7,9],[7,9],[8,10],[7,10]],
 [[10,12],[10,12],[9,12],[9,12],[10,12],[10,12]]
];
const thMod=n=>((n%12)+12)%12;
function thKey(index,minor=false){
 const k=thKeys[index]||thKeys[0],root=thMod(k[1]+(minor?9:0)),names=minor?k[4].slice(5).concat(k[4].slice(0,5)):k[4].slice();
 return {index,minor,root,name:minor?k[2]:k[0],names,formula:minor?thMinor:thMajor,signature:k[3],signatureNotes:(k[3]>=0?['Fis','Cis','Gis','Dis','Ais','Eis']:['B','Es','As','Des','Ges']).slice(0,Math.abs(k[3])),major:k[0],relative:k[2]};
}
function thChords(key,seventh=false){
 return key.formula.map((interval,i)=>{
  const root=thMod(key.root+interval),steps=Array.from({length:seventh?4:3},(_,n)=>(i+2*n)%7),tones=steps.map(s=>thMod(key.root+key.formula[s])),names=steps.map(s=>key.names[s]),formula=tones.map(t=>thMod(t-root)),quality=formula[1]===4?'major':formula[2]===6?'dim':'minor';
  let suffix=quality==='major'?'':quality==='minor'?'m':'dim';
  if(seventh)suffix=quality==='major'?(formula[3]===11?'maj7':'7'):quality==='minor'?'m7':'m7♭5';
  const degree=(quality==='major'?['I','II','III','IV','V','VI','VII'][i]:['i','ii','iii','iv','v','vi','vii'][i])+(quality==='dim'?(seventh?'ø':'°'):'');
  return {root,tones,names,formula,degree,name:names[0]+suffix,quality};
 });
}
function thCagedGrip(root,shape,max=24){
 const model=thCaged[shape],offset=thMod(root-model.root);let frets=model.frets.map(f=>f<0?-1:f+offset);
 while(Math.max(...frets)>max&&Math.min(...frets.filter(f=>f>=0))>=12)frets=frets.map(f=>f<0?-1:f-12);
 return frets;
}
function thPentGrip(root,box,max=24){
 const base=thMod(root-4);let frets=thPentBoxes[box].map(pair=>pair.map(f=>base+f));
 while(Math.max(...frets.flat())>max&&Math.min(...frets.flat())>=12)frets=frets.map(pair=>pair.map(f=>f-12));
 return frets;
}
function thSpan(frets,max){const values=frets.flat().filter(f=>f>=0),lo=Math.min(...values),hi=Math.max(...values);return [Math.max(0,lo-1),Math.min(max,Math.max(hi+1,lo+4))]}
let thPrefs,thQuiz=null,thQuizAnswer=null,thEar=null,thEarAnswer=null;
function thPrefsLoad(){const p=storage.get('theoryPrefs',{});return {index:Number.isInteger(p.index)&&p.index>=0&&p.index<12?p.index:0,minor:!!p.minor,view:['scale','chords','caged','pent','intervals','quiz','ear'].includes(p.view)?p.view:'scale',degree:Number.isInteger(p.degree)&&p.degree>=0&&p.degree<7?p.degree:0,seventh:!!p.seventh,inversion:0,shape:Number.isInteger(p.shape)&&p.shape>=0&&p.shape<5?p.shape:0,box:Number.isInteger(p.box)&&p.box>=0&&p.box<5?p.box:0,interval:7,labels:p.labels==='intervals'?'intervals':'names',instrument:guitarTypes[p.instrument]?p.instrument:'electric'};}
function thSave(){storage.set('theoryPrefs',thPrefs)}
function thSound(notes,arpeggio=false){stop();const token=playToken;context().then(()=>{if(page!=='theory'||token!==playToken)return;notes.forEach((m,i)=>pluck(m,audio.currentTime+.025+i*(arpeggio ? .39 : .025),arpeggio ? .66 : 1.55))}).catch(()=>{})}
function thScaleMidi(key){return key.formula.map(x=>60+key.root+x).concat(72+key.root)}
function thChordMidi(chord,inversion=0){const notes=chord.formula.map(x=>60+chord.root+x);for(let n=0;n<inversion;n++)notes.push(notes.shift()+12);return notes}
function thCircleMarkup(key){
 let h='<div class="th-circle" role="group" aria-label="Quintenzirkel: äußere Durtonarten, innere Molltonarten"><div class="th-circle-outer"></div><div class="th-circle-inner"></div><div class="th-circle-core"><strong>'+esc(key.name)+'</strong><span>'+ (key.minor?'Moll':'Dur')+'</span><small>'+ (key.signature===0?'keine Vorzeichen':Math.abs(key.signature)+(key.signature>0?' ♯':' ♭'))+'</small></div>';
 for(let i=0;i<12;i++){
  const angle=i*Math.PI/6;
  for(const minor of [false,true]){const radius=minor?26.5:42.5,x=50+Math.sin(angle)*radius,y=50-Math.cos(angle)*radius,active=i===key.index&&minor===key.minor,label=thKeys[i][minor?2:0];
   h+='<button type="button" class="th-key '+(minor?'minor':'major')+(active?' chosen':'')+(i===key.index?' related':'')+'" style="left:'+x.toFixed(3)+'%;top:'+y.toFixed(3)+'%" data-th-key="'+i+'" data-th-minor="'+Number(minor)+'" aria-label="'+esc(label+(minor?' Molltonart':' Durtonart'))+'" aria-pressed="'+active+'">'+esc(label)+'</button>';
  }
 }
 return h+'</div><div class="th-circle-legend"><span>Außen: Dur</span><span>Innen: paralleles Moll</span><span>↻ Quinten aufwärts</span></div>';
}
function thBoard({root,names,formula,positions=null,start=0,end=12,muted=[],labels=thPrefs.labels}){
 const count=end-start+1,high=thTuning.slice().reverse(),noteNames=new Map(formula.map((d,i)=>[thMod(root+d),names[i]]));
 let h='<span class="fret-number" style="grid-column:1;grid-row:1">Bund</span>';
 if(end>0)h+='<div class="fret-wood" style="grid-column:'+(start===0?3:2)+' / '+(count+2)+'"></div>';
 for(let f=start;f<=end;f++){const col=f-start+2;h+='<span class="fret-number" style="grid-column:'+col+';grid-row:1">'+(f===0?'0':f)+'</span><div class="fret-wire '+(f===0?'nut':'')+'" style="grid-column:'+col+'"></div>';if([3,5,7,9,12,15,17,19,21,24].includes(f))h+='<div class="fret-inlay" style="grid-column:'+col+'"><i></i>'+(f%12===0?'<i></i>':'')+'</div>'}
 high.forEach((m,i)=>{const s=5-i,row=i+2;h+='<span class="string-label '+(muted.includes(s)?'muted-string':'')+'" style="grid-column:1;grid-row:'+row+'">'+['e','H','G','D','A','E'][i]+'</span>';for(let f=start;f<=end;f++){const pc=thMod(m+f),d=thMod(pc-root),on=positions?positions[s]?.includes(f):formula.includes(d),name=noteNames.get(pc)||thPitchNames[pc],text=labels==='intervals'?thIntervals[d]:name;
   h+='<button class="fret-cell '+(on?(d===0?'is-root':'is-scale'):'is-outside')+(f===0?' open-cell':'')+'" style="grid-column:'+(f-start+2)+';grid-row:'+row+';--string-thickness:'+(1+i*.36)+'px" data-th-midi="'+(m+f)+'" aria-label="'+esc(name+' · Saite '+(i+1)+' · Bund '+f)+'"><span class="note-dot">'+esc(text)+'</span></button>';
 }});
 return '<div class="fretboard-scroll"><div class="fret th-board" data-instrument="'+thPrefs.instrument+'" style="--fret-count:'+count+'">'+h+'</div></div><div class="th-board-legend"><span><i></i> Grundton</span><span><i></i> Weitere Töne</span><span>Standardstimmung · E–A–D–G–H–e</span></div>';
}
function thTones(names,formula){return '<div class="train-tone-list">'+names.map((n,i)=>'<span class="'+(formula[i]===0?'train-root':'')+'">'+esc(n)+' <small>'+thIntervals[formula[i]]+'</small></span>').join('')+'</div>'}
function thQuizNew(){const index=Math.floor(Math.random()*12),k=thKey(index),type=Math.floor(Math.random()*3),answer=type===0?k.relative:type===1?String(Math.abs(k.signature))+(k.signature===0?'':k.signature>0?' ♯':' ♭'):thKeys[(index+1)%12][0];let question=type===0?'Welche Molltonart gehört zu '+k.major+'-Dur?':type===1?'Welche Vorzeichen besitzt '+k.major+'-Dur?':'Welche Durtonart folgt im Uhrzeigersinn auf '+k.major+'?';let pool=type===0?thKeys.map(x=>x[2]):type===1?thKeys.map((_,i)=>{const n=thKeys[i][3];return String(Math.abs(n))+(n===0?'':n>0?' ♯':' ♭')}):thKeys.map(x=>x[0]);let distractors=[...new Set(pool)].filter(x=>x!==answer);for(let i=distractors.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[distractors[i],distractors[j]]=[distractors[j],distractors[i]]}const choices=[answer,...distractors.slice(0,3)];for(let i=choices.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[choices[i],choices[j]]=[choices[j],choices[i]]}thQuiz={question,choices,answer,index};thQuizAnswer=null}
function thEarNew(){const candidates=[2,3,4,5,7,9,10,11],answer=candidates[Math.floor(Math.random()*candidates.length)],pool=candidates.filter(n=>n!==answer);for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}const choices=[answer,...pool.slice(0,3)];for(let i=choices.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[choices[i],choices[j]]=[choices[j],choices[i]]}thEar={answer,choices};thEarAnswer=null}
function theoryPage(){if(typeof mtgPage==='function'&&storage.get('musicTheoryMode','guide')!=='tools'){mtgPage();return;}thPrefs=thPrefsLoad();if(!thQuiz)thQuizNew();if(!thEar)thEarNew();thRender()}
function thRender(){
 const key=thKey(thPrefs.index,thPrefs.minor),major=thKey(thPrefs.index),minor=thKey(thPrefs.index,true),max=guitarTypes[thPrefs.instrument].default;
 const signature=key.signature===0?'Keine Vorzeichen':Math.abs(key.signature)+(key.signature>0?' Kreuzvorzeichen':' B-Vorzeichen')+' · '+key.signatureNotes.join(', ');
 const tabs=[['scale','Tonleiter'],['chords','Stufenakkorde'],['caged','CAGED'],['pent','Pentatonik'],['intervals','Intervalle'],['quiz','Quintenzirkel-Quiz'],['ear','Gehörtraining']];
 let content='';
 if(thPrefs.view==='scale'){
  content='<h2>'+esc(key.name+(key.minor?' · Natürlich Moll':'-Dur'))+'</h2>'+thTones(key.names,key.formula)+'<p class="small">Ganz- und Halbtonschritte: '+(key.minor?'G – H – G – G – H – G – G':'G – G – H – G – G – G – H')+'</p><div class="row"><button data-th-action="hearScale">▶ Tonleiter hören</button><button data-th-action="trainer">Im Griffbrett-Trainer öffnen</button></div>'+thBoard({root:key.root,names:key.names,formula:key.formula,start:0,end:max});
 }else if(thPrefs.view==='chords'){
  const chords=thChords(key,thPrefs.seventh),chord=chords[thPrefs.degree],ordered=chord.names.slice(thPrefs.inversion).concat(chord.names.slice(0,thPrefs.inversion));
  content='<div class="row space"><h2>Stufenakkorde · '+esc(key.name)+'</h2><label><input id="thSeventh" type="checkbox" '+(thPrefs.seventh?'checked':'')+'> Septakkorde</label></div><div class="th-chord-grid">'+chords.map((c,i)=>'<button data-th-degree="'+i+'" class="'+(i===thPrefs.degree?'active':'')+'"><small>'+c.degree+'</small><strong>'+esc(c.name)+'</strong></button>').join('')+'</div><h3>'+esc(chord.degree+' · '+chord.name)+'</h3>'+thTones(chord.names,chord.formula)+'<div class="row"><label>Umkehrung <select id="thInversion">'+chord.names.map((_,i)=>'<option value="'+i+'" '+(i===thPrefs.inversion?'selected':'')+'>'+(i===0?'Grundstellung':i+'. Umkehrung')+'</option>').join('')+'</select></label><span class="small">'+esc(ordered.join(' – '))+' (von tief nach hoch)</span><button data-th-action="hearChord">▶ Akkord hören</button></div><p class="small">Das Griffbrett zeigt die Akkordtöne, nicht einen verbindlichen Fingersatz für die ausgewählte Umkehrung.</p>'+thBoard({root:chord.root,names:chord.names,formula:chord.formula,start:0,end:max});
 }else if(thPrefs.view==='caged'){
  const frets=thCagedGrip(major.root,thPrefs.shape,max),span=thSpan(frets,max),shape=thCaged[thPrefs.shape];
  content='<h2>CAGED · '+esc(major.name)+'-Dur</h2><p class="small">Fünf verschiebbare Dur-Akkordformen. '+(key.minor?'Für die gewählte Molltonart wird hier ihre parallele Durtonart verwendet.':'Wähle die Form, um denselben Akkord in einer anderen Lage zu finden.')+'</p><div class="th-five">'+thCaged.map((s,i)=>'<button data-th-shape="'+i+'" class="'+(i===thPrefs.shape?'active':'')+'">'+s.name+'-Form</button>').join('')+'</div><div class="row space"><h3>'+esc(major.name)+'-Dur · '+shape.name+'-Form</h3><button data-th-action="hearShape">▶ Griff hören</button></div><div class="th-frets">'+frets.map((f,i)=>'<span><small>'+['E','A','D','G','H','e'][i]+'</small><strong>'+ (f<0?'×':f)+'</strong></span>').join('')+'</div>'+thBoard({root:major.root,names:[major.names[0],major.names[2],major.names[4]],formula:[0,4,7],positions:frets.map(f=>[f]),muted:frets.map((f,i)=>f<0?i:-1).filter(i=>i>=0),start:span[0],end:span[1]})+'<p class="small">× = Saite nicht anschlagen. Formen wie C und G können als vollständige verschobene Griffe anspruchsvoll sein; zunächst Teilgriffe üben.</p>';
 }else if(thPrefs.view==='pent'){
  const frets=thPentGrip(minor.root,thPrefs.box,max),span=thSpan(frets,max),names=[minor.names[0],minor.names[2],minor.names[3],minor.names[4],minor.names[6]];
  content='<h2>'+esc(minor.name)+' · Moll-Pentatonik</h2><p class="small">'+(key.minor?'Fünf Positionen derselben Moll-Pentatonik.':'Moll-Pentatonik der parallelen Molltonart; dieselben Töne gehören zur Dur-Pentatonik von '+esc(major.name)+'.')+'</p>'+thTones(names,thPent)+'<div class="th-five">'+thPentBoxes.map((_,i)=>'<button data-th-box="'+i+'" class="'+(i===thPrefs.box?'active':'')+'">Position '+(i+1)+'</button>').join('')+'</div><div class="row space"><h3>Position '+(thPrefs.box+1)+' · Bund '+Math.min(...frets.flat())+'–'+Math.max(...frets.flat())+'</h3><button data-th-action="hearPent">▶ Position hören</button></div>'+thBoard({root:minor.root,names,formula:thPent,positions:frets,start:span[0],end:span[1]})+'<p class="small">Goldene Punkte sind die Grundtöne. Die Boxen können je nach Instrument um eine Oktave verschoben werden, damit sie auf das Griffbrett passen.</p>';
 }else if(thPrefs.view==='intervals'){
  const root=key.root,interval=thPrefs.interval,formula=interval===0?[0]:[0,interval],names=formula.map(x=>key.names[key.formula.indexOf(x)]||thPitchNames[thMod(root+x)]);
  content='<h2>Intervalle ab '+esc(key.names[0])+'</h2><div class="th-interval-grid">'+thIntervalNames.map((n,i)=>'<button data-th-interval="'+i+'" class="'+(i===interval?'active':'')+'"><strong>'+esc(thIntervals[i])+'</strong><small>'+esc(n)+'</small></button>').join('')+'</div><p>'+esc(thIntervalNames[interval])+' · '+interval+' Halbtonschritte · '+esc(names.join(' – '))+'</p><div class="row"><button data-th-action="hearInterval">▶ Nacheinander</button><button data-th-action="hearIntervalTogether">▶ Zusammen</button></div>'+thBoard({root,names,formula,start:0,end:max});
 }else if(thPrefs.view==='ear'){
  const stats=storage.get('theoryEar',{correct:0,total:0});
  content='<h2>Intervall-Gehörtraining</h2><p class="small">Richtig: '+stats.correct+' / '+stats.total+'</p><p>Höre die beiden Töne und entscheide, welches Intervall du erkennst. Du kannst beliebig oft anhören.</p><div class="row"><button class="primary" data-th-action="earPlay">▶ Töne hören</button><button data-th-action="earTogether">▶ Gleichzeitig</button></div><div class="th-quiz">'+thEar.choices.map(n=>'<button data-th-ear="'+n+'" '+(thEarAnswer!==null?'disabled':'')+' class="'+(thEarAnswer!==null?(n===thEar.answer?'th-right':n===thEarAnswer?'th-wrong':''):'')+'">'+esc(thIntervalNames[n])+'</button>').join('')+'</div>'+(thEarAnswer!==null?'<p class="th-feedback">'+(thEarAnswer===thEar.answer?'Richtig!':'Lösung: '+esc(thIntervalNames[thEar.answer]))+' · '+thEar.answer+' Halbtonschritte</p>':'')+'<button data-th-action="earNext">Nächste Frage →</button>';
 }else{
  const stats=storage.get('theoryQuiz',{correct:0,total:0});
  content='<h2>Quintenzirkel-Quiz</h2><p class="small">Richtig: '+stats.correct+' / '+stats.total+'</p><h3>'+esc(thQuiz.question)+'</h3><div class="th-quiz">'+thQuiz.choices.map((x,i)=>'<button data-th-answer="'+i+'" '+(thQuizAnswer!==null?'disabled':'')+' class="'+(thQuizAnswer!==null?(x===thQuiz.answer?'th-right':x===thQuizAnswer?'th-wrong':''):'')+'">'+esc(x)+'</button>').join('')+'</div>'+(thQuizAnswer!==null?'<p class="th-feedback">'+(thQuizAnswer===thQuiz.answer?'Richtig!':'Lösung: '+esc(thQuiz.answer))+'</p>':'')+'<button data-th-action="quizNext" class="primary">Nächste Frage →</button><p class="small">Der Quintenzirkel oben bleibt als Lernhilfe sichtbar.</p>';
 }
 $('#content').innerHTML='<div class="eyebrow">Verstehen & anwenden</div><h1>Musiktheorie</h1>'+ (typeof mtgReturnGuide==='function'?'<div class="mtg-entry-tools"><button id="mtgReturnGuide">← Zur Musiklehre</button></div>':'') +'<div class="panel th-hub"><div class="th-circle-side"><h2>Quintenzirkel</h2>'+thCircleMarkup(key)+'</div><div class="th-summary"><h2>'+esc(key.minor?key.name.slice(0,-1)+'-Moll':key.name+'-Dur')+'</h2><div class="th-signature">'+esc(signature)+'</div><div class="th-summary-rows"><div><span>Parallele Tonart</span><strong>'+esc(key.minor?major.name+'-Dur':minor.name)+'</strong></div><div><span>Subdominante (IV / iv)</span><strong>'+esc(thChords(key)[3].name)+'</strong></div><div><span>Dominante (V, bei natürlichem Moll: v)</span><strong>'+esc(thChords(key)[4].name)+'</strong></div></div><p class="small">Im Uhrzeigersinn kommt ein Kreuz hinzu; gegen den Uhrzeigersinn ein B. Jede Durtonart hat eine parallele Molltonart mit denselben Vorzeichen. H = englisch B, B = englisch B♭. Fis-Dur entspricht enharmonisch Ges-Dur.</p><div class="train-tone-list">'+key.names.map(n=>'<span>'+esc(n)+'</span>').join('')+'</div></div></div><div class="panel th-work"><div class="th-tabs">'+tabs.map(([v,label])=>'<button data-th-view="'+v+'" class="'+(v===thPrefs.view?'active':'')+'">'+label+'</button>').join('')+'</div><div class="th-controls"><label>Instrument <select id="thInstrument">'+Object.entries(guitarTypes).map(([v,g])=>'<option value="'+v+'" '+(v===thPrefs.instrument?'selected':'')+'>'+esc(g.label)+'</option>').join('')+'</select></label><label>Anzeige <select id="thLabels"><option value="names" '+(thPrefs.labels==='names'?'selected':'')+'>Notennamen</option><option value="intervals" '+(thPrefs.labels==='intervals'?'selected':'')+'>Intervalle</option></select></label></div><div class="th-content">'+content+'</div></div><div class="panel"><h3>In der Praxis</h3><p class="small">Vertiefe Tonleitern, Intervalle und Akkorde in den Noten- und TAB-Übungen.</p><div class="row">'+courses.find(c=>c.id==='theory').lessons.map(l=>'<button data-open="'+l.id+'">'+esc(l.name)+' →</button>').join('')+'</div></div>';
 if(typeof mtgReturnGuide==='function'&&$('#mtgReturnGuide'))$('#mtgReturnGuide').onclick=mtgReturnGuide;
 $('#thInstrument').onchange=e=>{thPrefs.instrument=e.target.value;thSave();thRender()};$('#thLabels').onchange=e=>{thPrefs.labels=e.target.value;thSave();thRender()};
 if($('#thSeventh'))$('#thSeventh').onchange=e=>{thPrefs.seventh=e.target.checked;thPrefs.inversion=0;thSave();thRender()};
 if($('#thInversion'))$('#thInversion').onchange=e=>{thPrefs.inversion=Number(e.target.value);thRender()};
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||page!=='theory'||!thPrefs)return;const d=b.dataset;
 if(d.thKey!==undefined){stop();thPrefs.index=Number(d.thKey);thPrefs.minor=d.thMinor==='1';thPrefs.degree=0;thPrefs.inversion=0;thSave();thRender();document.querySelector('[data-th-key="'+thPrefs.index+'"][data-th-minor="'+Number(thPrefs.minor)+'"]')?.focus({preventScroll:true});return}
 if(d.thView){stop();thPrefs.view=d.thView;thSave();thRender();return}
 for(const [attr,pref] of [['thDegree','degree'],['thShape','shape'],['thBox','box'],['thInterval','interval']])if(d[attr]!==undefined){stop();thPrefs[pref]=Number(d[attr]);if(pref==='degree')thPrefs.inversion=0;thSave();thRender();return}
 if(d.thMidi!==undefined){thSound([Number(d.thMidi)]);return}
 if(d.thEar!==undefined&&thEarAnswer===null){thEarAnswer=Number(d.thEar);const stats=storage.get('theoryEar',{correct:0,total:0});stats.total++;if(thEarAnswer===thEar.answer)stats.correct++;storage.set('theoryEar',stats);thRender();return}
 if(d.thAnswer!==undefined&&thQuizAnswer===null){thQuizAnswer=thQuiz.choices[Number(d.thAnswer)];const stats=storage.get('theoryQuiz',{correct:0,total:0});stats.total++;if(thQuizAnswer===thQuiz.answer)stats.correct++;storage.set('theoryQuiz',stats);thRender();return}
 if(!d.thAction)return;const key=thKey(thPrefs.index,thPrefs.minor),major=thKey(thPrefs.index),minor=thKey(thPrefs.index,true),max=guitarTypes[thPrefs.instrument].default;
 switch(d.thAction){
 case 'hearScale':thSound(thScaleMidi(key),true);break;
 case 'hearChord':thSound(thChordMidi(thChords(key,thPrefs.seventh)[thPrefs.degree],thPrefs.inversion));break;
 case 'hearShape':thSound(thCagedGrip(major.root,thPrefs.shape,max).map((f,i)=>f<0?null:thTuning[i]+f).filter(n=>n!==null));break;
 case 'hearPent':thSound(thPentGrip(minor.root,thPrefs.box,max).flatMap((f,i)=>f.map(n=>thTuning[i]+n)),true);break;
 case 'hearInterval':case 'hearIntervalTogether':thSound([60+key.root,60+key.root+thPrefs.interval],d.thAction==='hearInterval');break;
 case 'trainer':trainPrefs.mode='scale';trainPrefs.root=key.root;trainPrefs.scale=key.minor?'minorScale':'majorScale';trainPrefs.position='all';trainPrefs.instrument=thPrefs.instrument;trainPrefs.frets=max;trainSave();go('trainer');break;
 case 'quizNext':thQuizNew();thRender();break;
 case 'earPlay':case 'earTogether':thSound([60+key.root,60+key.root+thEar.answer],d.thAction==='earPlay');break;
 case 'earNext':stop();thEarNew();thRender();break;
 }
});
