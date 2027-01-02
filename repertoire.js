/* Guitar Studio: private browser-only repertoire. No song data is bundled or uploaded. */
'use strict';
let repApi=null,repLoadToken=0,repLibrary=[],repCurrent=null,repDb=null,repLibPromise=null,repLoading=false;
const repVendor='./vendor/',repMax=30*1024*1024;
function repMessage(text,error=false){const e=document.getElementById('repStatus');if(e){e.textContent=text;e.className='rep-status'+(error?' rep-error':'')}}
let repLocalSoundUrl=null;
function repDestroy(){repLoadToken++;if(repLocalSoundUrl){URL.revokeObjectURL(repLocalSoundUrl);repLocalSoundUrl=null;}if(repApi){try{repApi.destroy()}catch{}repApi=null}repCurrent=null;repLoading=false}
function repEsc(s){return String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]))}
function repReadDb(){return new Promise((resolve,reject)=>{if(!window.indexedDB){reject(Error('Lokaler Speicher ist nicht verfügbar.'));return}const req=indexedDB.open('guitar-studio-repertoire',1);req.onupgradeneeded=()=>{req.result.createObjectStore('songs',{keyPath:'id'})};req.onsuccess=()=>{repDb=req.result;const tx=repDb.transaction('songs','readonly'),q=tx.objectStore('songs').getAll();q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error)};req.onerror=()=>reject(req.error)})}
function repWrite(item,remove=false){return new Promise((resolve,reject)=>{if(!repDb){reject(Error('Lokaler Speicher nicht verfügbar.'));return}const tx=repDb.transaction('songs','readwrite'),store=tx.objectStore('songs');if(remove)store.delete(item.id);else store.put(item);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error)})}
function repList(){const e=document.getElementById('repList');if(!e)return;const visible=typeof gsSongVisible==='function'?repLibrary.filter(gsSongVisible):repLibrary;e.innerHTML=visible.length?'<p class="small">'+visible.length+' von '+repLibrary.length+' Stücken</p>'+visible.map(x=>'<div class="rep-item"><button class="rep-song'+(repCurrent?.id===x.id?' active':'')+'" data-rep-open="'+repEsc(x.id)+'"><strong>'+(x.favorite?'★ ':'')+repEsc(x.title||x.name)+'</strong><small>'+repEsc(x.artist||x.name)+(x.bars?' · '+x.bars+' Takte':'')+'</small>'+(typeof gsSongGenreBadge==='function'?gsSongGenreBadge(x):'')+'</button><button data-rep-save="'+repEsc(x.id)+'" title="Originaldatei herunterladen">↓</button><button data-rep-remove="'+repEsc(x.id)+'" title="Lokal aus Repertoire entfernen">×</button></div>').join(''):'<p class="small">'+(repLibrary.length?'Keine Stücke entsprechen dem Filter.':'Noch keine Stücke importiert.')+'</p>'}
function repPlayerMarkup(){return '<div class="panel rep-player" id="repPlayer" hidden><div class="rep-playerhead"><h2 id="repTitle">Notenplayer</h2><p id="repMeta" class="small"></p><div class="gs-rep-actions" id="repLibraryActions" hidden><button data-rep-browse>← Stücke</button><button data-rep-info>Stückdaten</button></div></div><div class="gs-transport"><button id="repPlay" class="primary" title="Spielen / Pause · Leertaste" disabled>▶ Spielen</button><button id="repStop" disabled>■ Stopp</button><div class="rep-time" id="repTime">0:00 / 0:00</div><label class="gs-tempo">Tempo <strong id="repSpeedLabel">100 %</strong><input id="repSpeed" type="range" min="25" max="150" step="5" value="100"></label></div><div class="gs-player-views"><label>Ansicht<select id="repView"><option value="0">Original</option><option value="1">Noten + TAB</option><option value="2">Noten mit Fingersatz</option><option value="3">TAB</option></select></label><label>Spur anzeigen<select id="repTrack"></select></label><label><input id="repMetro" type="checkbox"> Metronom</label><label><input id="repLoop" type="checkbox"> Loop</label><button id="repFlow" type="button" disabled>▶ Guitar Flow</button><button class="gs-view-jump" data-rep-scroll="repFretSection">Griffbrett ↓</button></div>'+(typeof sfMarkup==='function'?sfMarkup():'')+'<details class="gs-player-options"><summary>Taktbereich, Spuren &amp; Klang</summary><div class="rep-tools"><label>Von Takt<select id="repFrom"></select></label><label>Bis Takt<select id="repTo"></select></label><button id="repRange">Bereich wählen</button><button id="repAll">Ganzes Stück</button></div><div id="repMix" class="rep-mix"></div>'+(typeof gsLocalSoundMarkup==='function'?gsLocalSoundMarkup():'')+'</details><div id="repViewport" class="rep-viewport"><div id="repSheet"></div></div><section class="rep-fretsection" id="repFretSection"><div class="rep-frethead"><h3>Mitspiel-Griffbrett</h3><button class="gs-view-jump" data-rep-scroll="repViewport">Noten ↑</button><label><input id="repFretShow" type="checkbox" checked> Anzeigen</label></div><div id="repFretBody"><div class="rep-frettools"><label>Instrument <select id="repFretStaff"></select></label><label><input id="repFretFollow" type="checkbox" checked> Lage automatisch verfolgen</label><label><input id="repFretNames" type="checkbox" checked> Notennamen</label></div><p id="repFretTuning" class="small"></p><div id="repFretScroll" class="fretboard-scroll"><div id="repFretBoard" class="fret rep-fretboard"></div></div><div class="rep-fretlegend" id="repFretLegend"><span><i></i> Notierte Position</span><span><i class="alternative"></i> Mögliche Position ohne TAB</span></div><p id="repFretReadout" class="fret-readout">Starte die Wiedergabe oder tippe auf eine Note.</p></div></section><details class="rep-practice" id="repPractice"><summary>Übungsstudio <span>Schrittmodus · Tempotraining · Passagen</span></summary><div class="rep-practice-body"><div class="rep-practice-group"><h3>Schritt für Schritt</h3><div class="rep-tools"><button id="repStepPrev" disabled>‹ Zurück</button><button id="repStepPlay" disabled>♪ Griff spielen</button><button id="repStepNext" disabled>Weiter ›</button><label><input id="repCountIn" type="checkbox"> Vorzähler</label></div><p id="repStepInfo" class="small">Einzelne Notengruppen der gewählten Spur im Taktbereich anhören.</p></div><div class="rep-practice-group"><h3>Automatisches Tempotraining</h3><div class="rep-trainer-grid"><label>Start (%)<input type="number" id="repTrainStart" min="25" max="150" step="5" value="50"></label><label>Ziel (%)<input type="number" id="repTrainGoal" min="25" max="150" step="5" value="100"></label><label>Steigerung (%)<input type="number" id="repTrainIncrement" min="5" max="50" step="5" value="5"></label><label>Durchgänge je Tempo<input type="number" id="repTrainRepeats" min="1" max="20" value="3"></label></div><div class="rep-tools"><button class="primary" id="repTrainBegin" disabled>Training starten</button><button id="repTrainCancel" disabled>Beenden</button><span id="repTrainInfo" class="small">Verwendet den ausgewählten Taktbereich.</span></div><progress id="repTrainProgress" value="0" max="1" hidden></progress></div><div class="rep-practice-group"><h3>Meine Übungspassagen</h3><div class="rep-tools"><input id="repPassName" type="text" maxlength="80" placeholder="Name, z. B. Solo" aria-label="Name der Übungspassage"><button id="repPassSave" disabled>Passage speichern</button></div><div id="repPassages"></div></div></div></details><p id="repNotice" class="small rep-notice"></p></div>'}
async function repPage(){repDestroy();const token=repLoadToken;document.getElementById('content').innerHTML='<div class="eyebrow">Deine Musik</div><h1>Repertoire</h1><div class="row"><button data-page="library">Freie Musikbibliothek öffnen →</button></div><p class="small">Importiere deine eigenen Partituren. Dateien bleiben lokal, bis du sie ausdrücklich in deiner privaten Praim-Bibliothek sicherst.</p><details class="panel gs-disclosure gs-song-select" id="repBrowser" open><summary>Stücke auswählen oder importieren</summary><div class="gs-disclosure-body"><div class="panel rep-import"><h2>Meine Stücke</h2><label class="rep-file-label"><span>+ Datei auswählen</span><input id="repFile" type="file" accept=".gp,.gp3,.gp4,.gp5,.gpx,.gp6,.gp7,.gp8,.musicxml,.xml,.mxl,.mscx,.mscz"></label><p class="small">Guitar Pro 3–8 · MusicXML/XML/MXL · MuseScore MSCX/MSCZ (Basisimport)</p>'+(typeof gsSongFilterMarkup==='function'?gsSongFilterMarkup():'')+'<div id="repList"></div></div>'+(typeof gsSongRemoteMarkup==='function'?gsSongRemoteMarkup():'')+'</div></details><div id="repStatus" class="rep-status" role="status">Bereit zum Import.</div>'+repPlayerMarkup()+(typeof gsSongDetailsMarkup==='function'?gsSongDetailsMarkup():'');if(typeof gsSongInit==='function')gsSongInit();
 document.getElementById('repFile').onchange=async e=>{const f=e.target.files?.[0];e.target.value='';if(!f)return;if(f.size>repMax){repMessage('Datei ist größer als 30 MB.',true);return}try{const bytes=await f.arrayBuffer();if(page!=='repertoire')return;const item={id:crypto.randomUUID?.()||String(Date.now()),name:f.name,bytes,title:f.name.replace(/\.[^.]+$/,''),artist:'',bars:0};await repOpen(item,true)}catch(err){repMessage('Import nicht möglich: '+err.message,true)}};
 try{if(!repDb)repLibrary=await repReadDb();if(token===repLoadToken&&page==='repertoire')repList()}catch(e){if(token===repLoadToken)repMessage('Lokale Speicherung ist in diesem Browser nicht verfügbar. Abspielen bleibt möglich.',true)}repList()
}
function repEngine(){if(window.alphaTab)return Promise.resolve(window.alphaTab);if(repLibPromise)return repLibPromise;repLibPromise=new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=repVendor+'alphaTab.min.js';s.onload=()=>window.alphaTab?resolve(window.alphaTab):reject(Error('Noten-Engine konnte nicht initialisiert werden.'));s.onerror=()=>{repLibPromise=null;reject(Error('Noten-Engine konnte nicht geladen werden.'))};document.head.appendChild(s)});return repLibPromise}
function repXML(text){const d=new DOMParser().parseFromString(text,'application/xml');if(d.querySelector('parsererror'))throw Error('Ungültige XML-Datei.');return d}
function repChildren(e,name){return Array.from(e?.children||[]).filter(n=>n.localName===name)}
function repChild(e,name){return repChildren(e,name)[0]||null}
function repText(e,name,def=''){return repChild(e,name)?.textContent?.trim()||def}
function repNum(e,name,def=0){const v=Number(repText(e,name,''));return repChild(e,name)&&Number.isFinite(v)?v:def}
/* ZIP entries are extracted in memory. Sizes are bounded, encrypted/ZIP64 archives are rejected. */
async function repUnzip(bytes,extensions){const u=new Uint8Array(bytes),dv=new DataView(u.buffer,u.byteOffset,u.byteLength);if(u.length<22)throw Error('ZIP-Datei zu kurz.');let end=-1;for(let i=u.length-22;i>=Math.max(0,u.length-65557);i--)if(dv.getUint32(i,true)===0x06054b50){end=i;break}if(end<0)throw Error('ZIP-Verzeichnis nicht gefunden.');let pos=dv.getUint32(end+16,true),count=dv.getUint16(end+10,true);if(count===65535||count>10000)throw Error('ZIP64 oder großes ZIP-Archiv nicht unterstützt.');let entries=[];for(let i=0;i<count;i++){if(pos+46>u.length||dv.getUint32(pos,true)!==0x02014b50)throw Error('Beschädigtes ZIP-Verzeichnis.');const nl=dv.getUint16(pos+28,true),xl=dv.getUint16(pos+30,true),cl=dv.getUint16(pos+32,true);if(pos+46+nl+xl+cl>u.length)throw Error('Beschädigter ZIP-Eintrag.');const name=new TextDecoder().decode(u.subarray(pos+46,pos+46+nl));entries.push({name,flag:dv.getUint16(pos+8,true),method:dv.getUint16(pos+10,true),size:dv.getUint32(pos+20,true),plain:dv.getUint32(pos+24,true),offset:dv.getUint32(pos+42,true)});pos+=46+nl+xl+cl}
 async function extract(e){if(!e||e.flag&1||e.plain>repMax)throw Error('Verschlüsselte oder zu große Archivdatei.');let p=e.offset;if(p+30>u.length||dv.getUint32(p,true)!==0x04034b50)throw Error('Ungültiger ZIP-Eintrag.');p+=30+dv.getUint16(p+26,true)+dv.getUint16(p+28,true);if(p+e.size>u.length)throw Error('Archivinhalt unvollständig.');let data=u.slice(p,p+e.size);if(e.method===0)return data;if(e.method!==8||typeof DecompressionStream==='undefined')throw Error('ZIP-Kompression wird von diesem Browser nicht unterstützt.');const reader=new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();let parts=[],length=0;try{for(;;){let x=await reader.read();if(x.done)break;length+=x.value.length;if(length>repMax||length>e.plain)throw Error('ZIP-Inhalt überschreitet Größenlimit.');parts.push(x.value)}}finally{await reader.cancel().catch(()=>{})}if(length!==e.plain)throw Error('ZIP-Länge ungültig.');let out=new Uint8Array(length),at=0;for(let b of parts){out.set(b,at);at+=b.length}return out}
 let selected=null;const container=entries.find(x=>x.name.toLowerCase()==='meta-inf/container.xml');if(container){try{let xml=repXML(new TextDecoder().decode(await extract(container)));let roots=Array.from(xml.getElementsByTagNameNS('*','rootfile'));for(let root of roots){let path=root.getAttribute('full-path');let found=entries.find(e=>e.name===path);if(found&&extensions.some(ext=>found.name.toLowerCase().endsWith(ext))){selected=found;break}}}catch{}}
 if(!selected)selected=entries.find(e=>!e.name.toLowerCase().startsWith('meta-inf/')&&extensions.some(ext=>e.name.toLowerCase().endsWith(ext)));if(!selected)throw Error('Keine passende Partitur im Archiv gefunden.');return await extract(selected)}
