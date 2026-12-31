const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.join(__dirname,'..'),nodes=new Map(),storageMap=new Map();
const el=id=>{if(!nodes.has(id))nodes.set(id,{innerHTML:'',value:'',checked:false,querySelectorAll(){return []}});return nodes.get(id)};
const ctx=vm.createContext({document:{getElementById:el,querySelectorAll(){return []},querySelector(){return null},addEventListener(){}},window:{scrollTo(){}},esc:s=>String(s).replace(/[&<>"]/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[x])),console,storage:{get:(k,d)=>storageMap.has(k)?storageMap.get(k):d,set:(k,v)=>storageMap.set(k,v)},$:s=>el(s.replace(/^#/,'')),guitarTypes:{classical:{default:19,label:'Klassisch'},electric:{default:24,label:'E-Gitarre'}},courses:[{id:'theory',lessons:[{id:'t1',name:'Pentatonik'}]}]});
for(const f of ['theory.js','exam-data.js','exam-studio.js','music-theory-guide.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx);
vm.runInContext(`let page='theory',playToken=0;function stop(){playToken++}function go(id){page=id;if(id==='theory')theoryPage();if(id==='exam')lazExamPage()}`,ctx);
const json=s=>JSON.parse(vm.runInContext('JSON.stringify('+s+')',ctx));
const result=json(`(()=>{let questions=0,examples=0,sections=0;
 for(const c of mtgChapters){
 if(c.sections.length<3||c.quiz.length<3)throw Error('short chapter');
 sections+=c.sections.length;
 for(const s of c.sections){if(s.text.length<70)throw Error('missing explanation');if(s.table&&s.table.some(r=>r.length!==s.table[0].length))throw Error('invalid table')}
 for(const q of c.quiz){if(!q.why||q.correct<0||q.correct>=q.options.length||new Set(q.options).size!==q.options.length)throw Error('invalid quiz');questions++}
 for(const example of c.examples){const events=mtgExampleEvents(example);if(!events.length||events.some(ev=>!Number.isFinite(ev.time)||ev.duration<=0||ev.notes.some(n=>!Number.isInteger(n)||n<0||n>127)))throw Error('invalid sounds');examples++}
 }
 for(const level of Object.values(lazLevels))for(const topic of [...level.a,...level.b])if(!mtgForExam(topic))throw Error('missing exam topic '+topic);
 return {chapters:mtgChapters.length,questions,examples,sections};
})()`);
assert.equal(result.chapters,18);assert.equal(result.questions,99);assert.equal(result.sections,98);assert.equal(result.examples,55);
assert.deepEqual(json("Object.keys(lazLevels).map(level=>mtgExamRows(level).length)"),[12,10,13]);
assert(json("Object.keys(lazLevels).every(level=>mtgExamRows(level).every(r=>r.desc&&mtgChapter(r.chapter)))"));
assert.equal(json("mtgForExam('chordEar','gold').id"),'sevenths');
vm.runInContext('theoryPage()',ctx);assert(el('content').innerHTML.includes('Musiklehre'));assert(el('mtgIndexList').innerHTML.includes('Harmonielehre'));assert(el('mtgStage').innerHTML.includes('Prüfungscheckliste'));vm.runInContext("mtgOpenStage('gold')",ctx);assert(el('mtgStage').innerHTML.includes('Trugschluss'));assert(el('mtgStage').innerHTML.includes('0 / 13'));
vm.runInContext("mtgFilter='Quintenzirkel';mtgRenderIndex()",ctx);assert(el('mtgIndexList').innerHTML.includes('Quintenzirkel und Tonarten'));
vm.runInContext("mtgOpenChapter('intervals')",ctx);assert(el('content').innerHTML.includes('große Terz'));assert(el('content').innerHTML.includes('Hörbeispiele'));assert(el('mtgQuiz').innerHTML.includes('Wissen prüfen'));
vm.runInContext("for(let i=0;i<mtgChapter(mtgCurrent).quiz.length;i++)mtgGrade(i,mtgChapter(mtgCurrent).quiz[i].correct)",ctx);
const quizLength=json("mtgChapter('intervals').quiz.length");assert.equal(storageMap.get('musicTheoryProgress').intervals.best,quizLength);assert(el('mtgQuiz').innerHTML.includes(quizLength+' / '+quizLength+' richtig'));
vm.runInContext("mtgOpenTools('chords')",ctx);assert(el('content').innerHTML.includes('Stufenakkorde'));assert.equal(storageMap.get('musicTheoryMode'),'tools');
vm.runInContext("mtgReturnGuide()",ctx);assert(el('content').innerHTML.includes('Intervalle: Größe und Qualität'));
vm.runInContext("mtgOpenFromExam('gold','extended')",ctx);assert(el('content').innerHTML.includes('Kadenzen und Stimmführung'));
vm.runInContext('mtgExamPractice(mtgChapter(mtgCurrent))',ctx);assert.equal(vm.runInContext('lazLevel',ctx),'gold');assert.equal(vm.runInContext('lazId',ctx),'extended');assert(el('content').innerHTML.includes('Ausführliche Musiklehre'));
vm.runInContext("mtgOpenFromExam('bronze','chordEar');mtgExamPractice(mtgChapter(mtgCurrent))",ctx);assert.equal(vm.runInContext('lazId',ctx),'chordEar');
assert(vm.runInContext("mtgFromExam=null;mtgExamPractice(mtgChapter('triads'));lazId==='chordEar'&&lazLevel==='bronze'",ctx));
const html=fs.readFileSync(path.join(root,'index.html'),'utf8'),sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
for(const f of ['music-theory-guide.js','music-theory-guide.css'])assert(html.includes(f)&&sw.includes(f));
console.log('PASS '+JSON.stringify(result)+'; all badge topics linked, chapter search/render, quiz feedback and progress, tools and practice navigation.');
