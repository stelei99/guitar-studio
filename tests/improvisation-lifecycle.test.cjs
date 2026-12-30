const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const els=new Map(),el=id=>{if(!els.has(id))els.set(id,{textContent:'',disabled:false,innerHTML:'',style:{setProperty(){}},dataset:{}});return els.get(id)};
let callback=null,stopped=0,disconnected=0,started=[],gate=null;
const param=()=>({value:0,setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){},setTargetAtTime(){}});
const audio={currentTime:0,sampleRate:8000,destination:{},createGain(){return {gain:param(),connect(){},disconnect(){disconnected++}}},createOscillator(){return {frequency:param(),connect(){},start(t){started.push(t)},stop(){stopped++}}},createBufferSource(){return {connect(){},start(t){started.push(t)},stop(){stopped++}}},createBiquadFilter(){return {frequency:param(),connect(){}}},createBuffer(c,len){const d=new Float32Array(len);return {getChannelData:()=>d}}};
const ctx={document:{getElementById:el,querySelectorAll:()=>[],addEventListener(){}},window:{addEventListener(){}},page:'improv',audio,stop(){},repDestroy(){},context:()=>gate||Promise.resolve(),setTimeout:f=>{callback=f;return 1},clearTimeout(){callback=null},esc:String,console};
vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(__dirname,'../theory.js'),'utf8'),ctx);vm.runInContext(fs.readFileSync(path.join(__dirname,'../improvisation.js'),'utf8'),ctx);
vm.runInContext("const strings=[64,59,55,50,45,40],stringLabels=['e','H','G','D','A','E'];impPrefs={root:9,form:'standard',groove:'shuffle',scale:'minor',box:'0',instrument:'electric',frets:24,bpm:120,volume:65,loop:false,bass:true,comp:true,drums:true,targets:true,exercise:'roots'}",ctx);
(async()=>{
 await vm.runInContext('impStart()',ctx);assert(vm.runInContext('!!impRun',ctx));assert.equal(started.length,1);assert.equal(el('impStart').disabled,true);
 const start=vm.runInContext('impRun.start',ctx);audio.currentTime=start-.04;callback();assert(started.some(t=>t>=start));audio.currentTime=start+2.01;callback();assert.equal(el('impPosition').textContent,'Runde 1 · Takt 2/12');
 audio.currentTime=start+24.2;callback();assert.equal(vm.runInContext('impRun',ctx),null);assert.equal(el('impStart').disabled,false);assert.equal(el('impStatus').textContent,'Blues-Durchgang abgeschlossen.');
 let resolve;gate=new Promise(r=>resolve=r);const pending=vm.runInContext('impStart()',ctx);vm.runInContext('impStop()',ctx);resolve();await pending;assert.equal(vm.runInContext('impRun',ctx),null);
 gate=null;vm.runInContext('impPrefs.loop=true',ctx);await vm.runInContext('impStart()',ctx);const loopStart=vm.runInContext('impRun.start',ctx);audio.currentTime=loopStart+24.05;callback();assert.equal(el('impPosition').textContent,'Runde 2 · Takt 1/12');vm.runInContext('impStop()',ctx);assert(stopped>0&&disconnected>0);
 console.log('PASS: explicit start, count-in, audio clock position, stop at 12 bars, looping, cancellation and source cleanup');
})().catch(e=>{console.error(e);process.exitCode=1});
