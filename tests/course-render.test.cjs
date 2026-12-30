const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.join(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8'),inline=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)][0][1],els=new Map(),storage=new Map();let captured='';
const el=id=>{if(!els.has(id))els.set(id,{innerHTML:'',textContent:'',value:'',checked:false,style:{},dataset:{},click(){}});return els.get(id)};
const ctx={document:{querySelector:el,getElementById:el,querySelectorAll:()=>[],addEventListener(){},createElement:()=>({click(){}})},window:{scrollTo(){},addEventListener(){}},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},console,clearTimeout(){},setTimeout(){},Blob:class{constructor(parts){captured=parts.join('')}},URL:{createObjectURL:()=>'',revokeObjectURL(){}}};
vm.createContext(ctx);
for(const file of ['curriculum.js','study.js','theory.js','microphone.js','repertoire.js','course-player.js','rhythm.js','sync.js'])vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),ctx);
vm.runInContext('courseMountPlayer=()=>{}',ctx);
vm.runInContext(inline.slice(0,inline.lastIndexOf(" document.addEventListener('click'")),ctx);
const lessons=vm.runInContext('all.map(l=>l.id)',ctx);
for(const id of lessons){ctx.id=id;vm.runInContext('coursePage(courses.find(c=>c.lessons.some(l=>l.id===id)),all.find(l=>l.id===id))',ctx);assert(el('#content').innerHTML.includes('Wie lief die Übung?'),id);assert(el('#content').innerHTML.includes('id="repSheet"'),id);assert(el('#content').innerHTML.includes('id="courseLegacy" hidden'),id);assert(el('#score').innerHTML.includes('<svg'),id);assert(!el('#score').innerHTML.includes('NaN'),id);vm.runInContext('exportXML()',ctx);assert(captured.includes('<score-partwise')&&captured.includes('</score-partwise>'),id);assert(!captured.includes('undefined'),id);assert(captured.includes('<fret>'),id);}
vm.runInContext('home()',ctx);assert(el('#content').innerHTML.includes('67 Lektionen'));
vm.runInContext('studyPlanPage()',ctx);assert(el('#content').innerHTML.includes('Deine heutige Einheit'));assert(el('#content').innerHTML.includes('Fällige Wiederholungen'));
vm.runInContext('theoryPage()',ctx);assert(el('#content').innerHTML.includes('Tonartenwechsel: C und G'));
vm.runInContext('microphonePage()',ctx);assert(el('#content').innerHTML.includes('Mikrofon starten'));vm.runInContext("micPrefs.mode='practice';micNewSession();micRenderPage()",ctx);assert(el('#content').innerHTML.includes('Mitspieltrainer'));
vm.runInContext('rhythmPage()',ctx);assert(el('#content').innerHTML.includes('Rhythmustrainer'));assert(el('#content').innerHTML.includes('data-rhythm-slot'));
vm.runInContext('gsSyncPage()',ctx);assert(el('#content').innerHTML.includes('Geräte synchronisieren'));
console.log('PASS: all '+lessons.length+' lesson pages render score markup and export MusicXML; home, study plan and theory links render');
