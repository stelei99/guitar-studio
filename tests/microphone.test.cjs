const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const ctx={document:{addEventListener(){}},window:{addEventListener(){}},console,Float32Array,Float64Array,Math};
vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(__dirname,'../microphone.js'),'utf8'),ctx);
const calc=(key,args)=>{ctx.args=args;return vm.runInContext(key+'(...args)',ctx)};
function signal(hz,rate,kind='guitar',len=4096){
 const x=new Float32Array(len);for(let i=0;i<len;i++){const t=i/rate,p=2*Math.PI*hz*t,env=Math.exp(-1.5*t);x[i]=kind==='sine'?.2*Math.sin(p):env*(.16*Math.sin(p)+.11*Math.sin(2*p+.3)+.07*Math.sin(3*p+.8)+.035*Math.sin(4*p))}return x;
}
let checked=0;
for(const rate of [44100,48000,22050,96000])for(const midi of [38,39,40,45,50,55,59,64,69,76,88])for(const detune of [-18,0,23]){
 const hz=calc('micHz',[midi])*2**(detune/1200),d=calc('micDetectPitch',[signal(hz,rate,'guitar',rate===96000?8192:4096),rate]);
 assert(d,'no tone '+midi+' @ '+rate);
 const error=1200*Math.log2(d.hz/hz);assert(Math.abs(error)<5,'pitch error '+error+' '+midi+' '+rate);checked++;
}
assert.equal(calc('micDetectPitch',[new Float32Array(4096),48000]),null);
let seed=12345678;const noise=Float32Array.from({length:4096},()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return seed/2147483648*.2});assert.equal(calc('micDetectPitch',[noise,48000]),null);
const p=calc('micPitch',[440]);assert.equal(p.midi,69);assert.equal(p.name,'A4');
assert.equal(calc('micPitch',[calc('micHz',[46])]).name,'B2');
const tuning=vm.runInContext('micTunings.standard',ctx),target=calc('micTuningTarget',[82.4069,tuning,'auto',440]);assert.equal(target.string,6);assert(Math.abs(target.cents)<.1);
assert.deepEqual(JSON.parse(JSON.stringify(calc('micPositions',[64,tuning,24]))),[{string:6,fret:24},{string:5,fret:19},{string:4,fret:14},{string:3,fret:9},{string:2,fret:5},{string:1,fret:0}]);
const state=calc('micPracticeState',[]),note={midi:64,cents:1},wanted={midi:64};assert.equal(calc('micPracticeCheck',[state,note,wanted,0]).type,'hold');assert.equal(calc('micPracticeCheck',[state,note,wanted,200]).type,'correct');assert.equal(calc('micPracticeCheck',[state,note,wanted,400]).type,'release');assert.equal(calc('micPracticeCheck',[state,null,wanted,600]).type,'wait');assert.equal(calc('micPracticeCheck',[state,note,wanted,700]).type,'hold');assert.equal(calc('micPracticeCheck',[state,note,wanted,900]).type,'correct');
const wrong=calc('micPracticeState',[]);assert.equal(calc('micPracticeCheck',[wrong,{midi:65,cents:3},wanted,0]).type,'hold');assert.equal(calc('micPracticeCheck',[wrong,{midi:65,cents:3},wanted,200]).type,'wrong');assert.equal(calc('micPracticeCheck',[wrong,{midi:65,cents:3},wanted,400]).type,'wrongHeld');
const detuned=calc('micPracticeState',[]);assert.equal(calc('micPracticeCheck',[detuned,{midi:64,cents:42},wanted,0]).type,'hold');assert.equal(calc('micPracticeCheck',[detuned,{midi:64,cents:42},wanted,100]).type,'hold');assert.equal(calc('micPracticeCheck',[detuned,{midi:64,cents:42},wanted,200]).type,'detuned');assert.equal(calc('micPracticeCheck',[detuned,{midi:64,cents:10},wanted,300]).type,'correct');
const lesson={bars:[[{s:1,f:0,m:64},{duration:1,notes:[]},{duration:1,notes:[{s:1,f:0,m:64},{s:2,f:0,m:59}]},{duration:1,notes:[{s:1,f:1,m:65}]}]]};const l=calc('micLessonTargets',[lesson]);assert.equal(l.targets.length,2);assert.equal(l.skipped,2);
console.log('PASS: '+checked+' synthetic guitar tones, detuning, silence/noise rejection, tuner targets, fret positions, note attacks/release, wrong-note debounce, monophonic lesson extraction');
