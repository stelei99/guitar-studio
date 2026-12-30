const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const ctx={document:{addEventListener(){}},localStorage:{getItem:()=>null},console};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname,'../adaptive.js'),'utf8'),ctx);
vm.runInContext(`
const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
const strings=[64,59,55,50,45,40],pool=strings.flatMap((m,i)=>Array.from({length:13},(_,f)=>({s:i+1,f,pc:(m+f)%12,midi:m+f})));
for(const mode of ['find','name','stringFind','octave','interval','allNotes','chordQuiz','scaleQuiz']){
 const qs=gsMakeQuestions(mode,pool,pool,{formula:mode==='scaleQuiz'?[0,2,4,5,7,9,11]:[0,4,7]},0);assert(qs.length>0,mode);
 for(const q of qs){
  if(mode==='octave')for(const k of q.positions){const p=pool.find(x=>gsPosKey(x)===k);assert(p.midi===q.midi+q.delta&&p.s!==q.s,'exact octave')}
  if(mode==='interval')for(const k of q.positions){const p=pool.find(x=>gsPosKey(x)===k);assert(p.pc===(q.pc+q.interval)%12,'interval target')}
  if(mode==='allNotes')assert(q.positions.length===pool.filter(x=>x.pc===q.pc).length,'all positions');
  if(mode==='stringFind')assert(pool.some(x=>x.s===q.s&&x.pc===q.pc),'valid string target');
 }
}
let qs=[{pc:0,s:1,f:8},{pc:4,s:1,f:0}],rows=[...Array.from({length:8},()=>({mode:'name',pc:0,s:1,f:8,correct:0,total:1})),...Array.from({length:8},()=>({mode:'name',pc:4,s:1,f:0,correct:1,total:1}))];
assert(gsSkillWeight(qs[0],rows,'name')>gsSkillWeight(qs[1],rows,'name'),'weak position weighted');
assert(gsSkillPick(qs,'name',true,()=>0,qs[0],rows)===qs[1],'avoid immediate repetition');
assert(gsSkillRecommendation(rows).mode==='name','recommend weak mode');
assert(gsSkillStats(rows).correct===8&&gsSkillStats(rows).total===16,'aggregate');
`,ctx);
console.log('PASS: eight quiz modes, exact octave and interval targets, all positions, adaptive weighting and recommendations');