/* Native MuseScore -> MusicXML basic converter. Explicit pitches, rhythm and staves only;
   no missing notes are inferred. Unsupported score structures are signalled. */
function repMuseToMusicXML(source){
 const doc=repXML(source),root=doc.documentElement;if(root.localName!=='museScore')throw Error('Keine MuseScore-MSCX-Datei.');
 const score=repChild(root,'Score');if(!score)throw Error('MuseScore-Partitur fehlt.');
 const staves=repChildren(score,'Staff');if(!staves.length)throw Error('Keine Notensysteme gefunden.');
 const declarations=new Map();for(let part of repChildren(score,'Part')){const instrument=repChild(part,'Instrument'),name=repText(part,'trackName',repText(instrument,'trackName','Instrument'));for(let staff of repChildren(part,'Staff'))declarations.set(staff.getAttribute('id'),{name,tuning:repChildren(repChild(instrument,'StringData'),'string').map(n=>Number(n.textContent)).filter(Number.isFinite),program:repNum(repChild(instrument,'Channel'),'program',24)})}
 const meta=name=>Array.from(score.querySelectorAll('metaTag')).find(x=>x.getAttribute('name')===name)?.textContent?.trim()||'';
 const title=meta('workTitle')||meta('movementTitle')||'MuseScore-Partitur',composer=meta('composer');
 const div=960,types={long:16,breve:8,whole:4,half:2,quarter:1,eighth:.5,'16th':.25,'32nd':.125,'64th':.0625,'128th':.03125,'256th':.015625},pcs=['C','C','D','D','E','F','F','G','G','A','A','B'];
 const fraction=(s)=>{const a=String(s).split('/').map(Number);return a.length===2&&a[1]?a[0]/a[1]:Number(s)};
 function pitch(m){let k=m%12;return '<pitch><step>'+pcs[k]+'</step>'+([1,3,6,8,10].includes(k)?'<alter>1</alter>':'')+'<octave>'+(Math.floor(m/12)-1)+'</octave></pitch>'}
 let xml='<?xml version="1.0" encoding="UTF-8"?><score-partwise version="4.0"><work><work-title>'+repEsc(title)+'</work-title></work><identification><creator type="composer">'+repEsc(composer)+'</creator></identification><part-list>';
 staves.forEach((staff,i)=>xml+='<score-part id="P'+(i+1)+'"><part-name>'+repEsc(declarations.get(staff.getAttribute('id'))?.name||'System '+(i+1))+'</part-name><score-instrument id="I'+(i+1)+'"><instrument-name>'+repEsc(declarations.get(staff.getAttribute('id'))?.name||'Instrument')+'</instrument-name></score-instrument></score-part>');
 xml+='</part-list>';
 let notes=0,warnings=new Set();
 staves.forEach((staff,si)=>{const def=declarations.get(staff.getAttribute('id')),tuning=def?.tuning||[],measures=repChildren(staff,'Measure');let beats=4,beatType=4,prevMeter='',key=0;xml+='<part id="P'+(si+1)+'">';
 measures.forEach((m,mi)=>{let voices=repChildren(m,'voice');if(!voices.length)voices=[m];let ts=m.getElementsByTagName('TimeSig')[0];if(ts){beats=repNum(ts,'sigN',beats);beatType=repNum(ts,'sigD',beatType)}if(!(beats>0&&beatType>0))throw Error('Unbekannter Takt.');
 let ks=m.getElementsByTagName('KeySig')[0];if(ks)key=repNum(ks,'accidental',repNum(ks,'concertKey',key));
 let nominal=div*beats*4/beatType,ml=m.getAttribute('len');let barLength=ml?Math.round(fraction(ml)*4*div):Math.round(nominal);if(!Number.isFinite(barLength)||barLength<=0)barLength=Math.round(nominal);
 xml+='<measure number="'+(mi+1)+'">';
 let meter=beats+'/'+beatType;if(mi===0||meter!==prevMeter||ks){xml+='<attributes>'+(mi===0?'<divisions>'+div+'</divisions>':'')+'<key><fifths>'+key+'</fifths></key><time><beats>'+beats+'</beats><beat-type>'+beatType+'</beat-type></time>'+(mi===0?'<clef><sign>G</sign><line>2</line>'+(tuning.length?'<clef-octave-change>-1</clef-octave-change>':'')+'</clef>'+(tuning.length?'<staff-details><staff-lines>'+tuning.length+'</staff-lines>'+tuning.map((p,i)=>'<staff-tuning line="'+(i+1)+'"><tuning-step>'+pcs[p%12]+'</tuning-step>'+([1,3,6,8,10].includes(p%12)?'<tuning-alter>1</tuning-alter>':'')+'<tuning-octave>'+ (Math.floor(p/12)-1)+'</tuning-octave></staff-tuning>').join('')+'</staff-details>':''):'')+'</attributes>';prevMeter=meter}
 if(repChild(m,'startRepeat'))xml+='<barline location="left"><repeat direction="forward"/></barline>';
 let cursor=0;
 voices.forEach((v,vi)=>{if(vi&&cursor){xml+='<backup><duration>'+cursor+'</duration></backup>';cursor=0}
 const tuplets=new Map();let active=[];for(const e of Array.from(v.children)){
 let tag=e.localName;if(tag==='Tuplet'&&repChild(e,'actualNotes')){const a=repNum(e,'actualNotes'),n=repNum(e,'normalNotes'),id=e.getAttribute('id');if(a>0&&n>0){const t={a,n};if(id)tuplets.set(id,t);else active.push(t)}else warnings.add('Tuplet');continue}
 if(tag==='endTuplet'){active.pop();continue}
 if(tag==='location'||tag==='tick'){let delta=tag==='location'?Math.round(fraction(repText(e,'fractions','0'))*4*div):0;if(delta>0){xml+='<forward><duration>'+delta+'</duration></forward>';cursor+=delta}else if(delta<0&&cursor+delta>=0){xml+='<backup><duration>'+(-delta)+'</duration></backup>';cursor+=delta}else if(tag==='tick')warnings.add('Explizite Positionsangaben');continue}
 if(tag==='Tempo'){let tempo=repNum(e,'tempo')*60;if(tempo>0)xml+='<direction><direction-type><metronome><beat-unit>quarter</beat-unit><per-minute>'+tempo+'</per-minute></metronome></direction-type><sound tempo="'+tempo+'"/></direction>';continue}
 if(tag!=='Chord'&&tag!=='Rest')continue;
 let typ=repText(e,'durationType','quarter'),explicit=repText(e,'duration',''),dots=repNum(e,'dots',0),ratio=tuplets.get(repText(e,'Tuplet'))||active[active.length-1],raw=typ==='measure'?barLength/div:types[typ];
 if(raw===undefined&&!explicit)throw Error('Nicht unterstützter Notenwert: '+typ);
 if(explicit){raw=fraction(explicit)*4}else{raw*=2-Math.pow(.5,dots);if(ratio)raw*=ratio.n/ratio.a}
 let duration=Math.round(raw*div);if(!Number.isFinite(duration)||duration<=0)throw Error('Ungültige Notendauer.');
 const ns=repChildren(e,'Note'),grace=Array.from(e.children).some(c=>['acciaccatura','appoggiatura','grace4','grace16','grace32','grace8'].includes(c.localName));
 const noteBody=()=>'<duration>'+duration+'</duration><voice>'+(vi+1)+'</voice><type>'+(typ==='measure'?'whole':typ==='long'?'long':types[typ]?typ:'quarter')+'</type>'+Array.from({length:Math.min(dots,4)},()=>'<dot/>').join('')+(ratio?'<time-modification><actual-notes>'+ratio.a+'</actual-notes><normal-notes>'+ratio.n+'</normal-notes></time-modification>':'');
 if(tag==='Rest'){xml+='<note><rest'+(typ==='measure'?' measure="yes"':'')+'/>'+noteBody()+'</note>';cursor+=duration}
 else if(ns.length){for(let ni=0;ni<ns.length;ni++){let n=ns[ni],p=repNum(n,'pitch',NaN);if(!Number.isInteger(p)||p<0||p>127)throw Error('Note ohne explizite MIDI-Tonhöhe.');let string=repNum(n,'string',NaN),fret=repNum(n,'fret',NaN);xml+='<note>'+(grace?'<grace/>':'')+(ni?'<chord/>':'')+pitch(p)+(grace?'<voice>'+(vi+1)+'</voice><type>eighth</type>':noteBody())+(Number.isInteger(string)&&Number.isInteger(fret)&&fret>=0&&string>=0?'<notations><technical><string>'+(string+1)+'</string><fret>'+fret+'</fret></technical></notations>':'')+'</note>';notes++}
 if(!grace)cursor+=duration;else warnings.add('Verzierungen')}
 else warnings.add('Leerer Akkord');
 if(e.querySelector('Spanner,Articulation,Tremolo,Glissando'))warnings.add('Spezialtechniken und Bindungen');
 }
 if(cursor>barLength+2)warnings.add('Taktlängen');
 });
 if(cursor<barLength)xml+='<forward><duration>'+(barLength-cursor)+'</duration></forward>';
 const end=repChild(m,'endRepeat');if(end)xml+='<barline location="right"><repeat direction="backward" times="'+Math.max(2,Number(end.textContent)||2)+'"/></barline>';
 xml+='</measure>'});xml+='</part>'});
 if(!notes)throw Error('Keine expliziten spielbaren Noten gefunden. Bitte MusicXML exportieren.');
 xml+='</score-partwise>';return {data:new TextEncoder().encode(xml),noteCount:notes,warnings:[...warnings]}
}
async function repPrepare(item){let ext=item.name.split('.').pop().toLowerCase(),data=new Uint8Array(item.bytes),notice='';
 if(ext==='mscz'||ext==='mscx'){if(ext==='mscz')data=await repUnzip(data,['.mscx']);const converted=repMuseToMusicXML(new TextDecoder().decode(data));data=converted.data;notice='MuseScore-Basisimport: Noten und grundlegende Rhythmik. '+(converted.warnings.length?'Nicht vollständig abgebildet: '+converted.warnings.join(', ')+'. ':'')+'Für originalgetreue Details bitte in MuseScore als MusicXML exportieren.'}
 else if(ext==='mxl'){data=await repUnzip(data,['.musicxml','.xml'])}
 else if(!['gp','gp3','gp4','gp5','gpx','gp6','gp7','gp8','musicxml','xml'].includes(ext))throw Error('Dateiformat nicht unterstützt.');
 return {data,notice}}
