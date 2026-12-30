/* Guitar Studio 1.9–2.1: original ear exercises, daily plan, fretboard mastery. */
'use strict';
const gsEarModes={earInterval:'Intervalle erkennen',earChord:'Akkordtypen erkennen',earScale:'Tonleitern erkennen',earMelody:'Melodisches Gedächtnis',earNote:'Gehörten Ton auf Saite finden'};
const gsEarChordTypes=[['Dur',[0,4,7]],['Moll',[0,3,7]],['Vermindert',[0,3,6]],['Übermäßig',[0,4,8]]];
const gsEarScaleTypes=[['Dur',[0,2,4,5,7,9,11,12]],['Natürlich Moll',[0,2,3,5,7,8,10,12]],['Moll-Pentatonik',[0,3,5,7,10,12]],['Blues',[0,3,5,6,7,10,12]]];
const gsEarIntervals=[2,3,4,5,7,9,10,12];
let gsEarMode='earInterval',gsEarQ=null,gsEarAnswer=[],gsEarRated=false,gsEarHeard=false,gsEarFeedback='',gsEarCorrect=false;
function gsEarQuestion(mode,rand=Math.random){
 const pick=a=>a[Math.floor(rand()*a.length)],root=55+Math.floor(rand()*8);
 if(mode==='earInterval'){const interval=pick(gsEarIntervals);return {root,notes:[root,root+interval],choices:gsEarIntervals.map(i=>({label:i===12?'Oktave':thIntervalNames[i],value:String(i)})),answer:String(interval),block:false}}
 if(mode==='earChord'||mode==='earScale'){const types=mode==='earChord'?gsEarChordTypes:gsEarScaleTypes,answer=pick(types);return {root,notes:answer[1].map(n=>root+n),choices:types.map(([l])=>({label:l,value:l})),answer:answer[0],block:mode==='earChord'}}
 if(mode==='earMelody'){const base=60,notes=Array.from({length:4},()=>base+pick([0,2,4,5,7,9,11]));return {root:base,notes,choices:[0,2,4,5,7,9,11].map(pc=>({label:thPitchNames[pc],value:String(pc)})),answer:notes.map(n=>String(n%12)),block:false}}
 const s=1+Math.floor(rand()*6),f=1+Math.floor(rand()*11),base=[64,59,55,50,45,40][s-1];return {root:base,notes:[base+f],s,f,choices:Array.from({length:13},(_,i)=>({label:'Bund '+i,value:String(i)})),answer:String(f),block:false};
}
function gsEarNew(){stop();gsEarQ=gsEarQuestion(gsEarMode);gsEarAnswer=[];gsEarRated=false;gsEarHeard=false;gsEarFeedback='';gsEarCorrect=false;gsEarRender()}
function gsEarPlay(reference=false){
 if(!gsEarQ)return;stop();const token=playToken,q=gsEarQ;
 context().then(()=>{if(page!=='ear'||token!==playToken)return;let notes=reference?[q.root]:q.notes,step=q.block?.025:gsEarMode==='earMelody'?.55:.43;
 notes.forEach((n,i)=>pluck(n,audio.currentTime+.04+i*step,q.block?1.6:.6));if(!reference){gsEarHeard=true;gsEarRender()}}).catch(()=>{gsEarFeedback='Audio konnte nicht gestartet werden.';gsEarRender()})
}
function gsEarGrade(value){
 if(gsEarRated||!gsEarHeard||!gsEarQ)return;
 if(gsEarMode==='earMelody'){
  gsEarAnswer.push(value);if(gsEarAnswer.length<gsEarQ.answer.length){gsEarRender();return}
  gsEarCorrect=gsEarAnswer.every((n,i)=>n===gsEarQ.answer[i]);
 }else gsEarCorrect=value===gsEarQ.answer;
 gsEarRated=true;gsSkillAdd({mode:gsEarMode,correct:gsEarCorrect?1:0});
 const solution=Array.isArray(gsEarQ.answer)?gsEarQ.answer.map(x=>thPitchNames[Number(x)]).join(' – '):gsEarQ.choices.find(x=>x.value===gsEarQ.answer)?.label;
 gsEarFeedback=(gsEarCorrect?'✓ Richtig! ':'Noch nicht richtig. ' )+'Lösung: '+solution;gsEarRender();
}
function gsEarPage(){gsEarMode=storage.get('earMode','earInterval');if(!Object.hasOwn(gsEarModes,gsEarMode))gsEarMode='earInterval';gsEarNew()}
function gsEarRender(){
 const q=gsEarQ,stat=gsSkillStats(gsSkillRecent(gsSkillData()).filter(x=>x.mode===gsEarMode)),melody=gsEarMode==='earMelody',note=gsEarMode==='earNote';
 const text=melody?'Höre die vier Töne und wähle sie in derselben Reihenfolge. C4 ist dein Referenzton. Spiele sie anschließend auf deiner Gitarre nach.':note?'Höre zuerst die leere '+q.s+'. Saite ('+stringLabels[q.s-1]+') als Referenz. Finde den gehörten Zielton auf derselben Saite.':'Höre aufmerksam zu und entscheide, welche '+(gsEarMode==='earInterval'?'Intervallgröße':gsEarMode==='earChord'?'Akkordqualität':'Tonleiter')+' du hörst.';
 $('#content').innerHTML='<div class="eyebrow">Aktives Hören</div><h1>Gehörbildung</h1><div class="panel"><div class="train-tabs">'+Object.entries(gsEarModes).map(([m,l])=>'<button data-ear-mode="'+m+'" class="'+(m===gsEarMode?'active':'')+'">'+esc(l)+'</button>').join('')+'</div><h2>'+esc(gsEarModes[gsEarMode])+'</h2><p>'+esc(text)+'</p><div class="row"><button id="gsEarHear" class="primary">♪ Aufgabe anhören</button>'+(melody||note?'<button id="gsEarReference">Referenzton</button>':'')+'<button id="gsEarNext">Neue Aufgabe →</button></div>'+(melody?'<p class="tip">Deine Folge: '+(gsEarAnswer.map(x=>thPitchNames[Number(x)]).join(' – ')||'Noch keine Töne')+' ('+gsEarAnswer.length+'/4)</p><button id="gsEarUndo" '+(!gsEarAnswer.length||gsEarRated?'disabled':'')+'>Letzten Ton entfernen</button>':'')+'<div class="gs-choice-grid">'+q.choices.map(x=>'<button data-ear-answer="'+esc(x.value)+'" '+(!gsEarHeard||gsEarRated?'disabled':'')+'>'+esc(x.label)+'</button>').join('')+'</div><p class="mic-feedback" role="status" data-state="'+(gsEarRated?(gsEarCorrect?'good':'bad'):'')+'">'+esc(gsEarFeedback||'Höre die Aufgabe, bevor du antwortest.')+'</p><p class="small">Erste Antworten: '+stat.correct+' / '+stat.total+(stat.total?' · '+gsSkillRate(stat)+' %':'')+'</p></div><div class="panel"><h2>Vom Hören zum Spielen</h2><p>Sing oder summe den gehörten Ton, bevor du ihn auf der Gitarre suchst. Nutze anschließend das Griffbrett-Training, um denselben Ton in anderen Lagen zu finden.</p><button data-page="trainer">Griffbrett-Training →</button></div>';
 $('#gsEarHear').onclick=()=>gsEarPlay();$('#gsEarNext').onclick=gsEarNew;if(melody||note)$('#gsEarReference').onclick=()=>gsEarPlay(true);if(melody)$('#gsEarUndo').onclick=()=>{gsEarAnswer.pop();gsEarRender()};
}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||page!=='ear')return;if(b.dataset.earMode){gsEarMode=b.dataset.earMode;storage.set('earMode',gsEarMode);gsEarNew()}if(b.dataset.earAnswer!==undefined)gsEarGrade(b.dataset.earAnswer)});

