const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.join(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8'),inline=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)][0][1];
const context={document:{querySelector(){},addEventListener(){}},window:{},console,Date,Map,Set};
vm.createContext(context);
for(const file of ['curriculum.js','technique.js','study.js'])vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),context);
vm.runInContext(inline.slice(0,inline.indexOf('const all=courses.flatMap')),context);
const courses=vm.runInContext('courses',context),all=courses.flatMap(c=>c.lessons),ids=new Set(all.map(l=>l.id));
assert.equal(ids.size,all.length);assert.equal(all.length,79);
assert.equal(courses.find(c=>c.id==='beginner').lessons.length,15);
for(const id of ['classic','finger','blues','electric']){const c=courses.find(c=>c.id===id);assert.equal(c.lessons.length,12);assert.equal(c.modules.length,4);assert(c.modules.every((_,i)=>c.lessons.some(l=>l.module===i)));assert(c.lessons.every(l=>l.practice?.length&&l.check&&l.level>=1&&l.level<=3));}
let bars=0,notes=0;
for(const c of courses)for(const l of c.lessons){assert(l.bpm>=35&&l.bpm<=140,l.id);for(const b of l.bars){assert(b.length,l.id);let total=0;for(const x of b){const e=typeof x.duration==='number'?x:{duration:1,notes:Array.isArray(x)?x:[x]};assert([.5,1,2,4].includes(e.duration),l.id);total+=e.duration;const strings=new Set();for(const n of e.notes){assert(n.s>=1&&n.s<=6&&n.f>=0&&n.f<=19,l.id);assert(n.m===[64,59,55,50,45,40][n.s-1]+n.f,l.id);assert(n.l>=0&&n.l<=4,l.id);assert(!strings.has(n.s),l.id+' duplicates string');strings.add(n.s);notes++;}}assert.equal(total,4,l.id+' bar '+JSON.stringify(b));bars++;}}
const rec=(prefs,done=[],history=[],today='2026-12-29')=>{Object.assign(context,{prefs,done,history,today});return vm.runInContext('studyRecommendation(courses,done,history,studyPreferences(prefs),today)',context)};
assert.equal(rec({level:'beginner',focus:'blues'}).main.id,'g01');
assert.equal(rec({level:'advanced',focus:'blues'}).main.id,'b1');
const foundations=courses.find(c=>c.id==='beginner').lessons.map(l=>l.id);
assert.equal(rec({level:'beginner',focus:'classic'},foundations).main.id,'c1');
assert.equal(rec({level:'advanced',focus:'electric'},[],[{id:'e03',date:'2026-12-28',minutes:5,rating:'hard'}]).main.id,'e03');
assert.equal(rec({level:'advanced',focus:'electric'},[],[{id:'e03',date:'2026-12-29',minutes:5,rating:'hard'}]).main.id,'e01');
assert.equal(vm.runInContext("studyAddDays('2026-12-31',1)",context),'2027-01-01');
for(const min of [10,15,20,30,45,60])assert.equal(vm.runInContext('studyBudget('+min+')',context).reduce((a,b)=>a+b),min);
context.history=[{date:'2026-12-28',minutes:10},{date:'2026-12-28',minutes:5},{date:'2026-12-29',minutes:8},{date:'2026-12-27',minutes:99}];const week=vm.runInContext("studyWeek(history,'2026-12-29')",context);assert.equal(week.active,2);assert.equal(week.minutes,23);
console.log('PASS: '+all.length+' unique lessons, '+bars+' 4/4 bars, '+notes+' valid note positions; course modules, study focus, due dates, minutes and weekly totals');
