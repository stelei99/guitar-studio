const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const ctx={document:{addEventListener(){}},window:{addEventListener(){}},console};vm.createContext(ctx);
for(const f of ['theory.js','adaptive.js','studio-tools.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..',f),'utf8'),ctx);
vm.runInContext(`
const check=(x,m)=>{if(!x)throw Error(m)};
for(let root=0;root<12;root++)for(const minor of [false,true])for(const group of [1,2,3,4]){
 const vs=gsTriadVoicings(root,minor,group,19),tones=[root,(root+(minor?3:4))%12,(root+7)%12];check(vs.length>0,'voicing availability');
 for(const v of vs){check(v.notes.length===3&&new Set(v.notes.map(n=>n.pc)).size===3,'triad notes');check(v.notes.every(n=>tones.includes(n.pc)&&n.s>=group&&n.s<=group+2),'triad pitch and string');check(v.hi-v.lo<=4,'span');const bass=v.notes.reduce((a,b)=>a.midi<b.midi?a:b);check(tones[v.inversion]===bass.pc,'inversion')}
}
for(let root=0;root<12;root++)for(let box=0;box<5;box++)for(const max of [18,20,24]){
 const points=gsBoxConnection(root,box,max);check(points.every(n=>n.f>=0&&n.f<=max&&[0,3,5,7,10].includes(((n.midi-root)%12+12)%12)),'box link pitch');
 check(points.some(n=>n.kind==='root'),'adjacent boxes shared note');
}
for(const mode of Object.keys(gsEarModes)){for(let i=0;i<30;i++){const q=gsEarQuestion(mode);check(q.notes.length>0&&q.choices.length>0,'ear question');if(Array.isArray(q.answer))check(q.answer.every(a=>q.choices.some(c=>c.value===a)),'melody choices');else check(q.choices.some(c=>c.value===q.answer),'answer exists')}}
for(const min of [10,15,20,30,45,60]){const tasks=gsDailyBuild({minutes:min,focus:'blues'},{main:{id:'g01',name:'Test'},due:[]},{mode:'name',text:'weak'},{id:'x01',name:'warm'},'2026-12-30');check(tasks.length===5&&tasks.reduce((a,t)=>a+t.minutes,0)===min&&tasks.every(t=>t.minutes>=1),'daily duration');check(new Set(tasks.map(x=>x.key)).size===5,'daily stable IDs')}
`,ctx);
console.log('PASS: all triads and inversions, adjacent pentatonic boxes, five ear exercise types, daily budgets');