function gsDailyBuild(prefs,recommendation,skill,tech,day){
 const minutes=prefs.minutes,weights=[.15,.20,.25,.20,.20],sizes=weights.map(w=>Math.max(1,Math.floor(w*minutes)));let rest=minutes-sizes.reduce((a,b)=>a+b,0);for(let i=0;rest>0;i++,rest--)sizes[i%5]++;
 const focus=prefs.focus,application=focus==='classic'?'repertoire':focus==='finger'?'repertoire':'improv';
 return [
  {name:tech.name,desc:'Technik und Aufwärmen',lesson:tech.id},
  {name:gsSkillModes[skill.mode],desc:'Griffbrett: '+skill.text,skill:skill.mode},
  {name:recommendation.main.name,desc:recommendation.due.some(d=>d.lesson.id===recommendation.main.id)?'Fällige Wiederholung':'Kurslektion',lesson:recommendation.main.id},
  {name:'Gehörbildung',desc:'Hören, erkennen und nachspielen',page:'ear'},
  {name:application==='improv'?'Improvisation':'Eigenes Stück',desc:'Musikalische Anwendung',page:application}
 ].map((t,i)=>({...t,minutes:sizes[i],key:'daily.'+day+'.'+i}));
}
function gsDailyPanel(prefs,result){
 const day=studyDate(),tech=courses.find(c=>c.id==='technique')?.lessons||[],next=tech.find(l=>!done.includes(l.id))||tech[0];if(!next)return '';
 const tasks=gsDailyBuild(prefs,result,gsSkillRecommendation(gsSkillRecent(gsSkillData())),next,day),history=studyLog(),completed=new Set(history.map(h=>h.syncId));
 return '<div class="panel"><div class="row space"><h2>Deine heutige Einheit · Adaptiv</h2><strong>'+prefs.minutes+' Minuten</strong></div><div class="study-tasks">'+tasks.map(t=>'<div class="study-task"><div class="study-duration">'+t.minutes+'<small>min</small></div><div class="study-task-text"><strong>'+esc(t.name)+'</strong><span>'+esc(t.desc)+'</span></div><div class="row"><button '+(t.lesson?'data-open="'+t.lesson+'"':t.skill?'data-skill-start="'+t.skill+'"':'data-page="'+t.page+'"')+'>Start →</button><button data-daily-log="'+t.key+'" data-daily-min="'+t.minutes+'" '+(completed.has(t.key)?'disabled':'')+'>'+(completed.has(t.key)?'✓ Erledigt':'Protokollieren')+'</button></div></div>').join('')+'</div><p class="small">Protokolliere nur eine tatsächlich absolvierte Aufgabe. Die Minuten werden als freie Übungszeit gespeichert und mit dem Praim synchronisiert; Kursbewertungen erfolgen weiterhin separat.</p></div>';
}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||page!=='plan'||!b.dataset.dailyLog)return;const id=b.dataset.dailyLog,minutes=Number(b.dataset.dailyMin),history=studyLog();if(!/^daily\.\d{4}-\d{2}-\d{2}\.[0-4]$/.test(id)||!Number.isInteger(minutes)||minutes<1||minutes>60||history.some(h=>h.syncId===id))return;history.push({id:'free',date:studyDate(),minutes,rating:'solid',syncId:id});storage.set('studyHistory',history);studyPlanPage()});

