'use strict';
// Original procedural instrument model: no recordings or remote downloads.
// Damped string partials, plucking position, body/pickup response and an attack transient.
const guitarVoices=Object.freeze({
 nylon:{position:.19,partials:14,rolloff:1.55,decay:.64,damping:.73,stiffness:.000025,noise:.065,body:[195,390,780],bodyGain:.55},
 steel:{position:.145,partials:21,rolloff:1.15,decay:.46,damping:.44,stiffness:.000045,noise:.115,body:[105,225,475],bodyGain:.40},
 harmonic:{position:.45,partials:7,rolloff:2.5,decay:.35,damping:1.75,stiffness:.00001,noise:.018,body:[195,390,780],bodyGain:.05},
 electric:{position:.115,partials:18,rolloff:1.30,decay:.29,damping:.37,stiffness:.000012,noise:.035,body:[340,1350,2700],bodyGain:.16}
});
function guitarVoiceName(voice){return Object.hasOwn(guitarVoices,voice)?voice:'nylon';}
function guitarWave(rate,midi,seconds,voice='nylon'){
 voice=guitarVoiceName(voice);const p=guitarVoices[voice],f=440*2**((midi-69)/12),length=Math.max(1,Math.round(rate*seconds)),d=new Float32Array(length);
 const res=(hz,center,width)=>1/(1+((hz-center)/width)**2);
 const pitchDecay=Math.max(.82,Math.min(1.7,(f/220)**.17));
 // Complex recurrence includes exponential decay, avoiding per-sample trig or pitch quantization.
 function partial(hz,amp,decay,phase=0){
  if(hz>=rate*.45)return;
  const step=2*Math.PI*hz/rate,r=Math.exp(-decay/rate),a=Math.cos(step)*r,b=Math.sin(step)*r;
  let x=amp*Math.cos(phase),y=amp*Math.sin(phase);
  for(let i=0;i<length;i++){d[i]+=y;const nx=x*a-y*b;y=y*a+x*b;x=nx;}
 }
 for(let k=1;k<=p.partials;k++){
  const hz=f*k*Math.sqrt((1+p.stiffness*k*k)/(1+p.stiffness));
  if(hz>=rate*.45)break;
  const comb=Math.sin(Math.PI*k*p.position)/Math.sin(Math.PI*p.position);
  const body=1+p.bodyGain*(res(hz,p.body[0],95)+.65*res(hz,p.body[1],150)+.4*res(hz,p.body[2],240));
  const pickup=voice==='electric'?Math.sin(Math.PI*k*.23)/Math.sin(Math.PI*.23):1;
  const amp=comb*body*pickup/k**p.rolloff;
  partial(hz,amp,pitchDecay*(p.decay+p.damping*(k-1)**1.17),k*.31);
 }
 // Short, quiet body resonances and pick/finger noise make the attack less oscillator-like.
 if(voice!=='electric')p.body.forEach((hz,i)=>partial(hz,p.noise*(.42/(i+1)),18+12*i,0));
 let rng=(Math.round(midi*1000)^0x65b5c21)>>>0,lp=0,transient=1,peak=0;
 const noiseDecay=Math.exp(-1/(rate*.013)),attack=Math.max(1,Math.round(rate*.0038));
 for(let i=0;i<length;i++){
  rng=(Math.imul(rng,1664525)+1013904223)>>>0;const white=rng/2147483648-1;lp+=.23*(white-lp);
  const envelope=Math.min(1,i/attack);d[i]=(d[i]+(white-lp)*p.noise*transient)*envelope;transient*=noiseDecay;
  peak=Math.max(peak,Math.abs(d[i]));
 }
 const scale=.86/Math.max(.15,peak);for(let i=0;i<length;i++)d[i]*=scale;
 return d;
}
const guitarBuffers=new WeakMap();
function guitarBuffer(ctx,midi,seconds,voice='nylon'){
 voice=guitarVoiceName(voice);const size=seconds<=1?1:seconds<=2?2:seconds<=4?4:8,key=voice+':'+midi+':'+size;
 let cache=guitarBuffers.get(ctx);if(!cache){cache={map:new Map(),bytes:0};guitarBuffers.set(ctx,cache);}
 if(cache.map.has(key)){const hit=cache.map.get(key);cache.map.delete(key);cache.map.set(key,hit);return hit;}
 const data=guitarWave(ctx.sampleRate,midi,size,voice),buffer=ctx.createBuffer(1,data.length,ctx.sampleRate);buffer.getChannelData(0).set(data);
 const bytes=data.byteLength,limit=12*1024*1024;
 while(cache.bytes+bytes>limit&&cache.map.size){const oldest=cache.map.keys().next().value;cache.bytes-=cache.map.get(oldest).length*4;cache.map.delete(oldest);}
 cache.map.set(key,buffer);cache.bytes+=bytes;return buffer;
}
