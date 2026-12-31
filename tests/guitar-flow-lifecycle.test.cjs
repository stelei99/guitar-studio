const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const els=new Map(),el=id=>{if(!els.has(id))els.set(id,{textContent:'',innerHTML:'',value:'',disabled:false});return els.get(id)};
let tones=[],clicks=[],soundStops=0,stopped=0,requested=0,modules=0,connected=0,grant,mode='allow',frame,track={stop(){stopped++},addEventListener(){}},stream={getTracks:()=>[track],getAudioTracks:()=>[track]};
const node=()=>({connect(){connected++},disconnect(){}});
class AC{constructor(){this.currentTime=2;this.destination={};this.audioWorklet={addModule:async p=>{assert.equal(p,'./rhythm-worklet.js');modules++}}}resume(){return Promise.resolve()}close(){return Promise.resolve()}createMediaStreamSource(){return node()}createGain(){return {...node(),gain:{value:1,setValueAtTime(){},exponentialRampToValueAtTime(){}}}}createOscillator(){return {...node(),frequency:{value:0},start(t){clicks.push(t)},stop(){soundStops++}}}}
class Worklet{constructor(c,n,opts){assert.equal(n,'guitar-rhythm-onsets');assert.equal(opts.processorOptions.capture,true);this.port={onmessage:null};Object.assign(this,node())}}
const ctx={document:{addEventListener(){},getElementById:el},window:{addEventListener(){},isSecureContext:true,AudioContext:AC},navigator:{mediaDevices:{getUserMedia(){requested++;if(mode==='wait')return new Promise(r=>grant=r);if(mode==='deny')return Promise.reject(Object.assign(Error('no'),{name:'NotAllowedError'}));return Promise.resolve(stream)}}},AudioWorkletNode:Worklet,page:'flow',stop(){},requestAnimationFrame:f=>{frame=f;return 1},cancelAnimationFrame(){},performance:{now:()=>2000},gsSkillAdd(){},pluck(m,when,duration,ctx,volume){tones.push({m,when,duration,ctx,volume});return {stop(){soundStops++}}},console};vm.createContext(ctx);
for(const f of ['rhythm.js','guitar-flow.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..',f),'utf8'),ctx);
vm.runInContext("flowChart=flowLessonChart({id:'g01',bpm:60,name:'Test',bars:[[{s:1,f:0,m:64},{s:2,f:0,m:59}]]})",ctx);
for(const [id,value] of Object.entries({flowBpm:'60',flowFrom:'1',flowTo:'1',flowOffset:'10',flowMode:'mic'}))el(id).value=value;
(async()=>{assert.equal(requested,0);await vm.runInContext('flowStart()',ctx);assert.equal(modules,1);assert.equal(connected,3);assert.equal(vm.runInContext('flowGain.gain.value',ctx),0);
 vm.runInContext("flowNode.port.onmessage({data:{type:'onset',id:1,time:flowRun.start+.01}})",ctx);assert.match(el('flowFeedback').textContent,/Im Timing/);assert.equal(vm.runInContext('flowRun.state.hits[0].status',ctx),'good');
 vm.runInContext('flowCtx.currentTime=flowRun.start-1',ctx);frame();assert.match(el('flowNotes').innerHTML,/flow-note/);vm.runInContext('flowStop()',ctx);assert.equal(stopped,1);assert.equal(vm.runInContext('flowRun',ctx),null);
 mode='wait';const pending=vm.runInContext('flowStart()',ctx);vm.runInContext('flowStop()',ctx);grant(stream);await pending;assert.equal(stopped,2);assert.equal(modules,1);
 mode='deny';await vm.runInContext('flowStart()',ctx);assert.match(el('flowStatus').textContent,/verweigert/);assert.equal(el('flowStart').disabled,false);
 el('flowMode').value='visual';await vm.runInContext('flowStart()',ctx);assert.equal(requested,3);assert(vm.runInContext('flowRun.visual',ctx));vm.runInContext('flowStop()',ctx);
 el('flowMode').value='sound';await vm.runInContext('flowStart()',ctx);assert.equal(requested,3);assert.equal(vm.runInContext('flowRun.audible',ctx),true);
 frame();assert.equal(clicks.length,1);assert.equal(tones.length,0);
 vm.runInContext('flowCtx.currentTime=flowRun.start-.1',ctx);frame();assert.equal(tones.length,1);assert.equal(tones[0].m,64);assert.equal(tones[0].duration,.94);assert.equal(tones[0].when,vm.runInContext('flowRun.start',ctx));frame();assert.equal(tones.length,1);
 vm.runInContext('flowCtx.currentTime=flowRun.start+.91',ctx);frame();assert.equal(tones[1].m,59);assert.equal(tones[1].when,vm.runInContext('flowRun.start+1',ctx));vm.runInContext('flowStop()',ctx);assert(soundStops>0);assert.equal(vm.runInContext('flowSounds.size',ctx),0);
 console.log('PASS: Flow microphone activation, compensated onset, scrolling, resource cleanup, permission race and denial, no-mic mode');
})().catch(e=>{console.error(e);process.exitCode=1});