function gsTriadVoicings(root,minor,group,max){
 const tuning=[64,59,55,50,45,40],tones=[root,(root+(minor?3:4))%12,(root+7)%12],s=Number(group),out=[];
 const sets=[s,s+1,s+2].map(n=>Array.from({length:max+1},(_,f)=>({s:n,f,midi:tuning[n-1]+f,pc:(tuning[n-1]+f)%12})).filter(p=>tones.includes(p.pc)));
 for(const a of sets[0])for(const b of sets[1])for(const c of sets[2]){
  const notes=[a,b,c];if(new Set(notes.map(x=>x.pc)).size!==3)continue;
  const frets=notes.map(n=>n.f);if(Math.max(...frets)-Math.min(...frets)>4)continue;
  const bass=notes.reduce((min,x)=>x.midi<min.midi?x:min,notes[0]),inversion=tones.indexOf(bass.pc);
  out.push({notes,inversion,lo:Math.min(...frets),hi:Math.max(...frets)});
 }
 return out.sort((a,b)=>a.lo-b.lo||a.inversion-b.inversion);
}
function gsBoxConnection(root,box,max){
 const base=((root-4)%12+12)%12,rawA=thPentBoxes[box],rawB=thPentBoxes[(box+1)%5],wrap=box===4?12:0;
 // Transpose the two adjacent boxes together. Near the end of a short neck,
 // retain only physically playable notes, instead of moving a single box by an octave.
 const candidates=[-24,-12,0,12,24].map(shift=>{
  const a=rawA.map(pair=>pair.map(f=>base+shift+f)),b=rawB.map(pair=>pair.map(f=>base+shift+wrap+f));
  const legal=f=>f>=0&&f<=max;
  return {a,b,score:a.flat().filter(legal).length+b.flat().filter(legal).length,shared:a.reduce((sum,p,i)=>sum+p.filter(f=>legal(f)&&b[i].includes(f)).length,0),shift};
 }).sort((a,b)=>b.score-a.score||b.shared-a.shared||Math.abs(a.shift)-Math.abs(b.shift));
 const {a,b}=candidates[0],points=[];
 for(let i=0;i<6;i++)for(const f of new Set([...a[i],...b[i]]))if(f>=0&&f<=max)points.push({s:6-i,f,midi:thTuning[i]+f,kind:a[i].includes(f)&&b[i].includes(f)?'root':a[i].includes(f)?'scale':'guide'});
 return points;
}
let gsMasterPrefs=null,gsMasterIndex=0;
function gsMasterBoard(points,lo,hi,type){
 const n=hi-lo+1,lookup=new Map(points.map(p=>[p.s+':'+p.f,p]));let h='<span class="fret-number" style="grid-column:1;grid-row:1">Bund</span><div class="fret-wood" aria-hidden="true" style="grid-column:'+(lo===0?3:2)+' / '+(n+2)+'"></div>';
 for(let f=lo;f<=hi;f++){const col=f-lo+2;h+='<span class="fret-number" style="grid-column:'+col+';grid-row:1">'+f+'</span><div class="fret-wire '+(f===0?'nut':'')+'" style="grid-column:'+col+'"></div>';if([3,5,7,9,12,15,17,19,21,24].includes(f))h+='<div class="fret-inlay" style="grid-column:'+col+'"><i></i>'+(f===12||f===24?'<i></i>':'')+'</div>'}
 strings.forEach((m,i)=>{h+='<span class="string-label" style="grid-column:1;grid-row:'+(i+2)+'">'+stringLabels[i]+'</span>';for(let f=lo;f<=hi;f++){const p=lookup.get((i+1)+':'+f),kind=p?'imp-'+(p.kind||'scale'):'train-blank';h+='<button class="fret-cell '+kind+(f===0?' open-cell':'')+'" data-master-midi="'+(m+f)+'" style="grid-column:'+(f-lo+2)+';grid-row:'+(i+2)+';--string-thickness:'+([1,1.3,1.7,2.1,2.6,3.2][i])+'px" aria-label="'+esc(thPitchNames[(m+f)%12]+' Saite '+(i+1)+' Bund '+f)+'"><span class="note-dot">'+(p?esc(thPitchNames[(m+f)%12]):'·')+'</span></button>'}});
 return '<div class="fretboard-scroll"><div class="fret" data-instrument="'+type+'" style="--fret-count:'+n+'">'+h+'</div></div>';
}
function gsMasterPage(){
 const raw=storage.get('masterPrefs',{});gsMasterPrefs={mode:['triad','boxes','caged'].includes(raw.mode)?raw.mode:'triad',root:Number.isInteger(raw.root)&&raw.root>=0&&raw.root<12?raw.root:9,minor:!!raw.minor,group:[1,2,3,4].includes(raw.group)?raw.group:1,box:Number.isInteger(raw.box)&&raw.box>=0&&raw.box<5?raw.box:0,instrument:guitarTypes[raw.instrument]?raw.instrument:'electric'};gsMasterIndex=0;gsMasterRender()
}
function gsMasterRender(){
 const p=gsMasterPrefs,max=guitarTypes[p.instrument].default,opts=(a,sel)=>a.map(([v,l])=>'<option value="'+esc(v)+'" '+(String(v)===String(sel)?'selected':'')+'>'+esc(l)+'</option>').join('');
 let points=[],detail='',choices='';
 if(p.mode==='triad'){
  const vs=gsTriadVoicings(p.root,p.minor,p.group,max);gsMasterIndex=Math.min(gsMasterIndex,Math.max(0,vs.length-1));const v=vs[gsMasterIndex],names=['Grundstellung','1. Umkehrung (Terz im Bass)','2. Umkehrung (Quinte im Bass)'];
  choices='<div class="gs-choice-grid">'+vs.map((v,i)=>'<button data-master-index="'+i+'" class="'+(i===gsMasterIndex?'active':'')+'">'+names[v.inversion]+' · Bund '+v.lo+'–'+v.hi+'</button>').join('')+'</div>';
  if(v){points=v.notes.map(n=>({...n,kind:n.pc===p.root?'root':'scale'}));detail='Spiele die drei markierten Töne zusammen oder nacheinander. '+names[v.inversion]+'. Nicht jedes Muster ist für jede Hand gleich bequem.'}
 }else if(p.mode==='boxes'){points=gsBoxConnection(p.root,p.box,max);detail='Grün = erste Box, Blau = Nachbarbox, Gold = gemeinsame Positionen. Verbinde die Lagen über gemeinsame Töne.'}
 else{const f=thCagedGrip(p.root,p.box,max);points=f.map((x,i)=>({s:6-i,f:x,midi:thTuning[i]+x,kind:(thTuning[i]+x)%12===p.root?'root':'scale'})).filter(n=>n.f>=0);detail='CAGED-Form '+thCaged[p.box].name+' – gleicher Dur-Akkord in einer anderen Lage. Nicht markierte Saiten nicht anschlagen.'}
 const lo=points.length?Math.max(0,Math.min(...points.map(n=>n.f))-1):0,hi=points.length?Math.min(max,Math.max(...points.map(n=>n.f))+1):5;
 $('#content').innerHTML='<div class="eyebrow">Lagen verbinden</div><h1>Griffbrett-Meisterschaft</h1><div class="panel"><div class="train-tabs">'+[['triad','Dreiklänge & Umkehrungen'],['boxes','Pentatonik-Boxen verbinden'],['caged','CAGED-Formen']].map(([m,l])=>'<button data-master-mode="'+m+'" class="'+(p.mode===m?'active':'')+'">'+l+'</button>').join('')+'</div><div class="rhythm-form"><label>Grundton<select id="masterRoot">'+opts(thPitchNames.map((x,i)=>[i,x]),p.root)+'</select></label><label>Gitarrentyp<select id="masterType">'+opts(Object.entries(guitarTypes).map(([k,v])=>[k,v.label]),p.instrument)+'</select></label>'+(p.mode==='triad'?'<label>Akkord<select id="masterMinor">'+opts([['0','Dur'],['1','Moll']],p.minor?'1':'0')+'</select></label><label>Saitengruppe<select id="masterGroup">'+opts([1,2,3,4].map(n=>[n,n+'–'+(n+2)]),p.group)+'</select></label>':'<label>'+ (p.mode==='boxes'?'Box':'Form')+'<select id="masterBox">'+opts([0,1,2,3,4].map(n=>[n,p.mode==='boxes'?'Box '+(n+1)+' → '+((n+1)%5+1):thCaged[n].name]),p.box)+'</select></label>')+'</div>'+choices+'<p class="tip">'+esc(detail||'Keine geeignete Griffposition gefunden.')+'</p>'+gsMasterBoard(points,lo,hi,p.instrument)+'<div class="row"><button id="masterHear" '+(!points.length?'disabled':'')+'>♪ Töne anhören</button><button data-page="improv">Improvisieren →</button></div></div><div class="panel"><h2>Transfer in dein Spiel</h2><p>Spiele einen Dreiklang in Grundstellung und beiden Umkehrungen. Wechsle dann die Saitengruppe und verbinde die nächstgelegenen Formen. Bei der Pentatonik spiele kurze Phrasen über die Grenze zweier Boxen.</p></div>';
 for(const [id,key] of [['masterRoot','root'],['masterType','instrument'],['masterMinor','minor'],['masterGroup','group'],['masterBox','box']]){const e=document.getElementById(id);if(e)e.onchange=()=>{p[key]=key==='instrument'?e.value:key==='minor'?e.value==='1':Number(e.value);gsMasterIndex=0;storage.set('masterPrefs',p);gsMasterRender()}}
 $('#masterHear').onclick=()=>{stop();const token=playToken;context().then(()=>{if(page==='mastery'&&token===playToken)points.slice().sort((a,b)=>a.midi-b.midi).forEach((n,i)=>pluck(n.midi,audio.currentTime+.04+i*(p.mode==='boxes'?.23:.055),.65))}).catch(()=>{})};
}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||page!=='mastery')return;if(b.dataset.masterMode){gsMasterPrefs.mode=b.dataset.masterMode;gsMasterIndex=0;storage.set('masterPrefs',gsMasterPrefs);gsMasterRender()}if(b.dataset.masterIndex!==undefined){gsMasterIndex=Number(b.dataset.masterIndex);gsMasterRender()}if(b.dataset.masterMidi!==undefined)context().then(()=>{if(page==='mastery')pluck(Number(b.dataset.masterMidi),audio.currentTime,.7)}).catch(()=>{})});
