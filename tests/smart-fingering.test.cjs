const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'),engine=require(path.join(root,'vendor/alphaTab.min.js'));
const ctx=vm.createContext({console,setTimeout,engine,document:{addEventListener(){}},window:{addEventListener(){}}});
for(const f of ['repertoire.js','smart-fingering.js','guitar-flow.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx);
(async()=>{
 const examples=['0.1 5.2 9.3 0.1 | 0.1 5.2 9.3 0.1','(0.1 1.2 0.3 2.4 3.5) 1.2 0.3 2.4 | 3.5 0.3 1.2 0.1','3.2{h} 5.2 5.3 3.2 | 3.2{sl} 5.2 5.3 3.2','3.2 -.2 5.2 3.2 | 3.1{gr bb} 5.1 7.1 8.1'];
 for(const tex of examples){ctx.tex=tex;const r=await vm.runInContext(`(async()=>{
 const score=engine.importer.ScoreLoader.loadAlphaTex(tex,new engine.Settings()),ins=repFretInstruments(score)[0],before=flowScoreChart(score,ins,0,1,'original'),raw=sfExtract(score,ins);
 const snap=raw.raw.map(n=>[n.note.string,n.note.fret,n.note.leftHandFinger]);
 for(const mode of Object.keys(sfModes)){
 const r=await sfOptimize(score,ins,{mode}),after=flowScoreChart(score,ins,0,1,'alt',r);
 const sounds=x=>JSON.stringify(x.events.map(e=>[e.beat,e.duration,e.notes.map(n=>[n.midi,n.technique])]));
 if(sounds(before)!==sounds(after))throw Error('timing/notes changed');
 for(const n of raw.raw){const p=r.map.get(n.note);if(!p)throw Error('note omitted');if(p.midi!==n.midi||p.midi!==null&&p.midi!==ins.tuning[p.string-1]+ins.capo+p.fret)throw Error('pitch changed');if(n.lock&&(p.fret!==n.original.fret||p.string!==n.original.string))throw Error('technique moved');if(p.finger<0||p.finger>4)throw Error('finger');}
 if(JSON.stringify(snap)!==JSON.stringify(raw.raw.map(n=>[n.note.string,n.note.fret,n.note.leftHandFinger])))throw Error('score mutated');
 for(const f of r.frames){const occupied=new Map();for(const p of [...f.held,...f.contacts]){if(occupied.has(p.string)&&occupied.get(p.string)!==p.fret)throw Error('string collision');occupied.set(p.string,p.fret);}
 const positions=repFretPositions(ins,[raw.raw[0].beat],r);if(!positions.positions.some(p=>p.smart))throw Error('fretboard');
 }
 if(!sfBarMarkup(r,1,ins.tuning,true).includes('Optimierte Tabulatur'))throw Error('TAB');
 }
 return true;})()`,ctx);assert(r)}
 // Original deliberately inefficient path: all four notes are E4.
 ctx.tex=examples[0];const efficient=await vm.runInContext(`(async()=>{const s=engine.importer.ScoreLoader.loadAlphaTex(tex,new engine.Settings()),i=repFretInstruments(s)[0],r=await sfOptimize(s,i,{mode:'efficient'});return JSON.stringify({moves:r.moves,changed:r.changed})})()`,ctx);
 assert.equal(JSON.parse(efficient).moves,0);assert(JSON.parse(efficient).changed>0);
 // Synthetic multi-voice held note, non-TAB pitch, capo and alternative tuning.
 const synthetic=await vm.runInContext(`(async()=>{
 const staff={bars:[]},instrument={staff,tuning:[62,59,55,50,45,38],capo:2,max:20};
 const bar={voices:[],staff,index:0},mk=(start,dur,midi)=>({playbackStart:start,playbackDuration:dur,notes:[{isStringed:false,realValue:midi}]});
 const bass=mk(0,3840,40),treble=[mk(0,960,64),mk(960,960,67),mk(1920,960,69),mk(2880,960,71)];
 bar.voices=[{beats:[bass]},{beats:treble}];for(const v of bar.voices)for(const b of v.beats){b.voice={bar,beats:v.beats}}staff.bars=[bar];
 const score={masterBars:[{timeSignatureNumerator:4,timeSignatureDenominator:4}]};
 const r=await sfOptimize(score,instrument,{mode:'chords',open:false});
 const p=r.map.get(bass.notes[0]);if(p.fret!==0||p.string!==6)throw Error('unavoidable open bass lost');
 if(!r.frames.slice(1).every(f=>f.held.some(n=>n.id===p.id)&&f.contacts.every(n=>n.string!==p.string)))throw Error('held bass was interrupted');
 return r.frames.length;
 })()`,ctx);assert.equal(synthetic,4);
 // No unsafe fallback if higher than available guitar range.
 const rejected=await vm.runInContext(`(async()=>{const staff={bars:[{voices:[{beats:[{playbackDuration:960,notes:[{realValue:120}]}]}]}]},i={staff,tuning:[64,59,55,50,45,40],capo:0,max:24};try{await sfOptimize({masterBars:[{timeSignatureNumerator:4,timeSignatureDenominator:4}]},i);return false}catch(e){return e.message.includes('Original bleibt erhalten')}})()`,ctx);assert(rejected);
 // Exercise the real UI controller with DOM/event doubles, including cancel and staff changes.
 const ui=await vm.runInContext(`(async()=>{
 const nodes=new Map(),event=()=>({handlers:[],on(fn){this.handlers.push(fn)},emit(v){for(const f of this.handlers)f(v)}});
 for(const id of ['repSmart','sfMode','sfOpen','sfFingers','sfFollow','sfStatus','sfCalculate','sfOriginal','sfResult','sfBar','sfPrev','sfNext','sfTab','sfGrip','sfFlow'])nodes.set(id,{value:'',checked:true,hidden:false,disabled:false,querySelectorAll(){return []}});
 nodes.get('sfMode').value='chords';document.getElementById=id=>nodes.get(id);
 const score=engine.importer.ScoreLoader.loadAlphaTex('(0.1 1.2 0.3 2.4 3.5) 1.2 0.3 2.4 | 3.5 0.3 1.2 0.1',new engine.Settings()),i=repFretInstruments(score)[0];
 let chosen=i,applied=null,launches=0;const api={activeBeatsChanged:event(),beatMouseDown:event(),playerFinished:event()};
 const fret={instrument:()=>chosen,setSmart:r=>applied=r};
 const controller=repInitSmart(score,api,()=>true,fret,{value:'0'},{value:'1'},()=>launches++);
 await nodes.get('sfCalculate').onclick();if(!applied||nodes.get('sfResult').hidden||!controller.get(i))throw Error('not applied');
 nodes.get('sfNext').onclick();if(nodes.get('sfBar').value!=='2')throw Error('bar navigation');
 nodes.get('sfFlow').onclick();if(launches!==1)throw Error('flow launch');
 nodes.get('sfFingers').checked=false;nodes.get('sfFingers').onchange();if(controller.get(i).showFingers!==false)throw Error('finger toggle');
 nodes.get('sfOriginal').onclick();if(applied||!nodes.get('sfResult').hidden||controller.get(i))throw Error('original not restored');
 await nodes.get('sfCalculate').onclick();chosen={...i,staff:{}};controller.changeStaff();if(applied||controller.get(i))throw Error('staff change');
 chosen=i;const running=nodes.get('sfCalculate').onclick();nodes.get('sfOriginal').onclick();await running;if(applied||!nodes.get('sfResult').hidden)throw Error('cancellation');
 return true;
 })()`,ctx);assert(ui);
 const html=fs.readFileSync(path.join(root,'index.html'),'utf8'),sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 for(const f of ['smart-fingering.js','smart-fingering.css'])assert(html.includes(f)&&sw.includes(f));
 console.log('PASS real alphaTab scores × four modes, unchanged pitches/timing/articulations, original score untouched, tied/grace notes, held bass with alternate tuning/capo, alternate TAB and Guitar Flow, safe rejection');
})().catch(e=>{console.error(e);process.exitCode=1});
