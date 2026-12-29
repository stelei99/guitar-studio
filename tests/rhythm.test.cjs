const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.join(__dirname,'..'),ctx={document:{addEventListener(){}},window:{addEventListener(){}},console};vm.createContext(ctx);
for(const file of ['rhythm-worklet.js','rhythm.js'])vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),ctx);
vm.runInContext(`
const check=(condition,message)=>{if(!condition)throw Error(message)};
const prefs={mode:'rhythm',pattern:'quarter',bpm:120,bars:2,tolerance:60,offset:0};
let p=rhythmBuildPlan(prefs);check(p.targets.length===8&&p.targets[7].time===3.5&&p.duration===4,'quarter plan');
for(const [pattern,count,first] of [['eighth',16,0],['offbeat',8,.25],['mixed',10,0]]){const plan=rhythmBuildPlan({...prefs,pattern});check(plan.targets.length===count&&plan.targets[0].time===first,'pattern '+pattern)}
let s=rhythmMatchState(p);
check(rhythmMatchOnset(s,.023,1).type==='good','in time');check(rhythmMatchOnset(s,.39,2).type==='early','early');check(rhythmMatchOnset(s,1.12,3).type==='late','late');check(rhythmMatchOnset(s,1.14,4).type==='extra','extra');check(rhythmMatchOnset(s,1.75,5).type==='extra','interstitial extra');
let sum=rhythmSummary(s);check(sum.good===1&&sum.early===1&&sum.late===1&&sum.missed===5&&sum.extra===2,'summary counts');check(rhythmSummary(s,.5).total===2,'partial results');
let l={id:'sample',bars:[[{duration:.5,notes:[{m:64,s:1,f:0}]},{duration:.5,notes:[]},{duration:1,notes:[{m:67,s:1,f:3}]},{duration:2,notes:[{m:52},{m:59}]}]]};check(rhythmAllowedLesson(l),'eligible');p=rhythmBuildPlan({...prefs,mode:'lesson'},l);check(p.targets.length===3&&p.targets[1].time===.5&&p.targets[2].chord&&p.targets[2].midi===null,'lesson rests and chord');s=rhythmMatchState(p);rhythmMatchOnset(s,0,10);rhythmMatchPitch(s,10,{midi:64,cents:8,name:'E4'});rhythmMatchOnset(s,.5,11);rhythmMatchPitch(s,11,{midi:55,cents:0,name:'G3'});rhythmMatchOnset(s,1,12);rhythmMatchPitch(s,12,{midi:52,cents:0});sum=rhythmSummary(s);check(sum.correct===1&&sum.pitchWrong===1&&sum.pitchTotal===2,'pitch vs chord timing');
for(const rate of [44100,48000]){
 const state=rhythmDspState(),times=[.4,.9,1.15,1.65],found=[];let seed=123456;
 for(let frame=0;frame<rate*2.4;frame+=128){
  let x=new Float32Array(128);
  for(let i=0;i<128;i++){let t=(frame+i)/rate;seed=(seed*1664525+1013904223)>>>0;x[i]=(seed/4294967296-.5)*.0006;
   for(const at of times){const d=t-at;if(d>=0)x[i]+=.19*(1-Math.exp(-d/.0015))*Math.exp(-d/.115)*(Math.sin(2*Math.PI*196*d)+.35*Math.sin(2*Math.PI*392*d)+.08*Math.sin(2*Math.PI*1176*d));}}
  const hit=rhythmDspBlock(state,x,rate,frame);if(hit)found.push(hit.time);
 }
 check(found.length===times.length,'DSP count '+rate+' '+JSON.stringify(found));check(found.every((t,i)=>Math.abs(t-times[i])<.025),'DSP time '+rate);
 const quiet=rhythmDspState();let extra=0;
 for(let frame=0;frame<rate;frame+=128){let x=new Float32Array(128);for(let i=0;i<128;i++){seed=(seed*1664525+1013904223)>>>0;x[i]=(seed/4294967296-.5)*.0015}if(rhythmDspBlock(quiet,x,rate,frame))extra++}
 check(extra===0,'background noise');
}
`,ctx);
console.log('PASS: rhythm plans, rests, chords, timing and pitch scoring, onset detection at 44.1/48 kHz, quiet background');
