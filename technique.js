/* Original technical studies in 4/4; notation uses the shared course engine. */
'use strict';
function gsAddTechnique(courses){
 const make=(id,module,level,name,desc,tip,bpm,bars,tool='')=>({id,module,level,name,desc,tip,bpm,bars,tool,practice:['Spiele zunächst langsam und kontrolliert.','Wiederhole jeden Takt einzeln; nutze den Taktloop.','Steigere das Tempo erst nach drei sauberen Durchgängen.'],check:'Drei gleichmäßige, entspannte Durchgänge im gewählten Tempo.'});
 const note=(s,f,l=0,r='i')=>n(s,f,r,l);
 const eighth=(a,kind='pick')=>a.map(([s,f,l],i)=>ev(.5,note(s,f,l??(f===0?0:Math.min(f,4)),kind==='pick'?(i%2?'↑':'↓'):(s>=4?'p':s===3?'i':s===2?'m':'a'))));
 const quarter=(a,kind='pick')=>a.map(([s,f,l],i)=>ev(1,note(s,f,l??(f===0?0:Math.min(f,4)),kind==='pick'?(i%2?'↑':'↓'):(s>=4?'p':s===3?'i':s===2?'m':'a'))));
 const run=(s,fingers)=>fingers.map(f=>[s,f,f]);
 const am=[[5,0,0],[4,2,2],[3,2,3],[2,1,1],[1,0,0],[2,1,1],[3,2,3],[4,2,2]];
 const c=[[5,3,3],[4,2,2],[3,0,0],[2,1,1],[1,0,0],[2,1,1],[3,0,0],[4,2,2]];
 const t=(s,f,l=0,r='p')=>note(s,f,l,r);
 const simultaneous=(d,...notes)=>ev(d,...notes);
 const lessons=[
  make('x01',0,1,'Chromatik 1–2–3–4','Vier Finger nacheinander auf einer Saite, in beide Richtungen.','So nah wie möglich am Bundstäbchen greifen; nur nötigen Druck.',55,[eighth([...run(6,[1,2,3,4]),...run(5,[1,2,3,4])]),eighth([...run(4,[4,3,2,1]),...run(3,[4,3,2,1])])]),
  make('x02',0,2,'Fingerunabhängigkeit 1–3–2–4','Wechsle die Reihenfolge der Greiffinger, ohne die Hand zu verspannen.','Nicht erzwingen; kleine Bewegungen, bei Spannung pausieren.',50,[eighth([...run(4,[1,3,2,4]),...run(3,[1,3,2,4])]),eighth([...run(2,[4,2,3,1]),...run(1,[4,2,3,1])])]),
  make('x03',0,2,'Lagenwechsel 3–5–7','Bewege die ganze Hand zwischen Lagen, statt einzelne Finger zu spreizen.','Löse den Druck vor dem Verschieben; orientiere dich am Zielbund.',55,[quarter([[3,3,1],[3,5,3],[3,5,1],[3,7,3]]),quarter([[2,7,1],[2,9,3],[2,5,1],[2,7,3]])]),
  make('x04',1,1,'Wechselschlag über Saiten','Achtel mit durchgehendem Ab- und Aufschlag.','Die Bewegung bleibt klein, auch beim Saitenwechsel.',60,[eighth([[6,0],[6,2],[5,0],[5,2],[4,0],[4,2],[3,0],[3,2]]),eighth([[3,2],[3,0],[4,2],[4,0],[5,2],[5,0],[6,2],[6,0]])]),
  make('x05',1,2,'Saitensprünge','Springe zwischen Bass und Diskant. Alle übrigen Saiten bleiben still.','Langsam beginnen und die Saiten präzise treffen.',52,[eighth([[6,0],[1,0],[5,2],[2,0],[6,3],[1,3],[5,0],[3,2]]),eighth([[4,2],[1,0],[6,0],[2,3],[5,3],[1,0],[4,0],[3,0]])]),
  make('x06',1,2,'Palm Muting & Wechselbass','Dämpfe tiefe Saiten leicht am Steg und halte den Puls stabil.','Nicht zu stark auf die Saiten drücken.',68,[eighth([[6,0],[6,0],[6,2],[6,2],[5,2],[5,2],[6,0],[6,0]]),eighth([[5,0],[5,0],[5,2],[5,2],[6,3],[6,3],[6,0],[6,0]])]),
  make('x07',2,1,'Arpeggio Am / C','Spiele durchgehende Achtel mit p, i, m und a.','Halte die Akkordform; der Daumen übernimmt Basssaiten.',60,[eighth(am,'finger'),eighth(c,'finger')],'chords'),
  make('x08',2,2,'Travis Picking: Daumen und Diskant','Bass auf jedem Viertelschlag, Diskant auf den Zwischenzeiten.','Zuerst nur Bass, dann einzelne Diskanttöne ergänzen.',56,[[simultaneous(.5,t(6,0),t(1,0,0,'a')),ev(.5,t(2,0,0,'m')),ev(.5,t(4,2,2)),ev(.5,t(3,1,1,'i')),simultaneous(.5,t(6,0),t(2,0,0,'m')),ev(.5,t(1,0,0,'a')),ev(.5,t(4,2,2)),ev(.5,t(3,1,1,'i'))],[simultaneous(.5,t(5,0),t(1,0,0,'a')),ev(.5,t(2,1,1,'m')),ev(.5,t(4,2,2)),ev(.5,t(3,2,3,'i')),ev(.5,t(5,0)),ev(.5,t(2,1,1,'m')),ev(.5,t(4,2,2)),ev(.5,t(1,0,0,'a'))]]),
  make('x09',2,2,'Klassische Diskant-Koordination','Spiele i–m–a in wechselnder Folge über drei hohe Saiten.','Tirando: Nachbarsaiten dürfen weiterklingen.',54,[eighth([[3,0],[2,0],[1,0],[2,0],[3,0],[1,0],[2,0],[1,0]],'finger'),eighth([[3,2],[2,1],[1,0],[2,1],[3,2],[1,0],[2,1],[3,2]],'finger')]),
  make('x10',3,2,'Hammer-on und Pull-off','Schlage jeweils nur den ersten Ton eines verbundenen Paars an.','Die Greifhand sorgt für einen klaren gebundenen Ton.',50,[quarter([[3,5,1],[3,7,3],[3,7,3],[3,5,1]]),quarter([[2,5,1],[2,8,4],[2,8,4],[2,5,1]])]),
  make('x11',3,2,'Slides und Lagenwechsel','Verbinde den ersten und zweiten Ton jedes Taktes mit einem Slide.','Fingerdruck während des kurzen Slides halten, Ziel sauber treffen.',55,[quarter([[3,5,1],[3,7,1],[2,5,1],[2,8,4]]),quarter([[2,8,1],[2,10,1],[1,8,1],[1,10,3]])]),
  make('x12',3,3,'Ganzton-Bending und Vibrato','Spiele den Zielton zuerst normal, dann vergleiche ihn mit dem Ganzton-Bending zwei Bünde darunter.','Bei Bendings unterstützende Finger einsetzen, Tonhöhe kontrollieren. Auf Nylonsaiten das Bending vorsichtig oder gar nicht ausführen.',45,[quarter([[2,10,3],[2,8,3],[2,8,3],[2,10,3]]),quarter([[3,9,3],[3,7,3],[3,7,3],[3,9,3]])],'mic')
 ];
 courses.push({id:'technique',name:'Technikstudio',icon:'✦',desc:'Zwölf Originalstudien für Greifhand, Wechselschlag, Fingerstyle und Ausdruck. Mit Noten, TAB, Fingersätzen und Tempotraining.',modules:['Greifhand & Koordination','Plektrum & Dämpfung','Fingerstyle & Klassik','Legato & Ausdruck'],lessons});
}
