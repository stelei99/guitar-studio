/* Smart Fingering: bounded beam search, non-destructive, score-derived pitches only. */
'use strict';
const sfModes={efficient:{name:'Wenig Bewegung',span:4,shift:2.4,shape:1.0,open:.25},chords:{name:'Akkordgriffe bevorzugen',span:4,shift:2.1,shape:3.1,open:.5},classical:{name:'Klassische Gitarre',span:4,shift:2.2,shape:2.1,open:.65},electric:{name:'E-Gitarre',span:4,shift:2.5,shape:.9,open:-.5}};
const sfEps=1e-5,sfLimit=6000;
function sfNotePosition(n,instrument){
 const {tuning,capo=0,max=24}=instrument;
 if(n.isStringed&&Number.isInteger(n.fret)&&n.fret>=0&&n.fret<=max&&n.string>=1&&n.string<=tuning.length){const string=tuning.length-n.string+1;return {string,fret:n.fret,midi:n.isDead?null:tuning[string-1]+capo+n.fret};}
 if(n.isDead||n.isPercussion)return null;
 const midi=typeof n.calculateRealValue==='function'?n.calculateRealValue(false,false):n.realValue;
 return Number.isInteger(midi)&&midi>=0&&midi<=127?{midi}:null;
}
function sfSpecial(n,b,includeTies=true){return !!(n.isDead||n.isPercussion||n.hasBend||n.isContinuedBend||n.bendOrigin||n.vibrato||n.slideInType||n.slideOutType||n.slideOrigin||n.slideTarget||n.isHammerPullOrigin||n.isHammerPullDestination||n.hammerPullOrigin||n.hammerPullDestination||n.isHarmonic||n.harmonicType||n.isTrill||n.isLeftHandTapped||(includeTies&&(n.isTieOrigin||n.isTieDestination||n.tieOrigin||n.tieDestination))||n.isLetRing||n.letRingDestination||b.isLetRing||b.graceType||b.whammyBarType||b.tap||b.slap||b.pop||b.isLegatoOrigin);}
function sfExtract(score,instrument){
 const {staff,tuning}=instrument;if(tuning.length!==6)throw Error('Smart Fingering unterstützt derzeit sechssaitige Gitarren.');
 const raw=[],beatInfo=new Map(),origins=new Map();let offset=0,id=0;
 for(let bar=0;bar<staff.bars.length;bar++){
  const sb=staff.bars[bar],master=score.masterBars[bar];let end=0;
  if(!master)throw Error('Taktstruktur konnte nicht gelesen werden.');
  for(const voice of sb.voices||[]){let cursor=0;for(const beat of voice.beats||[]){
   const start=Number.isFinite(beat.playbackStart)?beat.playbackStart/960:cursor,d=Number(beat.playbackDuration)/960;
   if(!Number.isFinite(d)||d<0)throw Error('Notendauer konnte nicht gelesen werden.');
   const time=offset+start,finish=time+Math.max(d,0.03125);cursor=start+d;end=Math.max(end,cursor);
   if(beat.isRest||beat.isEmpty)continue;
   const record={beat,time,bar:bar+1,notes:[]};beatInfo.set(beat,record);
   for(const note of beat.notes||[]){
    if(note.isPercussion)throw Error('Die gewählte Spur enthält perkussive Notation. Original verwenden.');
    const pos=sfNotePosition(note,instrument);if(!pos)throw Error('Mindestens eine Note ist auf diesem Instrument nicht eindeutig spielbar.');
    const lock=sfSpecial(note,beat,!!pos.string);if(lock&&!pos.string)throw Error('Eine Spieltechnik besitzt keine notierte Saitenposition. Original verwenden.');
    const item={id:id++,note,beat,bar:bar+1,time,end:finish,midi:pos.midi,original:pos,lock,tie:!!note.isTieDestination};
    record.notes.push(item);raw.push(item);origins.set(note,item);
   }
  }}
  const length=Number(master.timeSignatureNumerator)*4/Number(master.timeSignatureDenominator);
  offset+=Math.max(end,Number.isFinite(length)&&length>0?length:0);
 }
 // Preserve ties as one held tone. Keep the written continuation for display.
 for(const n of raw)if(n.tie){let o=n.note.tieOrigin,guard=0;while(o?.isTieDestination&&o.tieOrigin&&guard++<128)o=o.tieOrigin;const root=origins.get(o);if(!root||root.midi!==n.midi||root.original.string!==n.original.string)throw Error('Eine Bindung lässt sich nicht sicher zuordnen. Original verwenden.');root.end=Math.max(root.end,n.end);n.root=root;}
 // Explicit let-ring chains extend occupancy to their written destination.
 for(const n of raw){const destination=origins.get(n.note.letRingDestination);if(destination&&destination.time>n.time)n.end=Math.max(n.end,destination.time);}
 const attacks=raw.filter(n=>!n.tie).sort((a,b)=>a.time-b.time||a.id-b.id);
 if(!attacks.length)throw Error('Keine spielbaren Noten in dieser Spur.');
 if(attacks.length>sfLimit)throw Error('Spur zu groß für die lokale Optimierung (max. '+sfLimit+' Noten).');
 // A dead note or special articulation locks its original position, including tied roots.
 const groups=[];for(const n of attacks){let g=groups.at(-1);if(!g||Math.abs(n.time-g.time)>sfEps){g={time:n.time,bar:n.bar,notes:[]};groups.push(g);}g.notes.push(n);}
 return {raw,groups,beatInfo,duration:offset};
}
function sfCandidates(n,instrument,allowOpen){
 const {tuning,capo=0,max=24}=instrument;
 if(n.lock){const f=n.note.leftHandFinger;return [{...n.original,id:n.id,end:n.end,originalString:n.original.string,lock:true,...(f>=1&&f<=4?{heldFinger:f}:{})}];}
 const a=tuning.flatMap((m,i)=>{const f=n.midi-m-capo;return f>=0&&f<=max&&(allowOpen||f!==0)?[{string:i+1,fret:f,midi:n.midi,id:n.id,end:n.end,originalString:n.original.string}]:[];});
 // An unavoidable open string is allowed rather than dropping the pitch.
 if(!a.length&&!allowOpen)return sfCandidates(n,instrument,true);
 return a;
}
function sfShape(positions,mode,limit=8){
 const unique=new Map();for(const p of positions){const old=unique.get(p.string);if(old&&old.fret!==p.fret)return [];unique.set(p.string,p);}
 const ps=[...unique.values()],fretted=ps.filter(p=>p.fret>0).sort((a,b)=>a.fret-b.fret||a.string-b.string);
 if(!fretted.length)return [{anchor:null,span:0,fingers:new Map(ps.map(p=>[p.string,0])),barre:false}];
 const min=fretted[0].fret,max=fretted.at(-1).fret,span=max-min;
 // A stretch of five frets can be reasonable high up the neck, but not near the nut.
 if(span>mode.span+(min>=9?1:0))return [];
 const clusters=[];
 for(const p of fretted){
  const c=clusters.at(-1);
  // Same fret may share a barre only where no lower fretted or open string lies between them.
  if(c&&c[0].fret===p.fret&&!ps.some(q=>q.string>c[0].string&&q.string<p.string&&q.fret<p.fret))c.push(p);else clusters.push([p]);
 }
 if(clusters.length>4)return [];
 const variants=[];
 function walk(i,last,map,barre){if(variants.length>=limit)return;if(i===clusters.length){const anchor=Math.max(1,Math.min(...fretted.map(p=>p.fret-(map.get(p.string)-1))));variants.push({anchor,span,fingers:new Map(map),barre});return;}const cluster=clusters[i];for(let finger=last+1;finger<=4-(clusters.length-i-1);finger++){
  // Preserve a held finger if its assignment is known.
  if(cluster.some(p=>p.heldFinger&&p.heldFinger!==finger))continue;
  const next=new Map(map);for(const p of cluster)next.set(p.string,finger);
  walk(i+1,finger,next,barre||cluster.length>1);
 }}
 walk(0,0,new Map(ps.filter(p=>!p.fret).map(p=>[p.string,0])),false);
 return variants;
}
function sfEnumerate(group,instrument,allowOpen,mode){
 const lists=group.notes.map(n=>sfCandidates(n,instrument,allowOpen));if(lists.some(a=>!a.length))return [];
 // Enumerate constrained chords rather than combinations of all note events.
 const order=lists.map((a,i)=>i).sort((a,b)=>lists[a].length-lists[b].length),out=[];
 function visit(i,ps){if(out.length>=1400)return;if(i===order.length){if(sfShape(ps,mode,1).length)out.push(ps);return;}
  for(const p of lists[order[i]]){const old=ps.find(x=>x.string===p.string);if(old&&(old.fret!==p.fret||old.midi!==p.midi||!old.originalString||old.originalString!==p.originalString))continue;visit(i+1,[...ps,p]);}}
 visit(0,[]);return out;
}
function sfCanJoin(positions,candidate,mode){return sfShape([...positions,...candidate],mode,1).length>0;}
function sfExpand(states,group,combos,mode){
 const next=[];for(const prev of states){const held=prev.held.filter(p=>p.end>group.time+sfEps),recent=prev.recent.filter(p=>p.time>=group.time-(mode.shape>=2?2.75:1.75));
  for(const ps of combos){if(ps.some(p=>held.some(h=>h.string===p.string&&h.id!==p.id)))continue;
   for(const shape of sfShape([...held,...ps],mode,5)){
    const anchor=shape.anchor??prev.anchor,move=prev.anchor==null||anchor==null?0:Math.abs(anchor-prev.anchor),span=shape.span;
    const contacts=ps.map(p=>{const finger=shape.fingers.get(p.string)||0;return {...p,finger,displayFinger:p.lock?(p.heldFinger||0):finger,time:group.time};});
    const shared=contacts.filter(p=>recent.some(q=>q.string===p.string&&q.fret===p.fret)).length;
    const compatible=recent.length&&sfCanJoin(recent,contacts,mode);
    const fingerCost=contacts.reduce((sum,p)=>sum+(p.fret===0?-mode.open:Math.abs(p.fret-(anchor??p.fret)-(p.finger-1))*.12)+(p.fret>12?.06*(p.fret-12):0),0);
    const originalCost=contacts.reduce((sum,p)=>{const n=group.notes.find(x=>x.id===p.id);return sum+(n.original.string&&n.original.string!==p.string ? .15 : 0)},0);
    const cost=prev.cost+move*mode.shift+span*.35+fingerCost+originalCost-(compatible?mode.shape*.75:0)-shared*.6;
    const active=[...held,...contacts.map(p=>({...p,heldFinger:p.finger}))];
    const currentRecent=[...recent.filter(q=>!contacts.some(p=>p.string===q.string)),...contacts].slice(-6);
    next.push({cost,anchor,held:active,recent:currentRecent,contacts,barre:shape.barre,previous:prev});
   }
  }
 }
 next.sort((a,b)=>a.cost-b.cost);
 const seen=new Set(),best=[];
 for(const n of next){const key=[n.anchor,n.held.map(p=>p.string+':'+p.fret+':'+p.end+':'+p.heldFinger).sort().join(','),n.recent.map(p=>p.string+':'+p.fret).sort().join(',')].join('|');if(seen.has(key))continue;seen.add(key);best.push(n);if(best.length>=28)break;}
 return best;
}
function sfFinish(data,state,mode){
 const chain=[];while(state?.previous){chain.push(state);state=state.previous;}chain.reverse();
 const map=new Map(),frames=[],byBeat=new Map(),atTime=new Map();let moves=0,distance=0,last=null,changed=0,locked=0;
 for(let i=0;i<chain.length;i++){
  const st=chain[i],group=data.groups[i];if(last!==null&&st.anchor!==null&&last!==st.anchor){moves++;distance+=Math.abs(st.anchor-last);}if(st.anchor!==null)last=st.anchor;
  const frame={time:group.time,bar:group.bar,contacts:st.contacts,held:st.held.filter(p=>!st.contacts.some(c=>c.id===p.id)),anchor:st.anchor,barre:st.barre,prepare:[]};frames.push(frame);atTime.set(Math.round(group.time/sfEps),frame);
  for(const p of st.contacts){const n=group.notes.find(x=>x.id===p.id);map.set(n.note,p);if(n.lock)locked++;if(n.original.string&&(n.original.string!==p.string||n.original.fret!==p.fret))changed++;byBeat.set(n.beat,frame);}
 }
 for(const n of data.raw)if(n.root){const p=map.get(n.root.note);map.set(n.note,p);const rootFrame=byBeat.get(n.root.beat),key=Math.round(n.time/sfEps);let f=atTime.get(key);if(!f){f={...rootFrame,time:n.time,bar:n.bar,contacts:[],held:[],prepare:[]};atTime.set(key,f);}if(!f.held.some(q=>q.id===p.id))f.held.push(p);byBeat.set(n.beat,f);}
 // Predict upcoming compatible grip contacts without attacking notes early.
 for(let i=0;i<frames.length;i++){const f=frames[i];let shape=[...f.held,...f.contacts];for(let j=i+1;j<frames.length&&frames[j].time-f.time<=(mode.shape>=2?2.75:1.75);j++){
  const upcoming=frames[j].contacts;if(upcoming.some(p=>shape.some(x=>x.string===p.string&&x.fret!==p.fret)))break;
  const join=sfShape([...shape,...upcoming],mode,8).find(s=>shape.every(p=>!p.finger||s.fingers.get(p.string)===p.finger)&&upcoming.every(p=>!p.finger||s.fingers.get(p.string)===p.finger));
  if(!join)break;
  for(const p of upcoming)if(p.fret>0&&!shape.some(q=>q.string===p.string)){f.prepare.push(p);shape.push(p);}
 }}
 const tieFrames=[...new Set(byBeat.values())].filter(f=>!f.contacts.length);return {map,frames:[...frames,...tieFrames].sort((a,b)=>a.time-b.time),byBeat,moves,distance,changed,locked,total:data.raw.length};
}
async function sfOptimize(score,instrument,options={},alive=()=>true){
 const mode=sfModes[options.mode]||sfModes.efficient,data=sfExtract(score,instrument);
 let states=[{cost:0,anchor:null,held:[],recent:[],previous:null}];
 for(let i=0;i<data.groups.length;i++){const g=data.groups[i],combos=sfEnumerate(g,instrument,options.open!==false,mode);states=sfExpand(states,g,combos,mode);
  if(!states.length)throw Error('Kein durchgehend sicherer Fingersatz gefunden (Takt '+g.bar+'). Original bleibt erhalten.');
  if(i%20===19){options.onProgress?.(i+1,data.groups.length);await new Promise(r=>setTimeout(r,0));if(!alive())throw Error('Berechnung abgebrochen.');}
 }
 return sfFinish(data,states[0],mode);
}
// Alternate TAB is deliberately separate from the imported score: no mutation, no export.
function sfBarMarkup(result,bar,tuning,showFingers){
 const frames=result.frames.filter(f=>f.bar===bar);let prior='m';const right=new Map();if(typeof proRightHand==='function')for(const f of frames){const h=proRightHand(f.contacts,prior);right.set(f,h.map);prior=h.last;}
 if(!frames.length)return '<p class="small">Keine Noten in diesem Takt.</p>';
 const esc=repEsc;
 return '<div class="sf-tab-scroll"><table class="sf-tab" aria-label="Optimierte Tabulatur Takt '+bar+'"><thead><tr><th>Saite</th>'+frames.map((f,i)=>'<th data-sf-time="'+f.time+'">'+(i+1)+'</th>').join('')+'</tr></thead><tbody>'+tuning.map((m,i)=>'<tr><th>'+esc(repFretName(m))+'</th>'+frames.map(f=>{const p=f.contacts.find(n=>n.string===i+1),h=f.held.find(n=>n.string===i+1),pre=f.prepare.find(n=>n.string===i+1);return '<td data-sf-time="'+f.time+'">'+(p?'<b>'+esc(p.midi===null?'×':p.fret)+'</b>'+(showFingers&&(p.displayFinger??p.finger)?'<small>'+(p.displayFinger??p.finger)+'</small>':'')+(showFingers&&right.get(f)?.get(p.string)?'<small title="Rechte Hand">'+right.get(f).get(p.string)+'</small>':''):h?'<span class="sf-hold" title="Klingen lassen">~</span>':pre?'<span class="sf-pre" title="Griff vorbereiten">('+pre.fret+')</span>':'·')+'</td>';}).join('')+'</tr>').join('')+'</tbody></table></div>';
}
function sfMarkup(){
 return '<details class="sf-panel" id="repSmart" hidden><summary><strong>Smart Fingering</strong><span>Alternative Fingersätze</span></summary><div class="sf-body"><p class="small">Berechnet eine alternative Griffweise für die gewählte Gitarrenspur. Originalnoten, Rhythmus und Datei bleiben unverändert.</p><div class="sf-controls"><label>Optimierung<select id="sfMode"><option value="efficient">Wenig Bewegung</option><option value="chords">Akkordgriffe bevorzugen</option><option value="classical">Klassische Gitarre</option><option value="electric">E-Gitarre</option></select></label><div class="sf-checks"><label><input id="sfOpen" type="checkbox" checked> Leersaiten zulassen</label><label><input id="sfFingers" type="checkbox" checked> Fingersätze anzeigen</label><label><input id="sfFollow" type="checkbox" checked> Aktiven Takt verfolgen</label></div><div class="row"><button id="sfCalculate" class="primary">Optimieren</button><button id="sfCompare">Zwei Griffweisen vergleichen</button><button id="sfOriginal" disabled>Original verwenden</button></div></div><p id="sfStatus" class="small" role="status">Wähle die Optimierung für dein Stück.</p><div id="sfResult" hidden><div class="sf-result-head"><h3>Optimierte TAB</h3><div class="row"><button id="sfPrev" aria-label="Vorheriger Takt">‹</button><label>Takt <select id="sfBar"></select></label><button id="sfNext" aria-label="Nächster Takt">›</button></div></div><div id="sfTab"></div><p class="small sf-legend"><b>3</b> Bund · <span>²</span> Finger · <span>~</span> halten · <span>(3)</span> vorbereiten. Anschlag und Timing wie in der Originalpartitur.</p><p id="sfGrip" class="small"></p><div id="sfComparison"></div><button id="sfFlow">▶ Optimiert in Guitar Flow</button></div></div></details>';
}
function repInitSmart(score,api,live,fret,from,to,launchFlow){
 const el=id=>document.getElementById(id),section=el('repSmart');if(!section)return null;
 let result=null,selected=null,epoch=0,bar=1,highlight=null,busy=false,alternatives=[];
 const status=msg=>{el('sfStatus').textContent=msg;};
 const refresh=()=>{const instrument=fret.instrument?.();section.hidden=!instrument||instrument.tuning.length!==6;return instrument;};
 function render(){
  if(!result||!selected)return;el('sfBar').value=String(bar);el('sfPrev').disabled=bar<=1;el('sfNext').disabled=bar>=selected.staff.bars.length;
  el('sfTab').innerHTML=sfBarMarkup(result,bar,selected.tuning.map(m=>m+selected.capo),el('sfFingers').checked);
  if(highlight!=null)for(const e of el('sfTab').querySelectorAll('[data-sf-time]'))e.classList.toggle('sf-playing',Math.abs(Number(e.dataset.sfTime)-highlight)<sfEps);
 }
 function reset(message='Originale Griffweise aktiv.'){
  epoch++;busy=false;alternatives=[];if(el('sfComparison'))el('sfComparison').innerHTML='';result=null;selected=null;highlight=null;el('sfCalculate').disabled=false;el('sfOriginal').disabled=true;el('sfResult').hidden=true;fret.setSmart?.(null);status(message);
 }
 function invalidate(){reset('Einstellungen geändert – bitte neu optimieren.');refresh();}
 function changeStaff(){const instrument=refresh();if(result&&selected?.staff!==instrument?.staff||busy){reset('Gitarrenspur gewechselt. Bitte neu optimieren.');} }
 async function calculate(compare=false){
  const instrument=refresh();if(!instrument||section.hidden||busy)return;reset();const token=++epoch;busy=true;el('sfCalculate').disabled=true;el('sfOriginal').disabled=false;status('Alternative Positionen und Griffe werden berechnet …');
  // Give the browser a chance to paint feedback before running local search.
  await new Promise(r=>setTimeout(r,0));
  try{
   const optimized=await sfOptimize(score,instrument,{mode:el('sfMode').value,open:el('sfOpen').checked,onProgress:(done,total)=>{if(live()&&token===epoch)status('Berechnung: '+Math.round(done/total*100)+' % …');}},()=>live()&&token===epoch);
   if(!live()||token!==epoch)return;
   result=optimized;selected=instrument;
   if(compare===true){const mode=el('sfMode').value,other=mode==='chords'?'efficient':'chords';alternatives=[{mode,result:optimized}];try{const second=await sfOptimize(score,instrument,{mode:other,open:el('sfOpen').checked},()=>live()&&token===epoch);if(!live()||token!==epoch)return;alternatives.push({mode:other,result:second});}catch(e){if(!live()||token!==epoch)return;status('Zweite Griffweise nicht verfügbar; erste bleibt aktiv.');}el('sfComparison').innerHTML=alternatives.map((a,i)=>'<button data-compare-index="'+i+'">'+sfModes[a.mode].name+' · '+a.result.moves+' Lagenwechsel · '+a.result.distance+' Bund Abstand · '+a.result.frames.reduce((n,f)=>n+f.prepare.length,0)+' Vorbereitungen</button>').join('');el('sfComparison').onclick=e=>{const index=Number(e.target.dataset.compareIndex);if(!Number.isInteger(index)||!alternatives[index])return;result=alternatives[index].result;fret.setSmart?.(result,el('sfFingers').checked);status(sfModes[alternatives[index].mode].name+' aktiv.');render();};}
bar=Math.max(1,Number(from.value)+1);el('sfBar').innerHTML=instrument.staff.bars.map((_,i)=>'<option value="'+(i+1)+'">'+(i+1)+'</option>').join('');
   el('sfResult').hidden=false;el('sfOriginal').disabled=false;fret.setSmart?.(result,el('sfFingers').checked);
   status('Aktiv · '+result.total+' Noten · '+result.changed+' geänderte Positionen · '+result.moves+' Lagenwechsel im Vorschlag'+(result.locked?' · '+result.locked+' Techniknoten geschützt':'')+'.');render();
  }catch(e){if(live()&&token===epoch)reset(e.message||'Optimierung konnte nicht abgeschlossen werden.');}
  finally{if(live()&&token===epoch){busy=false;el('sfCalculate').disabled=false;}}
 }
 function showBeats(beats){
  if(!result||!selected||!live())return;const frame=beats.map(b=>result.byBeat.get(b)).filter(Boolean).sort((a,b)=>b.time-a.time)[0];
  if(!frame)return;
  if(el('sfFollow').checked){const b=beats.find(b=>b.voice?.bar?.staff===selected.staff)?.voice?.bar?.index;const nextBar=Number.isInteger(b)?b+1:frame.bar;if(nextBar!==bar){bar=nextBar;highlight=frame.time;render();}else if(highlight!==frame.time){highlight=frame.time;for(const e of el('sfTab').querySelectorAll('[data-sf-time]'))e.classList.toggle('sf-playing',Math.abs(Number(e.dataset.sfTime)-highlight)<sfEps);}}
  const pos=p=>'S'+p.string+'/'+p.fret+(el('sfFingers').checked&&(p.displayFinger??p.finger)?' (Finger '+(p.displayFinger??p.finger)+')':'');
  el('sfGrip').textContent=(frame.anchor?'Lage etwa '+frame.anchor+' · ':'')+(frame.barre?'Barré möglich · ':'')+(frame.held.length?'Halten: '+frame.held.map(pos).join(', ')+' · ':'')+(frame.prepare.length?'Vorbereiten: '+frame.prepare.map(pos).join(', '):'');
 }
 el('sfCalculate').onclick=()=>calculate(false);if(el('sfCompare'))el('sfCompare').onclick=()=>calculate(true);el('sfOriginal').onclick=()=>reset();
 el('sfMode').onchange=invalidate;el('sfOpen').onchange=invalidate;
 el('sfFingers').onchange=()=>{if(result){fret.setSmart?.(result,el('sfFingers').checked);render();}};
 el('sfBar').onchange=()=>{bar=Number(el('sfBar').value);el('sfFollow').checked=false;render();};
 el('sfPrev').onclick=()=>{bar=Math.max(1,bar-1);el('sfFollow').checked=false;render();};
 el('sfNext').onclick=()=>{bar=Math.min(selected.staff.bars.length,bar+1);el('sfFollow').checked=false;render();};
 el('sfFlow').onclick=()=>launchFlow();
 api.activeBeatsChanged.on(e=>showBeats(e.activeBeats||[]));api.beatMouseDown.on(b=>showBeats([b]));
 api.playerFinished.on(()=>{if(result&&live()){highlight=null;render();}});
 refresh();return {changeStaff,showBeats,get(instrument){return selected?.staff===instrument?.staff&&result?{...result,showFingers:el('sfFingers').checked}:null;}};
}
