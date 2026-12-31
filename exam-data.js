/* LAZ training guide, original educational tasks. Official requirements summarized, not official exams. */
'use strict';
const lazSources={practice:'https://assets-eu-01.kc-usercontent.com/26bf2097-6663-0117-02e1-6cf39b4d6c12/a968175a-5917-4172-8706-5632cdfab9e5/Gitarre.pdf',theory:'https://deutsche-bildung.provinz.bz.it/de/musikschulen/leistungsabzeichen',theoryPDF:'https://assets-eu-01.kc-usercontent.com/26bf2097-6663-0117-02e1-6cf39b4d6c12/6b6d0152-9b86-4b57-ba75-8e9fd4a9a559/PRU%CC%88FUNGSANFORDERUNGEN%20NEU%20ab%20Schuljahr%202025-26.pdf'};
const lazTopics={
 rhythm:['Rhythmusdiktat','Ganze, Halbe, Viertel, Achtel, Sechzehntel und Pausen; notiere den gehörten Takt.'],
 intervalEar:['Intervalle hören','Zwei Töne vergleichen; bei Bedarf vom Referenzton aus singen.'],
 chordEar:['Akkorde hören','Beurteile die Qualität und, in Gold, auch die Lage der geforderten Akkordtypen.'],
 degree:['Stufen hören','Höre die Tonika als Orientierung und erkenne die Stufe im gewählten Tonraum.'],
 error:['Melodiefehler finden','Vergleiche die gezeigte Melodie mit der Wiedergabe. Erkenne den abweichenden Ton.'],
 dictation:['Melodiediktat','Notiere Tonfolge und Rhythmus nach Gehör.'],
 scale:['Tonleitern schreiben','Verwende jeden Stammton genau einmal je Oktave und setze die richtigen Vorzeichen.'],
 notes:['Noten benennen','Bestimme Ton und Oktave im Violin- oder Bassschlüssel.'],
 terms:['Musikalische Fachbegriffe','Lerne Tempo-, Dynamik- und Ausdrucksangaben.'],
 enharmonic:['Enharmonik','Gleich klingende Töne können unterschiedlich geschrieben sein; auch Doppelvorzeichen sind möglich.'],
 intervalWrite:['Intervalle schreiben und benennen','Zähle die Buchstaben für die Größe, die Halbtonschritte für die Qualität.'],
 instruments:['Instrumentenkunde','Erkenne Instrumentenfamilien, Spielweisen und Grundbegriffe.'],
 chordWrite:['Akkorde schreiben','Bilde die Terzschichtung in der richtigen Lage und Schreibweise.'],
 cadence:['Hauptdreiklänge und Kadenz','Bilde die Hauptstufen I, IV und V und führe ihre Stimmen möglichst nah. In Moll wird die Dominante mit Leitton gebildet.'],
 transpose:['Transponieren','Übertrage jedes Intervall in die Zieltonart; C nach B bedeutet einen Ganzton abwärts.'],
 forms:['Formenlehre','Lerne Motiv, Phrase, Periode, Liedform, Rondo und weitere Formen.'],
 symbols:['Harmoniesymbole','Lerne die Unterschiede zwischen Dur, Moll, Dominant-, Moll-, Major- und vermindertem Septakkord.'],
 modes:['Kirchentonarten','Lerne die sieben Modi mit ihren charakteristischen Halbtonschritten.'],
 extended:['Erweiterte Kadenz / Trugschluss','Die Dominante führt beim Trugschluss nicht zur Tonika, sondern zur VI. Stufe. Übe enge Lage und Stimmführung.']
};
const lazLevels={
 bronze:{name:'Bronze',stage:'Unterstufe',minutes:'8–10 Minuten',a:['rhythm','intervalEar','chordEar','degree','error','dictation'],b:['scale','notes','terms','enharmonic','intervalWrite','instruments']},
 silver:{name:'Silber',stage:'Mittelstufe',minutes:'15–18 Minuten',a:['rhythm','intervalEar','chordEar','degree','dictation'],b:['scale','chordWrite','cadence','intervalWrite','transpose']},
 gold:{name:'Gold',stage:'Oberstufe',minutes:'20–22 Minuten',a:['rhythm','intervalEar','chordEar','degree','dictation'],b:['forms','chordWrite','symbols','intervalWrite','scale','modes','extended','transpose']}
};
const lazPractice={
 bronze:[
  {id:'c',title:'C-Dur · 2 Oktaven und Kadenz',kind:'scale',root:48,type:'major',oct:2,route:'c25',desc:'Beginn in Lage II, Wechsel in Lage V; angelegter Wechselschlag, auswendig. Danach I–IV–V7–I vierstimmig, gemeinsam und gebrochen.'},
  {id:'g',title:'G-Dur · 2 Oktaven und Kadenz',kind:'scale',root:43,type:'major',oct:2,route:'g2',desc:'Lage II, angelegter Wechselschlag; anschließend vierstimmige Kadenz.'},
  ...['minor','harmonic','melodic'].map((type,i)=>({id:'am'+i,title:'a-Moll · '+['natürlich','harmonisch','melodisch'][i],kind:'scale',root:45,type,oct:2,desc:'Eine Variante kann ausgelost werden; auf- und abwärts auswendig üben.'})),
  ...[['D-Dur',2,'major'],['A-Dur',9,'major'],['E-Dur',4,'major'],['a-Moll',9,'harmonic'],['e-Moll',4,'harmonic']].map(([name,root,type],i)=>({id:'cad'+i,title:'Kadenz '+name,kind:'cadence',root,type,desc:'I–IV–V7–I vierstimmig; geschlossen anschlagen, dann zerlegen.'})),
  {id:'sight',title:'Blattspiel',kind:'sight',desc:'Kurze, neu erzeugte Notenleseübung ohne TAB ansehen; erst anschließend Lösung prüfen.'},
 ],
 silver:[
  ...[['G-Dur',43,'major',3],['e-Moll melodisch',40,'melodic',3],['F-Dur',41,'major',3],['d-Moll melodisch',50,'melodic',2]].map(([name,root,type,oct],i)=>({id:'scale'+i,title:name+' · '+oct+' Oktaven',kind:'scale',root,type,oct,desc:'Auswendig, angelegter Wechselschlag. Übe in verschiedenen Rhythmen und mit Kadenz.'})),
  {id:'third',title:'Tonleiter in Terzen · eine Oktave',kind:'double',interval:'third',desc:'Zwei Töne gleichzeitig anschlagen; Tonart frei wählbar.'},
  {id:'sight',title:'Blattspiel',kind:'sight',desc:'Unbekannte Übung in verschiedenen Lagen; ohne TAB vorbereiten.'},
 ],
 gold:[
  ...[['D-Dur',50,'major',2],['h-Moll melodisch',47,'melodic',2],['B-Dur',46,'major',2],['g-Moll melodisch',43,'melodic',2],['E-Dur',40,'major',2],['cis-Moll melodisch',49,'melodic',2]].map(([name,root,type,oct],i)=>({id:'scale'+i,title:name+' · Tonleiter und Kadenz',kind:'scale',root,type,oct,desc:'Wähle ein zusammengehöriges Dur-/Moll-Paar; auswendig, rhythmische Varianten. Oktavumfang dieser Übung ist ein Vorschlag; genaue Vorgaben der Arbeitsmappe beachten.'})),
  {id:'oct',title:'Oktavtonleiter · eine Oktave',kind:'double',interval:'octave',desc:'Beide Töne gemeinsam anschlagen, Lagenwechsel vorbereiten.'},
  {id:'tenth',title:'Dezimentonleiter · eine Oktave',kind:'double',interval:'tenth',desc:'Diatonische Dezimen, Griffweiten bequem wählen.'},
  {id:'accomp',title:'Melodie begleiten',kind:'accomp',desc:'Wähle eine Dur- oder Molltonart, höre eine neue Melodie und begleite sie stilgerecht mit I–IV–V–I. Vorschlagsakkorde erst auf Wunsch anzeigen.'},
  {id:'symbols',title:'Nach Akkordsymbolen spielen',kind:'symbols',desc:'Erweiterte Harmonik: Dur, Moll, Dominantsept-, Mollsept-, Major- und verminderte Septakkorde. Die Akkordfolge ist ein eigener Trainingsvorschlag.'},
  {id:'sight',title:'Blattspiel',kind:'sight',desc:'Neue, anspruchsvollere Einzeltonübung mit Lagenwechseln; erst nach dem Versuch Lösung öffnen.'}
 ]
};
const lazRepertoire={
 bronze:{groups:[{title:'Ein Pflichtstück',choose:1,items:['Mauro Giuliani – Allegro op. 50 Nr. 13','Napoléon Coste – Moderato (Sor/Coste, Scelta di studi Nr. 10)','Johann Kaspar Mertz – Adagio (Play Guitar 2)','Jacques de Saint-Luc – Bourrée','Ferdinando Carulli – Studio (Guitar Gradus, S. 101)','Ferdinando Carulli – Walzer (Der sehr leichte Einstieg, S. 44)']}],extras:['Zeitgenössisches Werk','Begleiteter Pop-Song oder zweites Pflichtstück','Eigenes Wahlstück oder Kammermusik'],memory:'Mindestens ein Werk auswendig.'},
 silver:{groups:[{title:'Pflichtgruppe A',choose:1,items:['Mauro Giuliani – Etüde in Sexten','Trad. Argentinien – Oiga Cocherito (Langer)']},{title:'Pflichtwerk B',choose:1,items:['Leo Brouwer – Estudios sencillos Nr. 7']},{title:'Pflichtgruppe C',choose:1,items:['Matteo Carcassi – Andantino op. 60 Nr. 3','Napoléon Coste – Walzer (Der leichte Einstieg)','Fernando Sor – Allegretto moderato op. 31 Nr. 3','Tatiana Stachak – Sizilianische Etüde']}],extras:['Zeitgenössisches Werk oder Pop-Song mit anspruchsvoller Begleitung','Renaissance oder Barock','Eigenes Wahlstück oder Kammermusik'],memory:'Die Auswendig-Vorgabe für das Programm mit der Lehrperson klären.'},
 gold:{groups:[{title:'Pflichtgruppe A',choose:1,items:['Leo Brouwer – Estudios sencillos Nr. 9','Leo Brouwer – Estudios sencillos Nr. 11','Leo Brouwer – Estudios sencillos Nr. 17']},{title:'Pflichtgruppe B',choose:1,items:['Mauro Giuliani – Presto op. 48 Nr. 9','Mauro Giuliani – Allegro spiritoso op. 1','Matteo Carcassi – Andantino con espressione op. 60','Duke Ellington / Michael Langer – Don’t Get Around Much Anymore']}],extras:['Zeitgenössisches Werk oder anspruchsvoll begleiteter Pop-Song','Renaissance oder Barock','Eigenes Wahlstück oder Kammermusik'],memory:'Die Auswendig-Vorgabe für das Programm mit der Lehrperson klären.'}
};
const lazFormulas={major:[0,2,4,5,7,9,11],minor:[0,2,3,5,7,8,10],harmonic:[0,2,3,5,7,8,11],melodic:[0,2,3,5,7,9,11],dorisch:[0,2,3,5,7,9,10],phrygisch:[0,1,3,5,7,8,10],lydisch:[0,2,4,6,7,9,11],mixolydisch:[0,2,4,5,7,9,10],lokrisch:[0,1,3,5,6,8,10]};
const lazTypes={major:'Dur',minor:'Moll natürlich',harmonic:'Moll harmonisch',melodic:'Moll melodisch',dorisch:'Dorisch',phrygisch:'Phrygisch',lydisch:'Lydisch',mixolydisch:'Mixolydisch',lokrisch:'Lokrisch'};
const lazNatural=[0,2,4,5,7,9,11],lazLetters=['C','D','E','F','G','A','H'],lazPC=['C','Cis','D','Es','E','F','Fis','G','As','A','B','H'];
const lazMod=x=>((x%12)+12)%12,lazPick=(a,r=Math.random)=>a[Math.min(a.length-1,Math.floor(r()*a.length))];
function lazSpell(letter,acc){if(acc===0)return letter;if(acc===1)return letter+'is';if(acc===2)return letter+'isis';if(acc===-1)return ({A:'As',E:'Es',H:'B'})[letter]||letter+'es';if(acc===-2)return ({A:'Asas',E:'Eses',H:'Heses'})[letter]||letter+'eses';return letter+(acc>0?'is'.repeat(acc):'es'.repeat(-acc));}
function lazParseNote(name){const x=String(name).trim();for(let i=0;i<7;i++)for(let a=-2;a<=2;a++)if(lazSpell(lazLetters[i],a).toLowerCase()===x.toLowerCase())return {letter:i,acc:a,pc:lazMod(lazNatural[i]+a)};return null;}
function lazSpelledAt(letter,pc){const j=(letter%7+7)%7;let d=lazMod(pc-lazNatural[j]);if(d>6)d-=12;return lazSpell(lazLetters[j],d);}
function lazScaleNames(root,type,descending=false){const key=lazParseNote(root);if(!key)throw Error('Tonart ungültig');const f=lazFormulas[type==='melodic'&&descending?'minor':type];return [...f,12].map((x,i)=>lazSpelledAt(key.letter+i,key.pc+x));}
function lazScaleMidi(root,type,oct=1){const up=[];for(let i=0;i<oct;i++)for(const p of lazFormulas[type])up.push(root+12*i+p);up.push(root+oct*12);const down=[];for(let i=0;i<oct;i++)for(const p of lazFormulas[type==='melodic'?'minor':type])down.push(root+12*i+p);return up.concat(down.reverse());}
const lazTuning=[64,59,55,50,45,40];
function lazPositions(m,max=24){return lazTuning.flatMap((open,i)=>m-open>=0&&m-open<=max?[{s:i+1,f:m-open,m}]:[]);}
function lazRoute(midi,route){
 let states=[{cost:0,notes:[],last:null}];
 for(const [i,m] of midi.entries()){
  let options=lazPositions(m);
  if(route==='c25'){const high=m>=65;const favored=options.filter(p=>p.f>=(high?5:2)&&p.f<=(high?8:5));if(favored.length)options=favored;}
  if(route==='g2'){const favored=options.filter(p=>p.f>=2&&p.f<=5);if(favored.length)options=favored;}
  if(!options.length)throw Error('Ton außerhalb des Griffbretts.');
  states=options.map(p=>{const best=states.map(q=>({cost:q.cost+(q.last?Math.abs(p.f-q.last.f)*1.5+Math.abs(p.s-q.last.s)*.9:0)+p.f*.045,notes:[...q.notes,p],last:p})).sort((a,b)=>a.cost-b.cost)[0];return best;});
 }
 return states.sort((a,b)=>a.cost-b.cost)[0].notes;
}
function lazGrip(pcs,previous=[],max=12){const unique=[...new Set(pcs.map(lazMod))],options=lazTuning.map((open,i)=>Array.from({length:max+1},(_,f)=>({s:i+1,f,m:open+f})).filter(n=>unique.includes(lazMod(n.m))));let best=null;
 for(let a=0;a<6;a++)for(let b=a+1;b<6;b++)for(let c=b+1;c<6;c++)for(let d=c+1;d<6;d++){
  for(const n1 of options[a])for(const n2 of options[b])for(const n3 of options[c])for(const n4 of options[d]){
   const notes=[n1,n2,n3,n4].reverse(),classes=new Set(notes.map(n=>lazMod(n.m)));if(notes[0].m>=notes[1].m||notes[1].m>=notes[2].m||notes[2].m>=notes[3].m||unique.some(pc=>!classes.has(pc)))continue;
   const frets=notes.filter(n=>n.f>0).map(n=>n.f),span=frets.length?Math.max(...frets)-Math.min(...frets):0;if(span>4)continue;
   const voiceCost=previous.length?notes.reduce((sum,n,i)=>sum+Math.abs(n.m-previous[i].m),0)*.6:0;
   const cost=span*2+Math.max(...notes.map(n=>n.f))*.35+(notes[0].m%12===unique[0]?0:2)+voiceCost+(d-a-3)*2;
   if(!best||cost<best.cost)best={cost,notes};
  }
 }
 if(!best)throw Error('Keine vierstimmige Lage gefunden.');return best.notes;
}
function lazCadence(root,type,extended=false){const minor=type!=='major',t=minor?[0,3,7]:[0,4,7],sub=minor?[5,8,12]:[5,9,12],dom=[7,11,14,17],vi=minor?[8,12,15]:[9,12,16],form=extended?[t,sub,dom,vi,sub,dom,t]:[t,sub,dom,t];let last=[];return form.map(f=>last=lazGrip(f.map(x=>root+x),last));}
function lazPair(a,b){const candidates=[];for(const p of lazPositions(a))for(const q of lazPositions(b))if(p.s>q.s){const gap=Math.abs(p.f-q.f);if(gap<=4||p.f===0||q.f===0)candidates.push({notes:[p,q],cost:gap+Math.max(p.f,q.f)*.08+(p.s-q.s-1)*.35});}if(!candidates.length)throw Error('Tonpaar nicht bequem erreichbar.');return candidates.sort((x,y)=>x.cost-y.cost)[0].notes;}
function lazBars(groups,duration=1){const bars=[];let bar=[],sum=0;for(const g of groups){if(sum+duration>4){bars.push(bar);bar=[];sum=0;}bar.push({duration,notes:Array.isArray(g)?g:[g]});sum+=duration;if(sum===4){bars.push(bar);bar=[];sum=0;}}if(bar.length){let remaining=4-sum;for(const value of [2,1,.5,.25])while(remaining>=value-.000001&&remaining>.000001){bar.push({duration:value,notes:[]});remaining-=value;}bars.push(bar);}return bars;}
function lazPracticalLesson(task,level,{key='C',mode='major',rhythm=1,rng=Math.random,arpeggio=false}={}){
 let groups=[],title=task.title,labels=null,melody=null;
 const rootPC=lazParseNote(key)?.pc??0,root=48+rootPC;
 if(task.kind==='scale'){groups=lazRoute(lazScaleMidi(task.root,task.type,task.oct),task.route);}
 else if(task.kind==='cadence'){groups=lazCadence(task.root,task.type);if(arpeggio)groups=groups.flat();}
 else if(task.kind==='double'){
  const f=lazFormulas[mode==='major'?'major':'minor'],at=i=>root+12*Math.floor(i/7)+f[i%7],steps=task.interval==='third'?2:task.interval==='octave'?7:9;
  for(let i=0;i<=7;i++){groups.push(lazPair(at(i),at(i+steps)));}groups=groups.concat(groups.slice(0,-1).reverse());
 }else if(task.kind==='sight'){
  const count=level==='bronze'?2:level==='silver'?3:4,scale=lazFormulas[mode==='major'?'major':'minor'],base=level==='bronze'?60:level==='silver'?55:60;let at=0;
  const patterns=level==='bronze'?[[1,1,1,1],[1,.5,.5,2],[2,1,1]]:level==='silver'?[[1,.5,.5,1,1],[.5,.5,1,2],[1,1,.5,.5,1]]:[[.5,.5,.25,.25,.25,.25,1,1],[1,.5,.5,.25,.25,.25,.25,1],[2,.5,.5,.5,.5]];
  const durations=Array.from({length:count},()=>lazPick(patterns,rng)),pitches=durations.flat().map((_,i)=>{if(i)at=Math.max(0,Math.min(7,at+lazPick([-2,-1,1,2],rng)));return base+(at===7?12:scale[at]);}),route=lazRoute(pitches);let ix=0;
  return {id:null,name:title,bpm:level==='bronze'?60:level==='silver'?70:80,bars:durations.map(ds=>ds.map(d=>({duration:d,notes:[route[ix++]]})))};
 }else if(task.kind==='accomp'){
  const minor=mode!=='major',form=[[0,minor?3:4,7],[5,minor?8:9,12],[7,11,14],[0,minor?3:4,7]];let last=[];
  groups=form.map(ch=>last=lazGrip(ch.map(n=>n+rootPC),last));title+=' · '+key;
  const pitch=f=>60+lazMod(rootPC+f);
  melody=form.flatMap((ch,i)=>[ch[0],ch[1],ch[2],ch[i===3?0:1]].map(pitch));labels=[key,lazSpelledAt(lazParseNote(key).letter+3,rootPC+5),lazSpelledAt(lazParseNote(key).letter+4,rootPC+7),key].map((n,i)=>n+(minor&&i!==2?'m':''));
 }
 else if(task.kind==='symbols'){
  const form=[[0,4,7],[9,12,16],[5,9,12,16],[7,11,14,17],[2,5,9,12],[11,14,17,20],[0,4,7]];let last=[];groups=form.map(ch=>last=lazGrip(ch.map(n=>n+rootPC),last));title+=' · '+key;
  const k=lazParseNote(key);labels=[[0,0,''],[5,9,'m'],[3,5,'maj7'],[4,7,'7'],[1,2,'m7'],[6,11,'°7'],[0,0,'']].map(([di,pc,suffix])=>lazSpelledAt(k.letter+di,k.pc+pc)+suffix);
 }
 return {id:null,name:title,labels,melody,bpm:level==='bronze'?60:level==='silver'?70:80,bars:lazBars(groups,task.kind==='scale'||task.kind==='double'||task.kind==='sight'?rhythm:arpeggio?1:4)};
}
