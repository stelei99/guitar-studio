const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.join(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8'),inline=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)][0][1],els=new Map(),storage=new Map();let captured='';
const el=id=>{if(!els.has(id))els.set(id,{innerHTML:'',textContent:'',value:'',checked:false,style:{setProperty(){}},dataset:{},click(){}});return els.get(id)};
const ctx={crypto:require('node:crypto').webcrypto,document:{querySelector:el,getElementById:el,querySelectorAll:()=>[],addEventListener(){},createElement:()=>({click(){}})},window:{scrollTo(){},addEventListener(){}},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},console,clearTimeout(){},setTimeout(){},Blob:class{constructor(parts){captured=parts.join('')}},URL:{createObjectURL:()=>'',revokeObjectURL(){}}};
vm.createContext(ctx);
for(const file of ['curriculum.js','technique.js','study.js','theory.js','microphone.js','repertoire.js','course-player.js','rhythm.js','sync.js','adaptive.js','improvisation.js','song-library.js','studio-tools.js','recording.js','free-library.js'])vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),ctx);
vm.runInContext('courseMountPlayer=()=>{}',ctx);
vm.runInContext(inline.slice(0,inline.lastIndexOf(" document.addEventListener('click'")),ctx);
const lessons=vm.runInContext('all.map(l=>l.id)',ctx);
for(const id of lessons){ctx.id=id;vm.runInContext('coursePage(courses.find(c=>c.lessons.some(l=>l.id===id)),all.find(l=>l.id===id))',ctx);assert(el('#content').innerHTML.includes('Wie lief die Übung?'),id);assert(el('#content').innerHTML.includes('id="repSheet"'),id);assert(el('#content').innerHTML.includes('id="courseLegacy" hidden'),id);assert(el('#score').innerHTML.includes('<svg'),id);assert(!el('#score').innerHTML.includes('NaN'),id);vm.runInContext('exportXML()',ctx);assert(captured.includes('<score-partwise')&&captured.includes('</score-partwise>'),id);assert(!captured.includes('undefined'),id);assert(captured.includes('<fret>'),id);}
vm.runInContext('home()',ctx);assert(el('#content').innerHTML.includes('79 Lektionen'));assert(el('#content').innerHTML.includes('data-page="courses"'));
vm.runInContext('gsCoursesPage()',ctx);assert(el('#content').innerHTML.includes('Akustischer Blues'));assert(el('#content').innerHTML.includes('Lernweg einstellen'));
vm.runInContext('gsPracticePage()',ctx);for(const id of ['plan','flow','trainer','rhythm','ear','exam','improv','mastery','skills'])assert(el('#content').innerHTML.includes('data-page="'+id+'"'));
vm.runInContext("page='library';gsFreePage()",ctx);assert(el('content').innerHTML.includes('70 kurze Übungsstücke'));assert(el('gsFreeList').innerHTML.includes('70 von 70'));vm.runInContext("gsFreeFilters.genre='blues';gsFreeList()",ctx);assert(el('gsFreeList').innerHTML.includes('10 von 70'));vm.runInContext("gsFreeFilters.genre='all';gsFreeSavePractice(gsFreeCatalog[0],'solid',12);gsFreeDrawProgress()",ctx);assert(el('gsFreeList').innerHTML.includes('1 sicher gespielt'));
vm.runInContext('studyPlanPage()',ctx);assert(el('#content').innerHTML.includes('Deine heutige Einheit'));assert(el('#content').innerHTML.includes('Fällige Wiederholungen'));
vm.runInContext('theoryPage()',ctx);assert(el('#content').innerHTML.includes('Tonartenwechsel: C und G'));
vm.runInContext('microphonePage()',ctx);assert(el('#content').innerHTML.includes('Mikrofon starten'));vm.runInContext("micPrefs.mode='practice';micNewSession();micRenderPage()",ctx);assert(el('#content').innerHTML.includes('Mitspieltrainer'));
vm.runInContext('rhythmPage()',ctx);assert(el('#content').innerHTML.includes('Rhythmustrainer'));assert(el('#content').innerHTML.includes('data-rhythm-slot'));
vm.runInContext('gsSyncPage()',ctx);assert(el('#content').innerHTML.includes('Geräte synchronisieren'));
for(const m of ['find','name','stringFind','allNotes','octave','interval','chordQuiz','scaleQuiz']){ctx.m=m;vm.runInContext("trainPrefs.mode=m;trainPrefs.position='basic';trainPage()",ctx);assert(el('#trainTabs').innerHTML.includes(m));assert(el('#trainBoard').innerHTML.includes('fret-cell'));assert(vm.runInContext('!!trainQuestion',ctx),m)}
vm.runInContext(`
trainSound=()=>{};trainPrefs.mode='name';trainPrefs.position='basic';trainNew();
const expected=trainQuestion.pc;trainAnswer((expected+1)%12);trainAnswer(expected);
if(Object.values(gsSkillData()).length!==1||Object.values(gsSkillData())[0].correct!==0)throw Error('wrong first attempt counted only once');
trainNew();trainAnswer(trainQuestion.pc);
if(Object.values(gsSkillData()).length!==2)throw Error('second question counted');
for(const m of ['stringFind','octave','interval','allNotes','chordQuiz','scaleQuiz']){
 trainPrefs.mode=m;trainNew();const q=trainQuestion;
 const candidates=trainAllPositions();
 const positions=m==='stringFind'?[candidates.find(x=>x.s===q.s&&x.pc===q.pc)]:m==='allNotes'?q.positions.map(k=>candidates.find(x=>gsPosKey(x)===k)):m==='chordQuiz'||m==='scaleQuiz'?q.tones.map(pc=>candidates.find(x=>x.pc===pc)):[candidates.find(x=>gsPosKey(x)===q.positions[0])];
 for(const p of positions)trainClick({dataset:{trainS:p.s,trainF:p.f,trainPc:p.pc,trainMidi:p.midi}});
 if(!trainSolved)throw Error('not solved: '+m);
}
if(Object.values(gsSkillData()).length!==8)throw Error('one result each');
`,ctx);
vm.runInContext('gsSkillPage()',ctx);assert(el('#content').innerHTML.includes('Adaptives Training'));
vm.runInContext('impPage()',ctx);assert(el('#content').innerHTML.includes('Improvisationsstudio'));assert(el('impMeasures').innerHTML.includes('Takt 12'));assert(el('impBoard').innerHTML.includes('data-imp-midi'));
vm.runInContext('gsEarPage()',ctx);assert(el('#content').innerHTML.includes('Gehörbildung'));vm.runInContext('gsMasterPage()',ctx);assert(el('#content').innerHTML.includes('Griffbrett-Meisterschaft'));vm.runInContext('gsRecPage()',ctx);assert(el('#content').innerHTML.includes('Aufnahmestudio'));assert(vm.runInContext('gsSongRemoteMarkup().includes("Private Songbibliothek")',ctx));
console.log('PASS: all '+lessons.length+' lesson pages render score markup and export MusicXML; home, study plan and theory links render');
