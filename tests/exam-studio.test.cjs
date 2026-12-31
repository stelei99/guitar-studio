const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.join(__dirname,'..');
const ctx=vm.createContext({console,document:{addEventListener(){},getElementById(id){return id==='content'?this.content:null},content:{innerHTML:''},querySelectorAll(){return []}},window:{addEventListener(){}}});
for(const f of ['theory.js','exam-data.js','exam-studio.js','guitar-flow.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx);
vm.runInContext(`
const storage={values:{},get(k,d){return this.values[k]??d},set(k,v){this.values[k]=v}};
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
let page='exam',playToken=0;function stop(){playToken++}
function go(id){page=id}
let seed=2026;const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
`,ctx);
const json=source=>JSON.parse(vm.runInContext('JSON.stringify('+source+')',ctx));
const validation=json(`(()=>{let questions=0,lessons=0;
for(const [level,l] of Object.entries(lazLevels)){
 for(const id of [...l.a,...l.b])for(let i=0;i<30;i++){
 const q=lazQuestion(level,id,rng);if(!q.prompt||!q.answer||!lazIsCorrect(q,q.answer)||q.choices&&!q.choices.includes(q.answer))throw Error(level+id+' invalid question');
 if(q.staff&&!lazStaff(q.staff,q.bass).includes('<svg'))throw Error('staff');
 if(q.audio&&q.audio.some(e=>!Number.isFinite(e.time)||e.duration<=0||e.notes.some(n=>!Number.isFinite(n))))throw Error('audio');
 questions++;
 }
 for(const task of lazPractice[level])for(const key of ['C','D','F','G','A','B','E'])for(const mode of ['major','minor']){
 const lesson=lazPracticalLesson(task,level,{key,mode,rng});
 for(const bar of lesson.bars){
 if(bar.reduce((a,e)=>a+e.duration,0)!==4)throw Error('bar duration '+task.id);
 for(const e of bar)for(const n of e.notes)if(lazTuning[n.s-1]+n.f!==n.m||n.f<0||n.f>24)throw Error('fret mapping');
 }
 const chart=flowLessonChart(lesson);if(!chart.events.length||chart.duration!==4*lesson.bars.length)throw Error('flow chart');
 if(task.kind==='cadence'&&chart.events.some(e=>e.notes.length!==4))throw Error('cadence');
 if(task.kind==='double'&&chart.events.some(e=>e.notes.length!==2))throw Error('double stops');
 lessons++;
 }
}
return {questions,lessons}})()`);
assert.deepEqual(validation,{questions:1050,lessons:392});
assert.deepEqual(json(`lazScaleNames('D','major')`),['D','E','Fis','G','A','H','Cis','D']);
assert.deepEqual(json(`lazScaleNames('A','harmonic')`),['A','H','C','D','E','F','Gis','A']);
assert.deepEqual(json(`lazScaleNames('A','melodic',true)`),['A','H','C','D','E','F','G','A']);
assert.deepEqual(json(`[...new Set(lazKeyOptions('bronze',true))].sort()`),['A','D','E']);
assert.deepEqual(json(`Object.values(lazRepertoire).map(v=>v.groups.map(g=>g.items.length))`),[[6],[2,1,4],[3,4]]);
assert.equal(json(`(()=>{const l=lazPracticalLesson(lazPractice.silver[0],'silver');return Math.max(...l.bars.flatMap(b=>b.flatMap(e=>e.notes.map(n=>n.m))))-43})()`),36);
assert.equal(json(`(()=>{const x=lazRhythm('gold',()=>.999);return Math.round(x.p.reduce((a,b)=>a+b[0],0)*100)})()`),400);
assert.equal(vm.runInContext(`lazExamPage();document.content.innerHTML.includes('Leistungsabzeichen')`,ctx),true);
assert.equal(vm.runInContext(`lazSetSection('b');document.content.innerHTML.includes('Tonleitern schreiben')`,ctx),true);
assert.equal(vm.runInContext(`lazSection='quiz';lazNew('scale');lazGrade(lazQ.answer);lazProgress()['bronze:scale'].correct`,ctx),1);
assert.equal(vm.runInContext(`lazMakePractice('c');document.content.innerHTML.includes('In Guitar Flow spielen')`,ctx),true);
assert.equal(vm.runInContext(`lazMakePractice('sight');!document.content.innerHTML.includes('In Guitar Flow spielen')&&document.content.innerHTML.includes('Lösung / TAB anzeigen')`,ctx),true);
assert.equal(vm.runInContext(`lazStartSimulation();for(let i=0;i<lazSession.ids.length;i++){lazHeard=true;lazGrade(lazQ.answer);lazNext()}lazSection==='result'&&lazSession.answers.every(a=>a.correct)`,ctx),true);
const varied=json(`(()=>{let count=0;for(const level of Object.keys(lazLevels)){const variants=new Set();for(let i=0;i<200;i++){const rhythm=lazRhythm(level,rng);if(Math.abs(rhythm.p.reduce((n,x)=>n+x[0],0)-4)>1e-8)throw Error('rhythm sum');
const q=lazQuestion(level,'dictation',rng),pitches=q.audio.map(e=>e.notes[0]),base=q.reference;variants.add(q.solutionStaff.map(n=>n.duration).join(','));
if(level==='bronze'&&(pitches[0]!==base||pitches.some(m=>m<base||m>base+9)))throw Error('Bronze range');
if(level==='silver'&&(pitches[0]!==base||pitches.some(m=>m<base||m>base+12)))throw Error('Silver range');
if(level==='gold'&&(![58,60,62].includes(base)||pitches.some(m=>m<base-1||m>base+12)))throw Error('Gold range');
if(q.solutionStaff.reduce((a,n)=>a+n.duration,0)!==4)throw Error('dictation duration');
count++;}if(variants.size<4)throw Error('insufficient variety');}return count;})()`);
assert.equal(varied,600);
assert(vm.runInContext(`lazStaff([{rest:true,duration:1},{m:60,duration:.75}]).includes('119101') && lazStaff([{m:60,duration:.75}]).includes('<circle')`,ctx));
assert(vm.runInContext(`!lazIsCorrect({answer:'C E G | F A C',chordGroups:[['C','E','G'],['F','A','C']]},'C E G | F C A')`,ctx));
const html=fs.readFileSync(path.join(root,'index.html'),'utf8'),sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
for(const f of ['exam-data.js','exam-studio.js','exam-studio.css'])assert(html.includes(f)&&sw.includes(f));
assert(html.includes("else if(id==='exam')lazExamPage()"));
console.log('PASS 1,050 theory questions, 392 practice configurations, note spelling, rhythm duration, progression, screen rendering, and Guitar Flow integration');
