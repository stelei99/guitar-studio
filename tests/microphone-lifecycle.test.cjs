const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const els=new Map();const el=id=>{if(!els.has(id))els.set(id,{textContent:'',innerHTML:'',style:{},dataset:{},disabled:false});return els.get(id)};
let stopped=0,closed=0,connected=0,requested=0,callback=null;
const track={stop(){stopped++},addEventListener(){}},stream={getTracks:()=>[track],getAudioTracks:()=>[track]};
class AC{constructor(){this.sampleRate=48000}resume(){return Promise.resolve()}close(){closed++;return Promise.resolve()}createMediaStreamSource(){return {connect(){connected++},disconnect(){}}}createAnalyser(){return {fftSize:4096,disconnect(){},getFloatTimeDomainData(){}}}}
let grant,mode='allow';
const navigator={mediaDevices:{getUserMedia(constraints){requested++;assert.equal(constraints.video,false);assert.equal(constraints.audio.echoCancellation,false);if(mode==='wait')return new Promise(r=>grant=r);if(mode==='deny')return Promise.reject(Object.assign(Error('no'),{name:'NotAllowedError'}));return Promise.resolve(stream)}}};
const ctx={document:{addEventListener(){},getElementById:el},window:{addEventListener(){},isSecureContext:true,AudioContext:AC},navigator,page:'mic',stop(){},requestAnimationFrame:f=>{callback=f;return 1},cancelAnimationFrame(){},console,Float32Array,Float64Array,Math};
vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(__dirname,'../microphone.js'),'utf8'),ctx);
(async()=>{
 assert.equal(requested,0);await vm.runInContext('micStart()',ctx);assert.equal(requested,1);assert.equal(connected,1);assert.equal(vm.runInContext('micActive',ctx),true);assert.equal(el('micStart').disabled,true);assert(callback);
 vm.runInContext('micStop()',ctx);assert.equal(stopped,1);assert.equal(vm.runInContext('micActive',ctx),false);assert.equal(el('micStart').disabled,false);
 mode='wait';const pending=vm.runInContext('micStart()',ctx);assert.equal(vm.runInContext('micStarting',ctx),true);vm.runInContext('micStop()',ctx);grant(stream);await pending;assert.equal(stopped,2);assert.equal(connected,1);assert.equal(vm.runInContext('micActive',ctx),false);
 mode='deny';await vm.runInContext('micStart()',ctx);assert.match(el('micStatus').textContent,/verweigert/);assert.equal(el('micStart').disabled,false);assert.equal(vm.runInContext('micContext',ctx),null);
 ctx.window.isSecureContext=false;await vm.runInContext('micStart()',ctx);assert.match(el('micStatus').textContent,/HTTPS/);assert.equal(requested,3);
 console.log('PASS: no automatic permission request; explicit activation, stop, late permission cancellation, denial and insecure context');
})().catch(e=>{console.error(e);process.exitCode=1});
