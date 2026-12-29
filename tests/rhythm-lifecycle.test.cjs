const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const els=new Map(),el=id=>{if(!els.has(id))els.set(id,{textContent:'',innerHTML:'',dataset:{},disabled:false});return els.get(id)};
let stopped=0,requested=0,modules=0,connected=0,grant,mode='allow',frame,track={stop(){stopped++},addEventListener(){}},stream={getTracks:()=>[track],getAudioTracks:()=>[track]};
const node=()=>({connect(){connected++},disconnect(){}});
class AC{constructor(){this.currentTime=2;this.destination={};this.audioWorklet={addModule:async p=>{assert.equal(p,'./rhythm-worklet.js');modules++}}}resume(){return Promise.resolve()}close(){return Promise.resolve()}createMediaStreamSource(){return node()}createGain(){return {...node(),gain:{value:1}}}}
class Worklet{constructor(c,n,opts){assert.equal(n,'guitar-rhythm-onsets');assert.equal(opts.processorOptions.capture,false);this.port={onmessage:null};Object.assign(this,node())}}
const ctx={document:{addEventListener(){},getElementById:el,querySelectorAll:()=>[]},window:{addEventListener(){},isSecureContext:true,AudioContext:AC},navigator:{mediaDevices:{getUserMedia(){requested++;if(mode==='wait')return new Promise(r=>grant=r);if(mode==='deny')return Promise.reject(Object.assign(Error('no'),{name:'NotAllowedError'}));return Promise.resolve(stream)}}},AudioWorkletNode:Worklet,page:'rhythm',all:[],stop(){},repDestroy(){},requestAnimationFrame:f=>{frame=f;return 1},cancelAnimationFrame(){},console};
vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(__dirname,'../rhythm.js'),'utf8'),ctx);vm.runInContext("rhythmPrefs={mode:'rhythm',pattern:'quarter',bpm:80,bars:2,tolerance:60,offset:10,click:false}",ctx);
(async()=>{assert.equal(requested,0);await vm.runInContext('rhythmStart()',ctx);assert.equal(modules,1);assert.equal(connected,3);assert.equal(vm.runInContext('rhythmGain.gain.value',ctx),0);
 vm.runInContext("rhythmNode.port.onmessage({data:{type:'onset',id:1,time:rhythmRun.start+.01}})",ctx);assert.match(el('rhythmFeedback').textContent,/Im Timing/);assert.equal(vm.runInContext('rhythmRun.state.hits[0].status',ctx),'good');
 vm.runInContext('rhythmStop()',ctx);assert.equal(stopped,1);assert.equal(vm.runInContext('rhythmRun',ctx),null);
 mode='wait';const pending=vm.runInContext('rhythmStart()',ctx);vm.runInContext('rhythmStop()',ctx);grant(stream);await pending;assert.equal(stopped,2);assert.equal(modules,1);
 mode='deny';await vm.runInContext('rhythmStart()',ctx);assert.match(el('rhythmStatus').textContent,/verweigert/);assert.equal(el('rhythmStart').disabled,false);
 ctx.window.isSecureContext=false;await vm.runInContext('rhythmStart()',ctx);assert.match(el('rhythmStatus').textContent,/HTTPS/);assert.equal(requested,3);
 console.log('PASS: rhythm lifecycle, local silent graph, explicit activation, compensated onset, stop, permission race and denial');
})().catch(e=>{console.error(e);process.exitCode=1});
