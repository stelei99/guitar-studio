/* Guitar Studio 2.4 — curated exercises, independent from private imported scores.
   Two historical transcriptions from the explicitly public-domain 1837 Sor print;
   all other music is newly composed for this course, not an arrangement of a song. */
'use strict';
const gsFreeGenres={classical:'Klassik',blues:'Blues',fingerstyle:'Fingerstyle / Akustik',folk:'Folk',rock:'Rock'};
const gsFreeTuning=[64,59,55,50,45,40];
const gsFreeNote=(s,f,r=s>=4?'p':s===3?'i':s===2?'m':'a',l=f===0?0:Math.min(f,4))=>({s,f,r,l,m:gsFreeTuning[s-1]+f});
const gsFreeEvent=(duration,...notes)=>({duration,notes});
const gsFreeChords={
 C:[-1,3,2,0,1,0],G:[3,2,0,0,0,3],D:[-1,-1,0,2,3,2],A:[-1,0,2,2,2,0],E:[0,2,2,1,0,0],
 Am:[-1,0,2,2,1,0],Em:[0,2,2,0,0,0],Dm:[-1,-1,0,2,3,1],F:[-1,-1,3,2,1,1],
 G7:[3,2,0,0,0,1],E7:[0,2,0,1,0,0],A7:[-1,0,2,0,2,0],D7:[-1,-1,0,2,1,2],B7:[-1,2,1,2,0,2],
 Cmaj7:[-1,3,2,0,0,0],Am7:[-1,0,2,0,1,0],Em7:[0,2,0,0,0,0],Dsus2:[-1,-1,0,2,3,0],Asus2:[-1,0,2,2,0,0],
 Bm:[-1,2,4,4,3,2],Fmaj7:[-1,-1,3,2,1,0]
};
const gsFreeFingers={
 C:[0,3,2,0,1,0],G:[2,1,0,0,0,3],D:[0,0,0,1,3,2],A:[0,0,1,2,3,0],E:[0,2,3,1,0,0],Am:[0,0,2,3,1,0],Em:[0,2,3,0,0,0],Dm:[0,0,0,2,3,1],F:[0,0,3,2,1,1],
 G7:[3,2,0,0,0,1],E7:[0,2,0,1,0,0],A7:[0,0,2,0,3,0],D7:[0,0,0,2,1,3],B7:[0,2,1,3,0,4],Cmaj7:[0,3,2,0,0,0],Am7:[0,0,2,0,1,0],Em7:[0,2,0,0,0,0],Dsus2:[0,0,0,1,3,0],Asus2:[0,0,2,3,0,0],Bm:[0,1,3,4,2,1],Fmaj7:[0,0,3,2,1,0]
};
function gsFreeGrip(name){return gsFreeChords[name].map((f,i)=>f<0?null:gsFreeNote(6-i,f,undefined,gsFreeFingers[name][i])).filter(Boolean)}
function gsFreeArp(name,style,variant,level,bar,last){
 const g=gsFreeGrip(name), bass=g[0], lower=g[1], high=g.slice(-3),[a,b,c]=high;
 const e=gsFreeEvent;
 if(last)return [e(4,...g)];
 if(style==='folk'){
  const strum=(d,up=false)=>e(d,...g.map(n=>({...n,r:up?'↑':'↓'})));
  return level===1?(variant%2?[strum(2),e(1,bass),strum(1)]:[e(1,bass),strum(1),e(1,lower),strum(1)]):
   (bar%2?[e(1,bass),strum(.5),strum(.5,true),strum(1),strum(.5),strum(.5,true)]:[strum(1),e(.5),strum(.5,true),e(1,lower),strum(.5),strum(.5,true)]);
 }
 if(style==='classical'&&level===1){
  const patterns=[[bass,a,b,c],[bass,c,b,a],[bass,b,a,c],[bass,a,c,b],[bass,c,a,b],[bass,lower,b,c],[bass,b,c,b]];
  return patterns[(variant+Math.floor(bar/2))%patterns.length].map(n=>e(1,n));
 }
 if(style==='classical'){
  const patterns=[[bass,a,b,c,a,b,c,b],[bass,c,b,a,lower,a,b,c],[bass,b,a,c,lower,c,a,b],[bass,a,c,b,lower,b,c,a],[bass,c,a,b,lower,a,c,b]];
  const p=patterns[(variant+Math.floor(bar/2))%patterns.length];
  if(variant%3===0)return [e(.5,bass,c),...p.slice(1).map(n=>e(.5,n))];
  if(variant%3===1)return [e(1,bass),...p.slice(2,6).map(n=>e(.5,n)),e(1,b,c)];
  return p.map(n=>e(.5,n));
 }
 // Alternating thumb with independent treble fingers. The bass alternates on different strings.
 if(level===1)return variant%2?[e(1,bass,c),e(1,b),e(1,lower,lower.s===a.s?b:a),e(1,b)]:[e(1,bass),e(1,b),e(1,lower),e(1,c)];
 return variant%2?[e(.5,bass,c),e(.5,b),e(.5,lower),e(.5,a),e(.5,bass,b),e(.5,c),e(.5,lower),e(.5,a)]:[e(.5,bass),e(.5,a),e(.5,lower,b),e(.5,c),e(.5,bass),e(.5,b),e(.5,lower,lower.s===a.s?b:a),e(.5,c)];
}
const gsFreePlans=[
 ['C','C G Am Em F C G7 C','Abendlicht'],['Am','Am Em Dm Am F Dm E7 Am','Mond im Garten'],
 ['G','G D Em G C Am D7 G','Weg zum See'],['Em','Em C G D Em Am B7 Em','Schatten im Tal'],
 ['D','D A G D Em G A7 D','Morgenwind'],['A','A D E A D Bm E7 A','Sonnenstrahlen'],
 ['C','C Am Dm G7 Em F G7 C','Kleine Serenade'],['Am','Am C G Am Dm F E7 Am','Herbstfarben'],
 ['G','G Em C D G Am D7 G','Am Bach'],['Em','Em G Am Em C Am B7 Em','Stiller Wald'],
 ['D','D Bm G A D G A7 D','Bergpfad'],['A','A E D A Bm D E7 A','Über den Wolken'],
 ['C','C Fmaj7 Am7 G7 C Dm G7 C','Wiesenblumen'],['Em','Em7 Cmaj7 G D Em Am7 B7 Em','Laternenlicht'],
 ['D','D Dsus2 G A7 Bm Em A7 D','Kleine Fantasie']
];
const gsFreeRoots={E:[6,0],A:[5,0],D:[4,0],G:[6,3],C:[5,3],F:[6,1],B:[5,2]};
const gsFreeBluesKeys=[['E','A','B'],['A','D','E'],['D','G','A'],['G','C','D'],['C','F','G']];
function gsFreeRiff(root,advanced,variant,bar,last,blues){
 const [s,f]=gsFreeRoots[root],e=gsFreeEvent, n=(string,fret,stroke='↓')=>gsFreeNote(string,fret,blues?(string>=4?'p':'i'):stroke,Math.max(1,Math.min(fret-f+1,4)));
 const bass=n(s,f),fifth=n(s-1,f+2),sixth=n(s-1,f+4);
 const power=d=>e(d,bass,fifth), add=d=>e(d,bass,sixth);
 if(last)return [power(4)];
 if(blues){
  if(advanced&&bar%4===3)return [e(.5,bass),e(.5,n(s,f+3)),e(.5,n(s,f+4)),e(.5,fifth),e(1,n(s-1,f+3)),e(1,bass)];
  if(advanced)return variant%2?[power(.5),add(.5),power(.5),add(.5),power(.5),add(.5),power(.5),e(.5,bass)]:[power(1),add(.5),power(.5),power(1),add(.5),power(.5)];
  return variant%2?[power(1),power(1),add(1),power(1)]:[power(1),add(1),power(1),add(1)];
 }
 if(!advanced)return variant%2?[power(2),e(1,bass),power(1)]:[power(1),e(1,bass),power(1),e(1)];
 return bar%3===2?[e(.5,bass),e(.5,n(s,f+3,'↑')),e(.5,n(s,f+5)),e(.5,n(s,f+3,'↑')),power(1),e(1,bass)]:
  variant%2?[power(.5),e(.5,bass),power(1),e(.5,bass),power(.5),e(1)]:[power(1),e(.5,bass),e(.5,bass),power(.5),e(.5),power(1)];
}
const gsFreeSorSource='https://imslp.org/wiki/Introduction_%C3%A0_l%27%C3%A9tude_de_la_guitare%2C_Op.60_%28Sor%2C_Fernando%29';
const gsFreeSorScan='https://vmirror.imslp.org/files/imglnks/usimg/d/da/IMSLP836891-PMLP93616-Sor_F-Intro_25_Et_Op60.pdf';
// Printed treble pitches (guitar sounds an octave lower). Independent modern first-position fingering.
// a colon indicates duration in quarter-note beats; + means simultaneous notes; - means rest.
const gsFreeWritten={G3:[6,3],A3:[5,0],B3:[5,2],C4:[5,3],'C#4':[5,4],D4:[4,0],E4:[4,2],F4:[4,3],'F#4':[4,4],G4:[3,0],'G#4':[3,1],A4:[3,2],Bb4:[3,3],B4:[2,0],C5:[2,1],D5:[2,3],E5:[1,0],F5:[1,1],'F#5':[1,2],G5:[1,3]};
function gsFreeHistoricBars(s){return s.split('|').map(bar=>bar.trim().split(/\s+/).map(token=>{const [tones,d='1']=token.split(':');return gsFreeEvent(Number(d),...(tones==='-'?[]:tones.split('+').map(t=>gsFreeNote(...gsFreeWritten[t]))))}))}
function gsFreeSor(id,num,first,second,bpm){
 const a=gsFreeHistoricBars(first),b=gsFreeHistoricBars(second);
 return {id,name:'Op. 60 – Etüde Nr. '+num,artist:'Fernando Sor',genre:'classical',level:1,bpm,key:'C-Dur',program:24,bars:[...a,...a,...b,...b],kind:'historical',source:gsFreeSorSource,scan:gsFreeSorScan,edition:'Paris, chez l’auteur, ca. 1837 · IMSLP #836891, S. '+(num===1?'2':'3'),tip:'Ruhig in der ersten Lage spielen. Fingersätze für heutige Standardstimmung ergänzt; Wiederholungen sind ausgeschrieben.'};
}
function gsFreeCreate(){
 const out=[
 gsFreeSor('q01',1,'C5:2 B4 G4|C5:2 B4 G4|C5 D5 E5 G5|F5 E5 D5 G4|C5:2 B4 G4|C5 E5 D5 B4|A4 C5 D4 F#5|G5 D4+G4+B4 G3 -','G5 G4 E5 G5|F5 G4 D5 F5|E5 G4 C5 E5|D5 B4 G4 F4|E4 G4 C5 E4|F4 A4 D4 F4|E4 G4 G3 A3|C4 G4+C5+E5 C4 -',58),
 gsFreeSor('q02',3,'C4 B3 C4 E4|G4 G3 G4 F4|E4 D4 C4 D4|B3 A3 G3 A3:.5 B3:.5|C4 D4 E4 C4|D4 E4:.5 F#4:.5 G4:.5 A4:.5 B4:.5 G4:.5|E4 C4 A3 D4|G3 G4:.5 F4:.5 E4 D4','C#4 E4 A3 B3:.5 C#4:.5|D4 E4 F4 G4:.5 A4:.5|Bb4 G4 E4 A4:.5 G4:.5|F4 E4 D4 C4|B3 D4 G3 G4:.5 F4:.5|E4 D4 C4 C5:.5 B4:.5|A4:.5 G4:.5 F#4:.5 E4:.5 D4:.5 C4:.5 B3:.5 A3:.5|G3 B3:.5 D4:.5 G4 F4|E4 D4 C4 D4:.5 E4:.5|F4 G4 A4 G4|F#4 E4 D4 E4:.5 F#4:.5|G4 A4 B4 A4|G#4 F#4 E4 F#4:.5 G#4:.5|A4 B4 C5 B4|A4:.5 G4:.5 F4:.5 E4:.5 D4 G4|C4 C5 C4 -',52)
 ];
 const add=(name,genre,level,key,bpm,bars,tip,program)=>out.push({id:'q'+String(out.length+1).padStart(2,'0'),name,artist:'Guitar Studio',genre,level,key,bpm,bars,tip,program,kind:'original'});
 for(const level of [1,2])for(let i=0;i<(level===1?13:15);i++){
  const [key,plan,title]=gsFreePlans[i],chords=plan.split(' ').map(c=>level===1&&c==='Bm'?'D':c);
  add(title+(level===2?' – Variation':''),'classical',level,key,level===1?52+(i%5)*4:64+(i%5)*4,chords.map((c,b)=>gsFreeArp(c,'classical',i,level,b,b===chords.length-1)),level===1?'Viertelnoten mit ruhiger Greifhand, jeden Ton gleichmäßig anschlagen.':'Arpeggien in Achteln; Bass und Diskant akustisch ausbalancieren.',24);
 }
 const names={
 blues:['Delta-Weg','Abend am Bahnhof','Kleiner Shuffle','Blaue Stunde','Brücke am Fluss'],
 fingerstyle:['Stein und Wasser','Ruhiger Morgen','Sternenpfad','Nordlicht','Weite Ferne'],
 folk:['Wanderlied','Aufbruch','Feuer am Abend','Landstraße','Heimkehr'],
 rock:['Klarer Horizont','Stromlinie','Nachtfahrt','Präzision','Offene Straße']
 };
 for(const genre of ['blues','fingerstyle','folk','rock'])for(const level of [1,2])for(let i=0;i<5;i++){
  const [key,plan]=gsFreePlans[i+(genre==='folk'?5:0)], [r,iv,v]=gsFreeBluesKeys[i];
  let bars,tip,program,bpm;
  if(genre==='blues'){const seq=[r,r,r,r,iv,iv,r,r,v,iv,r,r];bars=seq.map((c,b)=>gsFreeRiff(c,level===2,i,b,b===11,true));tip='12-Takt-Blues: I, IV und V. Bass und Doppelgriffe im gleichmäßigen Puls; langsam beginnen.';program=25;bpm=level===1?60+i*4:76+i*4;}
  else if(genre==='rock'){const seq=[r,r,iv,r,v,iv,r,r];bars=seq.map((c,b)=>gsFreeRiff(c,level===2,i,b,b===7,false));tip=level===1?'Powerchords sauber greifen; Pausen exakt abdämpfen.':'Wechselschlag bei Einzelnoten und rhythmisch präzise Powerchords.';program=level===1?27:29;bpm=level===1?72+i*4:92+i*4;}
  else {const seq=plan.split(' ').map(c=>level===1&&c==='Bm'?'D':c);bars=seq.map((c,b)=>gsFreeArp(c,genre,i,level,b,b===seq.length-1));tip=genre==='folk'?'Bass und Akkordanschlag abwechseln; gleichmäßige Viertel zählen.':'Daumen und Diskantfinger unabhängig bewegen; Bass auf verschiedenen Saiten.';program=25;bpm=level===1?56+i*4:68+i*4;}
  add(names[genre][i]+(level===2?' – Aufbau':''),genre,level,genre==='blues'||genre==='rock'?r:key,bpm,bars,tip,program);
 }
 return out;
}
const gsFreeCatalog=gsFreeCreate();
const gsFreeFilters={genre:'all',level:'all',status:'all',query:''};
let gsFreeCurrent=null;
function gsFreeHistory(){return studyLatest(studyLog())}
function gsFreeMatches(piece,filters,history){
 const status=history[piece.id]?.rating||'new';
 return (filters.genre==='all'||piece.genre===filters.genre)&&(filters.level==='all'||piece.level===Number(filters.level))&&(filters.status==='all'||status===filters.status)&&(!filters.query||[piece.name,piece.artist,piece.key,gsFreeGenres[piece.genre]].some(x=>x.toLocaleLowerCase('de-DE').includes(filters.query.trim().toLocaleLowerCase('de-DE'))));
}
function gsFreeStatus(piece,history){return history[piece.id]?studyRatings[history[piece.id].rating].label:'Noch nicht geübt'}
function gsFreeOption(values,selected){return Object.entries(values).map(([v,label])=>'<option value="'+esc(v)+'" '+(String(selected)===v?'selected':'')+'>'+esc(label)+'</option>').join('')}
function gsFreeList(){
 const el=document.getElementById('gsFreeList');if(!el)return;
 const history=gsFreeHistory(),visible=gsFreeCatalog.filter(p=>gsFreeMatches(p,gsFreeFilters,history));
 el.innerHTML='<p class="small">'+visible.length+' von '+gsFreeCatalog.length+' · '+gsFreeCatalog.filter(p=>history[p.id]?.rating==='solid').length+' sicher gespielt</p>'+ (visible.length?visible.map(p=>'<button class="lesson gs-free-piece'+(gsFreeCurrent?.id===p.id?' selected':'')+'" data-free-piece="'+p.id+'"><span><strong>'+esc(p.name)+'</strong><small>'+esc(p.artist)+' · '+gsFreeGenres[p.genre]+' · '+(p.level===1?'Einsteiger':'Aufbau')+' · '+p.bars.length+' Takte · '+p.bpm+' BPM</small></span><span class="gs-free-state">'+esc(gsFreeStatus(p,history))+'</span></button>').join(''):'<p>Keine passenden Stücke.</p>');
}
function gsFreeSources(){return '<details class="panel"><summary>Historische Notenarchive und weitere Stücke</summary><p class="small">Die folgenden Kataloge sind externe Quellen. Prüfe Ausgabe und Gemeinfreiheit und importiere deine eigenen MusicXML-/GP-/MuseScore-Dateien im Repertoire. PDF-Scans müssen zuerst in Notendaten übertragen werden.</p><ul><li><a href="'+gsFreeSorSource+'" target="_blank" rel="noopener noreferrer">Fernando Sor – 25 progressive Lektionen, op. 60 (IMSLP)</a></li><li><a href="https://imslp.org/wiki/Etudes%2C_Op.60_(Carcassi%2C_Matteo)" target="_blank" rel="noopener noreferrer">Matteo Carcassi – 25 Etüden, op. 60 (IMSLP)</a></li><li><a href="https://imslp.org/wiki/Category:For_guitar" target="_blank" rel="noopener noreferrer">IMSLP – Sologitarre</a></li><li><a href="https://www.mutopiaproject.org/instruments.html" target="_blank" rel="noopener noreferrer">Mutopia – Gitarrenpartituren</a></li><li><a href="https://www.guitarfoundation.org/page/ScoresOnline" target="_blank" rel="noopener noreferrer">Guitar Foundation – Boije und Rischel &amp; Birket-Smith</a></li></ul></details>'}
function gsFreePage(){
 gsFreeCurrent=null;
 document.getElementById('content').innerHTML='<div class="eyebrow">Noten und TAB</div><h1>Freie Musikbibliothek</h1><p class="small">70 kurze Übungsstücke: zwei historische Etüden aus einer gemeinfreien Originalausgabe und 68 neue Übungsminiaturen. Die Stücke sind keine Bearbeitungen bekannter Rocksongs.</p><details class="panel gs-disclosure" id="gsFreeBrowser" open><summary>Übungsstück auswählen</summary><div class="gs-disclosure-body"><div class="gs-free-filter"><label>Musikrichtung<select id="gsFreeGenre">'+gsFreeOption({all:'Alle',...gsFreeGenres},gsFreeFilters.genre)+'</select></label><label>Niveau<select id="gsFreeLevel">'+gsFreeOption({all:'Alle',1:'Einsteiger',2:'Aufbau'},gsFreeFilters.level)+'</select></label><label>Lernstatus<select id="gsFreeStatus">'+gsFreeOption({all:'Alle',new:'Noch nicht geübt',hard:'Schwierig',repeat:'Wiederholen',solid:'Sicher'},gsFreeFilters.status)+'</select></label><label>Titel / Künstler<input id="gsFreeSearch" type="search" placeholder="Suchen …" value="'+esc(gsFreeFilters.query)+'"></label></div><div id="gsFreeList" class="gs-free-list"></div></div></details><div id="gsFreeDetail"></div>'+gsFreeSources();
 for(const [id,key] of [['gsFreeGenre','genre'],['gsFreeLevel','level'],['gsFreeStatus','status'],['gsFreeSearch','query']]){const e=document.getElementById(id);e[id==='gsFreeSearch'?'oninput':'onchange']=()=>{gsFreeFilters[key]=e.value;gsFreeList()}}
 gsFreeList();
}
function gsFreeDrawProgress(){
 if(page!=='library')return;
 gsFreeList();
 const status=document.getElementById('gsFreeCurrentStatus');if(status&&gsFreeCurrent)status.textContent=gsFreeStatus(gsFreeCurrent,gsFreeHistory());
}
function gsFreeSavePractice(p,rating,minutes){
 if(!studyRatings[rating]||!Number.isInteger(minutes)||minutes<1||minutes>180)return false;
 const history=studyLog();history.push({id:p.id,date:studyDate(),minutes,rating,syncId:gsSyncId()});storage.set('studyHistory',history);return true;
}
async function gsFreeOpen(id){
 if(page!=='library')return;const p=gsFreeCatalog.find(p=>p.id===id);if(!p)return;
 repDestroy();gsFreeCurrent=p;gsFreeList();
 const detail=document.getElementById('gsFreeDetail');
 detail.innerHTML='<div class="panel"><div class="row space"><button data-free-choose>← Stücke</button><span class="small">Freie Musikbibliothek</span></div><div class="row space"><h2>'+esc(p.name)+'</h2><span id="gsFreeCurrentStatus" class="small">'+esc(gsFreeStatus(p,gsFreeHistory()))+'</span></div><p>'+esc(p.artist)+' · '+gsFreeGenres[p.genre]+' · '+esc(p.key)+' · '+p.bpm+' BPM</p><p>'+esc(p.tip)+'</p><p class="small">'+(p.kind==='historical'?'Historische Vorlage: '+esc(p.edition)+' · <a href="'+p.source+'" target="_blank" rel="noopener noreferrer">Quellennachweis</a> · <a href="'+p.scan+'" target="_blank" rel="noopener noreferrer">Originalscan</a>':'Neue Originalübung – Guitar Studio, 2026.')+'</p><label>Gitarrenklang <select id="gsFreeSound">'+courseSounds.map(s=>'<option value="'+s.id+'" '+(s.id===p.program?'selected':'')+'>'+esc(s.name)+'</option>').join('')+'</select></label><div id="repStatus" class="rep-status" role="status">Notenplayer wird geladen …</div></div>'+repPlayerMarkup()+'<div class="panel"><h3>Übungszeit und Lernstand</h3><div class="study-assess-row"><label>Minuten <input id="gsFreeMinutes" type="number" min="1" max="180" value="10"></label>'+Object.entries(studyRatings).map(([v,r])=>'<button data-free-rating="'+v+'">'+r.label+'</button>').join('')+'</div><p id="gsFreeFeedback" class="small" role="status">Deine Selbsteinschätzung wird mit dem übrigen Lernstand synchronisiert.</p></div>';
 const active=()=>page==='library'&&gsFreeCurrent===p&&document.getElementById('gsFreeDetail')===detail;
 const play=()=>repOpen({id:'library:'+p.id,courseLessonId:p.id,title:p.name,artist:p.artist,passages:storage.get('coursePassages:'+p.id,[])},false,{course:true,active,build:engine=>courseBuildScore(p,p.genre==='rock'?'electric':p.genre==='blues'?'blues':'classic',engine,Number(document.getElementById('gsFreeSound').value)),notice:'Noten und TAB · Taktloop und Tempotraining wie im Repertoire.'});
 document.getElementById('gsFreeSound').onchange=play;
 detail.querySelectorAll('[data-free-rating]').forEach(btn=>btn.onclick=()=>{if(!active())return;const feedback=document.getElementById('gsFreeFeedback');if(!gsFreeSavePractice(p,btn.dataset.freeRating,Number(document.getElementById('gsFreeMinutes').value))){feedback.textContent='Bitte 1–180 Minuten eintragen.';return}feedback.textContent='Übungszeit gespeichert.';gsFreeDrawProgress();detail.querySelectorAll('[data-free-rating]').forEach(b=>b.disabled=true)});
 const browser=document.getElementById('gsFreeBrowser');if(browser)browser.open=false;detail.scrollIntoView?.({behavior:'smooth',block:'start'});await play();
}
document.addEventListener('click',e=>{const choice=e.target.closest('[data-free-choose]');if(choice){const browser=document.getElementById('gsFreeBrowser');if(browser){browser.open=true;browser.scrollIntoView?.({behavior:'smooth',block:'start'});browser.querySelector('summary')?.focus({preventScroll:true})}return}const btn=e.target.closest('[data-free-piece]');if(btn)gsFreeOpen(btn.dataset.freePiece)});
