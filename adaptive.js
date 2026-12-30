/* Guitar Studio 1.5: distinct exercises, first-attempt mastery, local skill history. */
'use strict';
const gsSkillModes={find:'Ton finden',name:'Ton benennen',stringFind:'Ton auf bestimmter Saite',octave:'Oktaven finden',interval:'Intervalle finden',allNotes:'Alle Tonpositionen',chordQuiz:'Akkordtöne finden',scaleQuiz:'Tonleitertöne finden',rhythm:'Rhythmus',pitch:'Tonerkennung',earInterval:'Gehör · Intervalle',earChord:'Gehör · Akkorde',earScale:'Gehör · Tonleitern',earMelody:'Gehör · Melodien',earNote:'Gehör · Töne'};
const gsQuizModes=['find','name','stringFind','octave','interval','allNotes','chordQuiz','scaleQuiz'];
const gsIntervals=[{n:2,name:'große Sekunde'},{n:3,name:'kleine Terz'},{n:4,name:'große Terz'},{n:5,name:'reine Quarte'},{n:7,name:'reine Quinte'},{n:9,name:'große Sexte'},{n:10,name:'kleine Septime'},{n:11,name:'große Septime'}];
function gsSkillData(){try{return JSON.parse(localStorage.getItem('gs-skills'))||{}}catch{return {}}}
function gsSkillWrite(data){try{localStorage.setItem('gs-skills',JSON.stringify(data));return true}catch{return false}}
function gsSkillAdd({mode,pc=null,s=null,f=null,correct,total=1,bpm=null}){
 if(!Object.hasOwn(gsSkillModes,mode)||!Number.isInteger(correct)||!Number.isInteger(total)||total<1||correct<0||correct>total||typeof crypto==='undefined')return;
 const data=gsSkillData(),id=gsSyncId();data[id]={mode,pc,s,f,correct,total,bpm,at:new Date().toISOString()};
 if(gsSkillWrite(data))gsSyncSchedule();
}
function gsSkillMerge(records){const data=gsSkillData();let changed=false;for(const [k,v] of Object.entries(records||{}))if(k.startsWith('skill:')&&v&&Object.hasOwn(gsSkillModes,v.mode)&&!Object.hasOwn(data,k.slice(6))){data[k.slice(6)]=v;changed=true}if(changed){gsSkillWrite(data);if(typeof page!=='undefined'&&page==='skills')gsSkillPage()}return changed}
function gsSkillMissing(records,features=[]){return Object.entries(gsSkillData()).filter(([id,v])=>!Object.hasOwn(records,'skill:'+id)&&(!v.mode.startsWith('ear')||features.includes('ear-v1'))).map(([id,value])=>({id:'skill.'+id,key:'skill:'+id,value,seed:true}))}
function gsSkillRecent(data,limit=250){return Object.values(data).filter(x=>x&&Object.hasOwn(gsSkillModes,x.mode)).sort((a,b)=>String(b.at).localeCompare(String(a.at))).slice(0,limit)}
function gsSkillStats(rows){return rows.reduce((a,x)=>({correct:a.correct+x.correct,total:a.total+x.total}),{correct:0,total:0})}
function gsSkillRate(stat){return stat.total?Math.round(stat.correct/stat.total*100):null}
function gsSkillGroups(rows,key){const groups={};for(const r of rows){const k=r[key];if(k===null||k===undefined)continue;const g=groups[k]??={correct:0,total:0};g.correct+=r.correct;g.total+=r.total}return groups}
function gsSkillWeight(q,rows,mode){
 const relevant=rows.filter(x=>x.mode===mode),note=q.pc==null?[]:relevant.filter(x=>x.pc===q.pc),pos=q.s==null?[]:relevant.filter(x=>x.s===q.s&&x.f===q.f),saite=q.s==null?[]:relevant.filter(x=>x.s===q.s);
 const risk=a=>{const s=gsSkillStats(a);return (s.total-s.correct+1)/(s.total+2)};
 return 1+3*risk(note)+2*risk(pos)+risk(saite)+(!note.length?2:0)+(!pos.length&&q.s!=null?1:0);
}
function gsSkillPick(items,mode,adaptive=true,random=Math.random,previous=null,rows=gsSkillRecent(gsSkillData())){
 let pool=items;if(previous&&items.length>1){const same=q=>q.pc===previous.pc&&q.s===previous.s&&q.f===previous.f&&q.interval===previous.interval;const alternatives=items.filter(q=>!same(q));if(alternatives.length)pool=alternatives}if(!pool.length)return null;
 if(!adaptive)return pool[Math.floor(random()*pool.length)];
 const weights=pool.map(q=>gsSkillWeight(q,rows,mode));let n=random()*weights.reduce((a,b)=>a+b,0);for(let i=0;i<pool.length;i++){n-=weights[i];if(n<0)return pool[i]}return pool.at(-1);
}
function gsPosKey(p){return p.s+':'+p.f}
function gsMakeQuestions(mode,pool,allPositions,pattern,root){
 if(mode==='find'||mode==='allNotes')return [...new Set(pool.map(x=>x.pc))].map(pc=>({pc,...(mode==='allNotes'?{positions:pool.filter(x=>x.pc===pc).map(gsPosKey)}:{})}));
 if(mode==='name')return pool;
 if(mode==='stringFind')return [...new Map(pool.map(p=>[p.s+':'+p.pc,{pc:p.pc,s:p.s}])).values()];
 if(mode==='octave')return pool.flatMap(origin=>[12,-12].flatMap(delta=>{const positions=allPositions.filter(p=>p.midi===origin.midi+delta&&p.s!==origin.s);return positions.length?[{...origin,delta,positions:positions.map(gsPosKey),targetMidi:origin.midi+delta}]:[]}));
 if(mode==='interval')return pool.flatMap(origin=>gsIntervals.flatMap(i=>{const pc=(origin.pc+i.n)%12,positions=allPositions.filter(p=>p.pc===pc);return positions.length?[{...origin,interval:i.n,intervalName:i.name,targetPc:pc,positions:positions.map(gsPosKey)}]:[]}));
 if(mode==='chordQuiz'||mode==='scaleQuiz'){const tones=pattern.formula.map(d=>(root+d)%12);return tones.every(pc=>allPositions.some(p=>p.pc===pc))?[{pc:root,tones}]:[]}
 return [];
}
function gsSkillRecommendation(rows){
 const modes=gsSkillGroups(rows.filter(r=>gsQuizModes.includes(r.mode)),'mode');
 const enough=Object.entries(modes).filter(([,s])=>s.total>=3).sort((a,b)=>gsSkillRate(a[1])-gsSkillRate(b[1]));
 const weakest=enough.find(([,s])=>gsSkillRate(s)<80);
 if(weakest)return {mode:weakest[0],text:'Wiederhole '+gsSkillModes[weakest[0]]+' – '+gsSkillRate(weakest[1])+' % im jüngsten Training.'};
 const next=['name','stringFind','allNotes','octave','interval','chordQuiz','scaleQuiz'].find(m=>!modes[m]||modes[m].total<3)||'name';
 return {mode:next,text:'Trainiere '+gsSkillModes[next]+' für mehr Sicherheit auf dem gesamten Griffbrett.'};
}
function gsSkillBar(label,s){const rate=gsSkillRate(s);return '<div class="skill-row"><div class="row space"><strong>'+esc(label)+'</strong><span class="small">'+(rate===null?'Noch nicht geübt':rate+' % · '+s.total+' Versuche')+'</span></div><div class="skill-meter"><span style="width:'+(rate??0)+'%"></span></div></div>'}
function gsSkillPage(){
 const rows=gsSkillRecent(gsSkillData()),groups=gsSkillGroups(rows,'mode'),fretRows=rows.filter(r=>gsQuizModes.includes(r.mode)),notes=gsSkillGroups(fretRows,'pc'),saiten=gsSkillGroups(fretRows,'s'),rec=gsSkillRecommendation(rows),sum=gsSkillStats(fretRows),rhythm=gsSkillStats(rows.filter(x=>x.mode==='rhythm')),pitch=gsSkillStats(rows.filter(x=>x.mode==='pitch'));
 const tempo=rows.filter(x=>x.mode==='rhythm'&&x.bpm!==null&&x.total>=8&&gsSkillRate(x)>=80).reduce((max,x)=>Math.max(max,x.bpm),0);
 const regions=[[0,5],[6,12],[13,17],[18,24]];
 const empty={correct:0,total:0},sync=typeof gsSyncSettings==='function'&&gsSyncSettings();
 $('#content').innerHTML='<div class="eyebrow">Persönliche Leistungsübersicht</div><h1>Adaptives Training</h1><div class="panel"><h2>Deine nächste Übung</h2><p>'+esc(rec.text)+'</p><button class="primary" data-skill-start="'+rec.mode+'">Empfohlene Übung starten →</button><p class="small">Die Auswahl gewichtet wenig geübte und häufig falsch beantwortete Positionen stärker. Grundlage sind bis zu 250 jüngste Trainingsergebnisse; noch keine Bewertung bei fehlenden Daten.</p></div><div class="panel"><h2>Deine Leistung</h2><div class="rhythm-results-grid">'+[['Griffbrett',sum],['Rhythmus',rhythm],['Tonhöhe',pitch]].map(([label,s])=>'<div><strong>'+(gsSkillRate(s)===null?'–':gsSkillRate(s)+' %')+'</strong><small>'+label+' · '+s.total+' Versuche</small></div>').join('')+'</div>'+(tempo?'<p class="small">Höchstes beobachtetes Tempo mit mindestens 80 % pünktlichen Anschlägen (mind. 8 Ziele): <strong>'+tempo+' BPM</strong></p>':'')+'<p class="small">Griffbrett: erste Antwort pro Frage. Rhythmus: pünktliche Anschläge. Tonhöhe: korrekte Einzeltöne; beim Mitspieltrainer werden auch Fehlversuche und übersprungene Töne berücksichtigt.</p><div class="skill-columns"><div><h3>Übungsformen</h3>'+Object.entries(gsSkillModes).map(([m,l])=>gsSkillBar(l,groups[m]||empty)).join('')+'</div><div><h3>Tonkenntnis</h3>'+trainNames.map((n,i)=>gsSkillBar(n,notes[i]||empty)).join('')+'<h3>Saiten</h3>'+stringLabels.map((n,i)=>gsSkillBar((i+1)+'. Saite ('+n+')',saiten[i+1]||empty)).join('')+'<h3>Ausgangslagen</h3>'+regions.map(([a,b])=>gsSkillBar('Bund '+a+'–'+b,gsSkillStats(fretRows.filter(r=>r.f!==null&&r.f>=a&&r.f<=b)))).join('')+'</div></div></div><div class="panel"><h2>Synchronisierung</h2><p class="small">'+(sync?'Deine neuen Trainingsergebnisse werden mit einer aktualisierten Praim-API übertragen. Bis dahin bleiben sie auf diesem Gerät gespeichert.':'Lokal gespeichert. Verbinde den Praim unter Mein Lernstand, um Ergebnisse zwischen Geräten zu synchronisieren.')+'</p><button data-page="sync">Mein Lernstand →</button></div>';
}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(b?.dataset.skillStart&&gsQuizModes.includes(b.dataset.skillStart)){trainPrefs.mode=b.dataset.skillStart;trainPrefs.adaptive=true;trainSave();go('trainer')}});
