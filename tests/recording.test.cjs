const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict'),{webcrypto}=require('node:crypto');
const els=new Map(),el=id=>{if(!els.has(id))els.set(id,{textContent:'',disabled:false,value:'Test',pause(){},removeAttribute(){},load(){}});return els.get(id)};
let stopped=0,mode='allow',grant,requested=0,saved=[],clock=0,rec;
const track={stop(){stopped++},addEventListener(){}},stream={getTracks:()=>[track],getAudioTracks:()=>[track]};
class Recorder{constructor(s,opts){rec=this;this.state='inactive';this.mimeType=opts?.mimeType||'audio/webm'}static isTypeSupported(){return true}start(){this.state='recording'}stop(){this.state='inactive';this.ondataavailable({data:new Blob(['original user test recording'],{type:this.mimeType})});queueMicrotask(()=>this.onstop())}}
const ctx={document:{addEventListener(){},getElementById:el},window:{isSecureContext:true,addEventListener(){}},page:'recordings',navigator:{mediaDevices:{getUserMedia(){requested++;if(mode==='wait')return new Promise(r=>grant=r);if(mode==='deny')return Promise.reject(Object.assign(Error('no'),{name:'NotAllowedError'}));return Promise.resolve(stream)}}},MediaRecorder:Recorder,performance:{now:()=>clock},Blob,crypto:webcrypto,console,URL,stop(){},repDestroy(){},setTimeout:()=>1,clearTimeout(){}};
vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(__dirname,'../recording.js'),'utf8'),ctx);
ctx.saved=saved;vm.runInContext('gsRecOpenDb=async()=>({});gsRecWrite=async item=>saved.push(item);gsRecRead=async()=>saved;gsRecList=()=>{}',ctx);
(async()=>{assert.equal(requested,0);await vm.runInContext('gsRecStart()',ctx);assert(rec.state==='recording');assert.equal(el('gsRecStart').disabled,true);clock=1500;vm.runInContext('gsRecStop()',ctx);await new Promise(r=>setImmediate(r));assert.equal(saved.length,1);assert.equal(saved[0].duration,1500);assert(stopped>=1);
 mode='wait';const p=vm.runInContext('gsRecStart()',ctx);await new Promise(r=>setImmediate(r));const before=stopped;vm.runInContext('gsRecStop()',ctx);grant(stream);await p;assert.equal(stopped,before+1);assert.equal(saved.length,1);
 mode='deny';await vm.runInContext('gsRecStart()',ctx);assert.match(el('gsRecStatus').textContent,/verweigert/);assert.equal(el('gsRecStart').disabled,false);
 console.log('PASS: explicit recording permission, save local blob, stop/cleanup, canceled permission and denial');
})().catch(e=>{console.error(e);process.exitCode=1});