// Physical fret positions use alphaTab's low-string-first note numbering and reversed tuning.
const repFretPitchNames=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B','H'];
function repFretName(midi,octave=false){return repFretPitchNames[((midi%12)+12)%12]+(octave?Math.floor(midi/12)-1:'')}
function repFretInstruments(score){
 const result=[];
 for(const track of score.tracks)for(const staff of track.staves){
  if(staff.isPercussion)continue;
  const program=track.playbackInfo?.program;
  const actual=staff.tuning?.length>0;
  if(!actual&&!(program>=24&&program<=39)&&!/guitar|gitarre|bass|gitarren/i.test(track.name||''))continue;
  const bass=program>=32&&program<=39||/bass/i.test(track.name||'');
  const tuning=actual?Array.from(staff.tuning):bass?[43,38,33,28]:[64,59,55,50,45,40];
  if(!tuning.length||tuning.length>12)continue;
  let max=24;for(const bar of staff.bars)for(const voice of bar.voices)for(const beat of voice.beats)for(const n of beat.notes)if(n.isStringed&&Number.isInteger(n.fret))max=Math.max(max,Math.min(48,n.fret));
  result.push({staff,track,tuning,actual,capo:Math.max(0,staff.capo||0),max,label:(track.name||'Spur '+(track.index+1))+(track.staves.length>1?' · System '+(staff.index+1):'')});
 }
 return result;
}
function repFretPositions(instrument,beats,smart=null){
 const positions=new Map(),notes=[],{staff,tuning,capo,max}=instrument;
 for(const beat of beats||[]){
  if(beat.voice?.bar?.staff!==staff||beat.isRest)continue;
  for(const n of beat.notes||[]){
   if(n.isPercussion)continue;
   const optimized=smart?.map.get(n);
   if(optimized){const {string,fret,midi}=optimized,finger=optimized.displayFinger??optimized.finger,row=string-1,label=midi===null?'×':repFretName(midi);
    positions.set(row+':'+fret,{row,fret,midi,label,exact:true,finger,smart:true});notes.push((midi===null?'X':repFretName(midi,true))+' · S'+string+'/'+fret+(finger&&smart.showFingers!==false?' · Finger '+finger:''));continue;}
   if(n.isStringed&&n.string>=1&&n.string<=tuning.length&&Number.isInteger(n.fret)&&n.fret>=0&&n.fret<=max){
    const row=tuning.length-n.string,fret=n.fret,midi=tuning[row]+capo+fret;
    const label=n.isDead?'×':repFretName(midi);
    positions.set(row+':'+fret,{row,fret,midi,label,exact:true});
    notes.push((n.isDead?'X':repFretName(midi,true))+' · S'+(row+1)+'/'+fret);
   }else if(!n.isStringed&&!n.isDead){
    const midi=typeof n.calculateRealValue==='function'?n.calculateRealValue(false,false):n.realValue;
    if(!Number.isInteger(midi)||midi<0||midi>127)continue;
    notes.push(repFretName(midi,true)+' (ohne TAB)');
    tuning.forEach((open,row)=>{const fret=midi-open-capo,key=row+':'+fret;if(fret>=0&&fret<=max&&!positions.has(key))positions.set(key,{row,fret,midi,label:repFretName(midi),exact:false})});
   }
  }
 }
 if(smart){const frame=(beats||[]).map(b=>smart.byBeat.get(b)).filter(Boolean).sort((a,b)=>b.time-a.time)[0];if(frame)for(const [kind,list] of [['held',frame.held],['prepare',frame.prepare]])for(const p of list){const row=p.string-1,key=row+':'+p.fret;if(!positions.has(key))positions.set(key,{row,fret:p.fret,midi:p.midi,label:p.midi===null?'×':repFretName(p.midi),exact:false,smart:true,finger:p.displayFinger??p.finger,kind});}}
 return {positions:[...positions.values()],notes:[...new Set(notes)]};
}
function repInitFret(score,api,live,trackSelect){
 const el=id=>document.getElementById(id),section=el('repFretSection'),body=el('repFretBody'),board=el('repFretBoard'),scroll=el('repFretScroll'),selector=el('repFretStaff'),readout=el('repFretReadout');
 const instruments=repFretInstruments(score);let selected=null,beats=[],cells=new Map(),highlighted=[],lastKey='',manual=false,smart=null,showFinger=true,smartChange=null,smartPreview=null;
 section.hidden=!instruments.length;if(!instruments.length)return {selectTrack(){},clear(){},preview(){},release(){}};
 selector.innerHTML=instruments.map((x,i)=>'<option value="'+i+'">'+repEsc(x.label)+'</option>').join('');
 el('repFretShow').onchange=e=>{body.hidden=!e.target.checked;if(!body.hidden)paint(true)};
 el('repFretFollow').onchange=()=>paint(true);
 el('repFretNames').onchange=()=>paint(true);
 function choose(index){
  selected=instruments[index]||instruments[0];selector.value=String(instruments.indexOf(selected));const {tuning,capo,max,actual}=selected;
  board.style.setProperty('--fret-count',max+1);board.style.setProperty('--rep-strings',tuning.length);
  board.dataset.instrument=selected.track.playbackInfo?.program>=27&&selected.track.playbackInfo?.program<=31?'electric':'acoustic';
  const end=tuning.length+2;
  let html='<span class="fret-number">Bund</span><div class="fret-wood" style="grid-column:3 / '+(max+3)+';grid-row:2 / '+end+'"></div>';
  for(let f=0;f<=max;f++){const col=f+2;html+='<span class="fret-number" style="grid-column:'+col+';grid-row:1">'+(f===0?'0':f)+'</span><div class="fret-wire '+(f===0?'nut':'')+'" style="grid-column:'+col+';grid-row:2 / '+end+'"></div>';if([3,5,7,9,12,15,17,19,21,24,27,29,31,33,36,39,41,43,45,48].includes(f))html+='<div class="fret-inlay" style="grid-column:'+col+';grid-row:2 / '+end+'"><i></i>'+(f%12===0?'<i></i>':'')+'</div>'}
  tuning.forEach((m,row)=>{html+='<span class="string-label" style="grid-column:1;grid-row:'+(row+2)+'" title="Saite '+(row+1)+'">'+repFretName(m+capo,true)+'</span>';for(let f=0;f<=max;f++)html+='<span class="fret-cell '+(f===0?'open-cell':'')+'" data-rep-cell="'+row+':'+f+'" style="grid-column:'+(f+2)+';grid-row:'+(row+2)+';--string-thickness:'+(1+row*.36)+'px" title="Saite '+(row+1)+', Bund '+f+' · '+repFretName(m+capo+f,true)+'"><span class="note-dot"></span></span>'});
  board.innerHTML=html;cells=new Map([...board.querySelectorAll('[data-rep-cell]')].map(e=>[e.dataset.repCell,e]));highlighted=[];lastKey='';scroll.scrollLeft=0;
  el('repFretTuning').textContent=(actual?'Stimmung: ':'Angenommene Standardstimmung: ')+tuning.slice().reverse().map(x=>repFretName(x,true)).join(' – ')+(capo?' · Kapodaster '+capo+' (Bünde relativ)':'');
  if(smartChange)smartChange();paint(true);
 }
 function paint(force=false){
  if(!selected||body.hidden)return;
  const {positions,notes}=repFretPositions(selected,beats,smart?{...smart,showFingers:showFinger}:null),names=el('repFretNames').checked;
  const key=positions.map(p=>p.row+':'+p.fret+':'+p.exact+':'+p.label+':'+p.finger+':'+p.kind).join('|')+';'+notes.join('|')+';'+names+';'+showFinger;
  if(!force&&key===lastKey)return;lastKey=key;
  for(const c of highlighted)c.classList.remove('rep-exact','rep-alternative','rep-smart-held','rep-smart-prepare');
  highlighted=[];
  for(const p of positions){const c=cells.get(p.row+':'+p.fret);if(!c)continue;c.classList.add(p.kind==='held'?'rep-smart-held':p.kind==='prepare'?'rep-smart-prepare':p.exact?'rep-exact':'rep-alternative');c.firstElementChild.textContent=p.smart&&showFinger&&p.finger?String(p.finger):names?p.label:(p.label==='×'?'×':String(p.fret));highlighted.push(c)}
  const active=beats.filter(b=>b.voice?.bar?.staff===selected.staff);
  const bar=active[0]?.voice?.bar?.index;
  readout.textContent=(Number.isInteger(bar)?'Takt '+(bar+1)+' · ':'')+(notes.length?notes.join('  |  '):active.length?'Pause / keine Note':'Starte die Wiedergabe oder tippe auf eine Note.');
  if(el('repFretFollow').checked&&positions.length){const target=positions.filter(p=>p.exact);const p=target.length?target.reduce((a,b)=>a.fret>b.fret?a:b):positions.reduce((a,b)=>a.fret<b.fret?a:b);const c=cells.get(p.row+':'+p.fret);if(c){const r=c.getBoundingClientRect(),v=scroll.getBoundingClientRect();if(r.right>v.right-8||r.left<v.left+42)scroll.scrollLeft+=r.left-v.left-scroll.clientWidth*.55}}
 }
 selector.onchange=()=>choose(Number(selector.value));
 choose(0);
 api.activeBeatsChanged.on(e=>{if(!live()||manual)return;beats=e.activeBeats||[];paint()});
 api.beatMouseDown.on(beat=>{if(!live()||!beat)return;manual=false;beats=[beat];const index=instruments.findIndex(x=>x.staff===beat.voice?.bar?.staff);if(index>=0&&instruments[index]!==selected)choose(index);else paint(true)});
 api.playerFinished.on(()=>{if(live()&&!manual){beats=[];paint(true)}});
 return {instrument:()=>selected,setSmart(result,fingers=true){smart=result;showFinger=fingers;const legend=el('repFretLegend');if(legend)legend.innerHTML=result?'<span><i></i> Optimierte Position</span><span>● Halten · ◌ Vorbereiten</span>':'<span><i></i> Notierte Position</span><span><i class="alternative"></i> Mögliche Position ohne TAB</span>';paint(true)},onSmartStaff(fn){smartChange=fn},onSmartPreview(fn){smartPreview=fn},selectTrack(){if(trackSelect.value==='all')return;const index=instruments.findIndex(x=>x.track.index===Number(trackSelect.value));if(index>=0&&instruments[index]!==selected)choose(index)},clear(){manual=false;beats=[];paint(true)},release(){manual=false},preview(beat){manual=true;beats=[beat];const index=instruments.findIndex(x=>x.staff===beat.voice?.bar?.staff);if(index>=0&&instruments[index]!==selected)choose(index);else paint(true);smartPreview?.([beat])}};
}
// Pure helpers for a finite tempo ladder and written-order, score-derived beat previews.
function repTrainingPlan(start,goal,increment,repeats){
 const nums=[start,goal,increment,repeats];if(!nums.every(Number.isInteger)||start<25||goal>150||goal<start||increment<5||increment>50||repeats<1||repeats>20)throw Error('Bitte gültige Werte wählen: 25–150 %, Ziel ≥ Start, Steigerung 5–50 %, 1–20 Durchgänge.');
 const levels=[start];while(levels.at(-1)<goal)levels.push(Math.min(goal,levels.at(-1)+increment));
 return {levels,repeats,total:levels.length*repeats};
}
function repPracticeBeats(track,first,last){
 const list=[];if(!track)return list;
 for(const staff of track.staves)for(const bar of staff.bars){
  if(bar.index<first||bar.index>last)continue;
  for(const voice of bar.voices)for(const beat of voice.beats)if(!beat.isRest&&beat.notes?.length)list.push(beat);
 }
 return list.sort((a,b)=>a.voice.bar.index-b.voice.bar.index||(a.playbackStart||0)-(b.playbackStart||0)||a.voice.bar.staff.index-b.voice.bar.staff.index||a.voice.index-b.voice.index||a.index-b.index);
}
function repInitPractice({api,score,item,live,fret,track,from,to,speed,play,stop}){
 const el=id=>document.getElementById(id),loop=el('repLoop'),info=el('repTrainInfo'),progress=el('repTrainProgress'),begin=el('repTrainBegin'),cancel=el('repTrainCancel');
 const inputs=['repTrainStart','repTrainGoal','repTrainIncrement','repTrainRepeats'].map(el);
 const buttons=['repStepPrev','repStepPlay','repStepNext','repPassSave'].map(el);
 let ready=false,run=null,steps=[],stepIndex=-1,preview=false,savedLoop=false,finished=false;
 function rangeIndices(){const a=Number(from.value),b=Number(to.value);if(!Number.isInteger(a)||!Number.isInteger(b)||a<0||b<a||b>=score.masterBars.length)throw Error('Bitte einen gültigen Taktbereich auswählen.');return [a,b]}
 function rangeTicks(a,b){const cache=api.tickCache;if(!cache)throw Error('Der Player ist noch nicht bereit.');const first=cache.getMasterBar(score.masterBars[a]),last=cache.getMasterBar(score.masterBars[b]);if(!first||!last||last.end<=first.start)throw Error('Dieser Taktbereich ist in der Wiedergabereihenfolge nicht zusammenhängend.');return {startTick:first.start,endTick:last.end}}
 function setSpeed(v){speed.value=String(v);api.playbackSpeed=v/100;el('repSpeedLabel').textContent=v+' % · '+Math.round(score.tempo*v/100)+' BPM'}
 function setRange(a,b){const ticks=rangeTicks(a,b);api.stop();fret.clear();preview=false;api.playbackRange=ticks;api.tickPosition=ticks.startTick;return ticks}
 function resetSteps(){let a,b;try{[a,b]=rangeIndices()}catch{a=0;b=-1}steps=repPracticeBeats(score.tracks[track.value==='all'?0:Number(track.value)],a,b);stepIndex=-1;el('repStepInfo').textContent=steps.length?steps.length+' Notengruppen · Takte '+(a+1)+'–'+(b+1):'Keine Notengruppen im gewählten Bereich.';updateStepButtons()}
 function updateStepButtons(){el('repStepPrev').disabled=!ready||stepIndex<=0;el('repStepPlay').disabled=!ready||!steps.length;el('repStepNext').disabled=!ready||!steps.length||stepIndex>=steps.length-1}
 function endTraining(message,stopPlayback=true){if(!run)return;run=null;finished=true;api.isLooping=savedLoop;loop.checked=savedLoop;begin.disabled=!ready;cancel.disabled=true;inputs.forEach(x=>x.disabled=false);speed.disabled=false;loop.disabled=false;info.textContent=message;if(stopPlayback){api.stop();fret.clear()}}
 function resetPreview(){preview=false;fret.release()}
 function doStep(delta){if(!ready||!steps.length)return;endTraining('Tempotraining beendet.');if(!preview){try{const [a,b]=rangeIndices();setRange(a,b)}catch(e){repMessage(e.message,true);return}}const old=stepIndex;stepIndex=Math.max(0,Math.min(steps.length-1,old<0?0:old+delta));const beat=steps[stepIndex];preview=true;fret.preview(beat);try{const tick=api.tickCache?.getBeatStart(beat);if(Number.isFinite(tick))api.tickPosition=tick;api.playBeat(beat);api.scrollToCursor()}catch(e){repMessage('Notengruppe: '+e.message,true)}el('repStepInfo').textContent='Griff '+(stepIndex+1)+' / '+steps.length+' · Takt '+(beat.voice.bar.index+1)+' · '+(beat.notes.length===1?'1 Note':beat.notes.length+' Noten')+(track.value==='all'?' · erste Spur':'');updateStepButtons()}
 el('repStepPrev').onclick=()=>doStep(-1);el('repStepPlay').onclick=()=>doStep(0);el('repStepNext').onclick=()=>doStep(1);
 el('repCountIn').checked=false;api.countInVolume=0;el('repCountIn').onchange=e=>api.countInVolume=e.target.checked ? .8 : 0;
 function setReady(){ready=true;begin.disabled=!!run;el('repPassSave').disabled=false;updateStepButtons()}
 function trainingStatus(){if(!run)return;const {plan,done}=run,level=Math.min(plan.levels.length-1,Math.floor(done/plan.repeats));info.textContent=plan.levels[level]+' % · Durchgang '+(done%plan.repeats+1)+' / '+plan.repeats+' · '+done+' / '+plan.total+' abgeschlossen';progress.hidden=false;progress.max=plan.total;progress.value=done}
 begin.onclick=()=>{try{
  const plan=repTrainingPlan(...inputs.map(x=>Number(x.value))),[a,b]=rangeIndices();rangeTicks(a,b);endTraining('Training neu gestartet.');resetPreview();setRange(a,b);savedLoop=loop.checked;loop.checked=true;loop.disabled=true;api.isLooping=true;setSpeed(plan.levels[0]);run={plan,done:0};finished=false;begin.disabled=true;cancel.disabled=false;speed.disabled=true;inputs.forEach(x=>x.disabled=true);trainingStatus();if(api.play()===false)endTraining('Wiedergabe konnte nicht gestartet werden.');
 }catch(e){repMessage(e.message,true)}};
 cancel.onclick=()=>endTraining('Training beendet.');
 api.playerFinished.on(()=>{if(!live()||!run||finished||preview)return;const {plan}=run;run.done++;progress.value=run.done;if(run.done>=plan.total){progress.value=plan.total;endTraining('Geschafft! '+plan.total+' Durchgänge bis '+plan.levels.at(-1)+' %.');return}if(run.done%plan.repeats===0)setSpeed(plan.levels[Math.floor(run.done/plan.repeats)]);trainingStatus()});
 function renderPassages(){
  const target=el('repPassages'),passages=item.passages||[];
  target.innerHTML=passages.length?passages.map((p,i)=>'<div class="rep-passage"><button data-rep-passage="'+i+'" '+(!ready?'disabled':'')+'><strong>'+repEsc(p.name)+'</strong><small>Takte '+(p.a+1)+'–'+(p.b+1)+' · '+p.speed+' %</small></button><button data-rep-passage-delete="'+i+'" aria-label="Passage löschen">×</button></div>').join(''):'<p class="small">Noch keine Passagen gespeichert.</p>';
  target.querySelectorAll('[data-rep-passage]').forEach(x=>x.onclick=()=>{const p=passages[Number(x.dataset.repPassage)];try{endTraining('Tempotraining beendet.');resetPreview();from.value=String(p.a);to.value=String(p.b);setRange(p.a,p.b);if([...track.options].some(o=>o.value===p.track)){track.value=p.track;track.onchange()}setSpeed(p.speed);loop.checked=p.loop;api.isLooping=p.loop;resetSteps();repMessage('Passage geladen: '+p.name)}catch(e){repMessage(e.message,true)}});
  target.querySelectorAll('[data-rep-passage-delete]').forEach(x=>x.onclick=async()=>{if(!confirm('Diese Übungspassage löschen?'))return;item.passages.splice(Number(x.dataset.repPassageDelete),1);renderPassages();await save()});
 }
 async function save(){try{if(item.courseLessonId)localStorage.setItem('gs-coursePassages:'+item.courseLessonId,JSON.stringify(item.passages||[]));else await repWrite(item)}catch{if(live())repMessage('Passage nur in dieser Sitzung gespeichert: lokaler Speicher nicht verfügbar.',true)}}
 el('repPassSave').onclick=async()=>{try{const [a,b]=rangeIndices();rangeTicks(a,b);const name=el('repPassName').value.trim()||'Takte '+(a+1)+'–'+(b+1);item.passages??=[];item.passages.push({name,a,b,speed:Number(speed.value),track:track.value,loop:loop.checked});el('repPassName').value='';renderPassages();await save()}catch(e){repMessage(e.message,true)}};
 from.onchange=to.onchange=()=>{endTraining('Taktbereich geändert.');if(preview)api.stop();resetPreview();resetSteps()};
 resetSteps();renderPassages();
 return {ready(){setReady();renderPassages()},range(){endTraining('Tempotraining beendet.');resetPreview();const [a,b]=rangeIndices();setRange(a,b);resetSteps();repMessage('Übungsbereich: Takte '+(a+1)+'–'+(b+1)+'.')},all(){endTraining('Tempotraining beendet.');resetPreview();api.stop();fret.clear();api.playbackRange=null;api.tickPosition=0;from.value='0';to.value=String(score.masterBars.length-1);resetSteps();repMessage('Ganzes Stück ausgewählt.')},play(){if(preview){api.stop();resetPreview();fret.clear();api.play()}else api.playPause()},stop(){endTraining('Tempotraining beendet.',false);resetPreview();api.stop();fret.clear()},speed(){endTraining('Tempo manuell eingestellt.');setSpeed(Number(speed.value))},track(){endTraining('Spur geändert.');if(preview)api.stop();resetPreview();resetSteps()},loop(){api.isLooping=loop.checked}};
}
// Original and Noten + TAB use uncluttered score notation. Hide both left- and right-hand fingerings.
function repViewConfig(engine,value){
 const original=String(value)==='0',clean=original||String(value)==='1',elements=engine.NotationElement;
 return {profile:original?engine.StaveProfile.Score:Number(value),fingeringMode:clean?engine.FingeringMode.SingleNoteEffectBand:engine.FingeringMode.ScoreDefault,elements:{[elements.EffectFingering]:!clean,[elements.ChordDiagrams]:!original}};
}
function repOriginalStaffs(score){
 const staffs=score.tracks.flatMap(track=>track.staves).filter(staff=>staff.showTablature&&!staff.showStandardNotation);
 return value=>{for(const staff of staffs)staff.showStandardNotation=String(value)==='0';};
}
function repApplyViewSettings(api,engine,value){
 const view=repViewConfig(engine,value);
 api.settings.display.staveProfile=view.profile;
 api.settings.notation.fingeringMode=view.fingeringMode;
 for(const [element,visible] of Object.entries(view.elements))api.settings.notation.elements.set(Number(element),visible);
 api.updateSettings();
}
function repSetView(api,engine,value){repApplyViewSettings(api,engine,value);api.render();}
async function repOpen(item,isNew=false,options={}){repDestroy();let token=repLoadToken;repLoading=true;document.getElementById('repPlayer').hidden=true;repMessage(options.course?'Kursnotation wird vorbereitet …':'Partitur wird lokal eingelesen …');let api;const currentPage=options.active||(()=>page==='repertoire');const valid=()=>token===repLoadToken&&currentPage();
 try{const engine=await repEngine();if(!valid())return;const prepared=options.build?{notice:options.notice||''}:await repPrepare(item);if(!valid())return;const score=options.build?options.build(engine):engine.importer.ScoreLoader.loadScoreFromBytes(prepared.data,new engine.Settings());if(!score?.tracks?.length||!score.masterBars?.length)throw Error('Leere Partitur.');
 const sheet=document.getElementById('repSheet');sheet.innerHTML='';document.getElementById('repPlayer').hidden=false;
 item.title=score.title||item.title;item.artist=score.artist||score.music||item.artist;item.bars=score.masterBars.length;repCurrent=item;
 if(isNew&&!options.course){repLibrary.unshift(item);try{await repWrite(item)}catch{repMessage('Das Stück wurde nur für diese Sitzung geladen. Lokaler Speicher nicht verfügbar.',true)}}if(!valid())return;
 if(!options.course){repList();if(typeof gsSongDetails==='function')gsSongDetails(item)}const libraryActions=document.getElementById('repLibraryActions');if(libraryActions)libraryActions.hidden=!!options.course;document.getElementById('repTitle').textContent=item.title;document.getElementById('repMeta').textContent=[item.artist,item.bars+' Takte',score.tracks.length+' Spuren',score.tempo+' BPM'].filter(Boolean).join(' · ');
 document.getElementById('repNotice').textContent=prepared.notice||'Taktbereich und Spuren können individuell zum Üben eingestellt werden.';
 const url=p=>new URL(repVendor+p,document.baseURI).href;
 const localFont=!options.defaultSound&&typeof gsLocalFontGet==='function'?await gsLocalFontGet():null;if(!valid())return;
 if(localFont?.blob)repLocalSoundUrl=URL.createObjectURL(localFont.blob);
 const localStatus=document.getElementById('gsLocalSoundStatus'),localFile=document.getElementById('gsLocalSoundFile'),localReset=document.getElementById('gsLocalSoundReset');
 if(localStatus)localStatus.textContent=localFont?'Eigener Klang: '+localFont.name:options.defaultSound?'Standardklang (eigener SoundFont nicht ladbar)':'Standard-SoundFont';
 if(localFile)localFile.onchange=async e=>{const f=e.target.files?.[0];e.target.value='';if(!f)return;try{const result=await gsLocalFontChoose(f);if(valid()){if(!result.persistent&&localStatus)localStatus.textContent='Klang nur für diese Sitzung gespeichert.';repOpen(item,false,{...options,defaultSound:false});}}catch(err){if(valid()&&localStatus)localStatus.textContent=err.message;}};
 if(localReset)localReset.onclick=async()=>{await gsLocalFontSet(null);if(valid())repOpen(item,false,{...options,defaultSound:false});};
 const initialView=options.course?'1':'0',view=repViewConfig(engine,initialView),showOriginalStaffs=repOriginalStaffs(score);showOriginalStaffs(initialView);
 api=new engine.AlphaTabApi(sheet,{core:{scriptFile:url('alphaTab.min.js'),fontDirectory:url('font/'),useWorkers:true},display:{staveProfile:view.profile,scale:.95},notation:{fingeringMode:view.fingeringMode,elements:view.elements},player:{enablePlayer:true,soundFont:repLocalSoundUrl||url('soundfont/sonivox.sf2'),scrollElement:document.getElementById('repViewport')}});
 repApi=api;const live=()=>repApi===api&&valid();
 const play=document.getElementById('repPlay'),stop=document.getElementById('repStop'),speed=document.getElementById('repSpeed'),track=document.getElementById('repTrack'),from=document.getElementById('repFrom'),to=document.getElementById('repTo');
 play.disabled=true;stop.disabled=true;play.textContent='▶ Spielen';document.getElementById('repView').value=initialView;document.getElementById('repMetro').checked=!!options.course;document.getElementById('repLoop').checked=!!options.course;speed.value=options.course?100:Math.max(25,Math.min(150,Number(item.speed)||100));document.getElementById('repSpeedLabel').textContent=speed.value+' % · '+Math.round(score.tempo*Number(speed.value)/100)+' BPM';
 track.innerHTML='<option value="all">Alle Spuren</option>'+score.tracks.map((t,i)=>'<option value="'+i+'">'+repEsc(t.name||'Spur '+(i+1))+'</option>').join('');track.value='0';
 track.closest('label').hidden=!!options.course;document.getElementById('repMix').hidden=!!options.course;
 const bars=score.masterBars.map((_,i)=>'<option value="'+i+'">'+(i+1)+'</option>').join('');from.innerHTML=to.innerHTML=bars;from.value='0';to.value=String(score.masterBars.length-1);
 document.getElementById('repMix').innerHTML=score.tracks.map((t,i)=>'<div class="rep-channel"><span>'+repEsc(t.name||'Spur '+(i+1))+'</span><label><input type="checkbox" data-rep-mute="'+i+'"> Stumm</label><label><input type="checkbox" data-rep-solo="'+i+'"> Solo</label></div>').join('');
 const format=ms=>{let s=Math.floor(Math.max(0,ms)/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
 api.error.on(e=>{if(live()){if(localFont&&repLoading&&!options.defaultSound){repOpen(item,false,{...options,defaultSound:true});return;}repMessage('Player: '+(e.message||e),true);if(options.course&&repLoading){repDestroy();options.onError?.()}}});
 let practice;api.playerReady.on(()=>{if(!live())return;play.disabled=false;stop.disabled=false;repLoading=false;repMessage(options.course?'Lektion ist bereit.':'Stück ist bereit.');api.playbackSpeed=Number(speed.value)/100;api.metronomeVolume=document.getElementById('repMetro').checked ? .65 : 0;api.isLooping=document.getElementById('repLoop').checked;practice?.ready()});
 api.playerPositionChanged.on(e=>{if(live())document.getElementById('repTime').textContent=format(e.currentTime)+' / '+format(e.endTime)});
 api.playerStateChanged.on(e=>{if(live())play.textContent=e.state===1?'Ⅱ Pause':'▶ Spielen'});
 const fret=repInitFret(score,api,live,track);fret.selectTrack();
 const flowButton=document.getElementById('repFlow');let smartStudio=null;
 if(flowButton){const instruments=repFretInstruments(score);flowButton.disabled=!instruments.some(i=>i.tuning.length===6);const launchFlow=()=>{const instrument=fret.instrument?.()||instruments[Number(document.getElementById('repFretStaff').value)]||instruments[0];if(!instrument)return;const a=Number(from.value),b=Number(to.value);if(!Number.isInteger(a)||!Number.isInteger(b)||a<0||b<a||b>=score.masterBars.length){repMessage('Bitte einen gültigen Taktbereich auswählen.',true);return;}flowOpenScore(score,instrument,a,b,item.title,smartStudio?.get(instrument));};flowButton.onclick=launchFlow;
 if(!options.course&&typeof repInitSmart==='function'){smartStudio=repInitSmart(score,api,live,fret,from,to,launchFlow);fret.onSmartStaff?.(()=>smartStudio?.changeStaff());fret.onSmartPreview?.(beats=>smartStudio?.showBeats(beats));}}
practice=repInitPractice({api,score,item,live,fret,track,from,to,speed,play,stop});
 play.onclick=()=>practice.play();stop.onclick=()=>practice.stop();
 speed.oninput=()=>{practice.speed();if(!options.course){item.speed=Number(speed.value);}};speed.onchange=()=>{if(!options.course&&repDb)repWrite(item).catch(()=>{})};
 track.onchange=()=>{practice.track();fret.selectTrack();api.renderTracks(track.value==='all'?score.tracks:[score.tracks[Number(track.value)]])};
 document.getElementById('repView').onchange=e=>{showOriginalStaffs(e.target.value);repSetView(api,engine,e.target.value)};
 document.getElementById('repMetro').onchange=e=>api.metronomeVolume=e.target.checked ? .65 : 0;
 document.getElementById('repLoop').onchange=()=>practice.loop();
 document.getElementById('repRange').onclick=()=>{try{practice.range()}catch(e){repMessage(e.message,true)}};
 document.getElementById('repAll').onclick=()=>practice.all();
 document.querySelectorAll('[data-rep-mute]').forEach(x=>x.onchange=()=>api.changeTrackMute([score.tracks[Number(x.dataset.repMute)]],x.checked));
 document.querySelectorAll('[data-rep-solo]').forEach(x=>x.onchange=()=>api.changeTrackSolo([score.tracks[Number(x.dataset.repSolo)]],x.checked));
 repMessage('Noten werden gerendert, Klangbibliothek wird geladen …');repApplyViewSettings(api,engine,initialView);if(api.load(score,[0])===false)throw Error('Partitur konnte nicht geladen werden.');if(!options.course){const browser=document.getElementById('repBrowser');if(browser)browser.open=false;document.getElementById('repPlayer')?.scrollIntoView?.({block:'start',behavior:'smooth'})}if(live()&&api.isReadyForPlayback){practice.ready();play.disabled=false;stop.disabled=false;repLoading=false;api.metronomeVolume=options.course ? .65 : 0;api.isLooping=!!options.course;repMessage(options.course?'Lektion ist bereit.':'Stück ist bereit.');}
 }catch(e){if(valid()){if(api){try{api.destroy()}catch{}repApi=null}if(repLocalSoundUrl){URL.revokeObjectURL(repLocalSoundUrl);repLocalSoundUrl=null;}repLoading=false;repMessage((options.course?'Noten-Engine':'Import')+' fehlgeschlagen: '+(e.message||e),true);options.onError?.()}}
}
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;if(['repFretSection','repViewport'].includes(b.dataset.repScroll))document.getElementById(b.dataset.repScroll)?.scrollIntoView?.({block:'start',behavior:'smooth'});if(b.hasAttribute?.('data-rep-browse')){const browser=document.getElementById('repBrowser');if(browser){browser.open=true;browser.scrollIntoView?.({block:'start',behavior:'smooth'});browser.querySelector('summary')?.focus({preventScroll:true})}}if(b.hasAttribute?.('data-rep-info'))document.getElementById('gsSongDetails')?.scrollIntoView?.({block:'start',behavior:'smooth'});if(b.dataset.repOpen){const x=repLibrary.find(x=>x.id===b.dataset.repOpen);if(x)await repOpen(x)}if(b.dataset.repRemove){const x=repLibrary.find(x=>x.id===b.dataset.repRemove);if(!x||!confirm('Dieses Stück aus dem lokalen Repertoire entfernen?'))return;try{if(repDb)await repWrite(x,true);if(repCurrent?.id===x.id){repDestroy();document.getElementById('repPlayer').hidden=true;const details=document.getElementById('gsSongDetails');if(details)details.hidden=true}repLibrary=repLibrary.filter(y=>y.id!==x.id);repList()}catch(err){repMessage('Entfernen fehlgeschlagen: '+err.message,true)}}if(b.dataset.repSave){const x=repLibrary.find(x=>x.id===b.dataset.repSave);if(!x)return;const u=URL.createObjectURL(new Blob([x.bytes]));const a=document.createElement('a');a.href=u;a.download=x.name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}});
