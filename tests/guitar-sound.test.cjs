const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.join(__dirname,'..'),ctx=vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(root,'guitar-sound.js'),'utf8'),ctx);
const wave=(rate,midi,time,voice)=>vm.runInContext(`guitarWave(${rate},${midi},${time},${JSON.stringify(voice)})`,ctx);
const rms=(d,from,to)=>Math.sqrt(d.slice(from,to).reduce((s,x)=>s+x*x,0)/(to-from));
function power(d,rate,hz){let a=0,b=0;for(let i=Math.round(rate*.12);i<Math.round(rate*.82);i++){const phi=2*Math.PI*hz*i/rate;a+=d[i]*Math.cos(phi);b+=d[i]*Math.sin(phi);}return a*a+b*b;}
for(const rate of [44100,48000])for(const voice of ['nylon','steel','electric'])for(const midi of [40,64,76,69.17]){
 const d=wave(rate,midi,2,voice),f=440*2**((midi-69)/12);assert.equal(d.length,rate*2);assert.equal(d[0],0);assert(d.every(x=>Number.isFinite(x)&&Math.abs(x)<=.861));assert(power(d,rate,f)>power(d,rate,f+4)*8);assert(power(d,rate,f)>power(d,rate,f-4)*8);
 assert(rms(d,rate*.01,rate*.10)>rms(d,rate*1.6,rate*1.9));assert(rms(d,rate*.01,rate*.10)>.05);
}
const nylon=wave(44100,64,1,'nylon'),steel=wave(44100,64,1,'steel'),electric=wave(44100,64,1,'electric');
assert.notDeepEqual(nylon,steel);assert.notDeepEqual(steel,electric);assert(rms(electric,35000,43000)/rms(electric,5000,10000)>rms(nylon,35000,43000)/rms(nylon,5000,10000));
const longer=wave(44100,64,4,'nylon');assert.deepEqual(nylon,longer.slice(0,44100));
const fake={sampleRate:44100,createBuffer(ch,length){const arr=new Float32Array(length);return{length,getChannelData:()=>arr}}};ctx.fake=fake;
assert(vm.runInContext("guitarBuffer(fake,64,.4,'nylon')===guitarBuffer(fake,64,.8,'nylon')",ctx));assert(vm.runInContext("guitarBuffer(fake,64,.4,'steel')!==guitarBuffer(fake,64,.4,'nylon')",ctx));
vm.runInContext("for(let m=40;m<65;m++)guitarBuffer(fake,m,7,'electric')",ctx);assert(vm.runInContext('guitarBuffers.get(fake).bytes<=12*1024*1024',ctx));
console.log('PASS: tuned guitar partials including fractional notes, attack, bounded amplitude, natural decay, distinct voices, duration-independent tone, bounded reusable buffers');
