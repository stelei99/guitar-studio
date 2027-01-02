const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.join(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8'),inline=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)][0][1],els=new Map(),storageMap=new Map(),listeners={};
function element(id){
 if(!els.has(id)){const classes=new Set();els.set(id,{id,attrs:{},innerHTML:'',textContent:'',inert:false,classList:{contains:x=>classes.has(x),toggle:(x,v)=>{const enabled=v===undefined?!classes.has(x):v;enabled?classes.add(x):classes.delete(x);return enabled}},setAttribute(k,v){this.attrs[k]=v},removeAttribute(k){delete this.attrs[k]},focus(){ctx.document.activeElement=this},querySelectorAll(){return []},style:{}})}
 return els.get(id)
}
const ctx={document:{body:element('body'),querySelector:element,getElementById:element,querySelectorAll:()=>[],addEventListener:(k,v)=>listeners[k]=v},window:{matchMedia:()=>({addEventListener(){}})},storage:{get:(k,d)=>storageMap.has(k)?storageMap.get(k):d,set:(k,v)=>storageMap.set(k,v)},courses:[{id:'beginner',icon:'♪',name:'Grundkurs'}],page:'home',progress(){},console};
vm.createContext(ctx);
vm.runInContext('const $=s=>document.querySelector(s);'+inline.slice(inline.indexOf('const gsQuickPages='),inline.indexOf('function go(')),ctx);
vm.runInContext('gsInitShell();renderNav()',ctx);
for(const id of ['home','courses','practice','repertoire','plan','exam','sync','beginner','library','flow','trainer','mastery','ear','rhythm','improv','skills','chords','theory','mic','recordings','tools','settings'])assert(element('#nav').innerHTML.includes('data-page="'+id+'"'),id);
assert(element('#nav').innerHTML.includes('Quintenzirkel'));assert.equal((element('#nav').innerHTML.match(/class="gs-nav-group"/g)||[]).length,5);
assert(element('#gsMobileNav').innerHTML.includes('data-page="courses"'));assert(element('#gsMobileNav').innerHTML.includes('data-page="practice"'));assert(element('#nav').innerHTML.includes('data-page="trainer"'));
assert.equal((element('#gsMobileNav').innerHTML.match(/<button\b/g)||[]).length,5,'mobile nav must fit one row of five buttons');
assert(!element('#gsMobileNav').innerHTML.includes('data-page="chords"'));
assert(element('#nav').innerHTML.includes('data-page="chords"'));
assert(html.includes("['chords','♯','Akkorde']"),'chord library remains a home shortcut');
assert(element('#gsMobileNav').innerHTML.includes('aria-current="page"'));
assert(vm.runInContext("gsNavSection('flow')==='practice'&&gsNavSection('beginner')==='courses'&&gsNavSection('library')==='repertoire'",ctx));
assert(vm.runInContext("gsNavGroups('quintenzirkel').includes('data-page=\"theory\"')&&!gsNavGroups('quintenzirkel').includes('data-page=\"trainer\"')",ctx));
assert(vm.runInContext("gsNavGroups('nicht-vorhanden').includes('Keine passende Funktion')",ctx));
element('#gsMore').onclick();assert(ctx.document.body.classList.contains('gs-menu-open'));assert.equal(element('#gsMore').attrs['aria-expanded'],'true');assert.equal(element('#content').inert,true);assert.equal(ctx.document.activeElement,element('#gsMenuClose'));
let prevented=false;listeners.keydown({key:'Escape',preventDefault(){prevented=true}});assert(prevented);assert(!ctx.document.body.classList.contains('gs-menu-open'));assert(!element('#content').inert);assert.equal(ctx.document.activeElement,element('#gsMore'));
element('#gsWide').onclick();assert(ctx.document.body.classList.contains('gs-wide'));assert.equal(storageMap.get('gs-wide'),true);element('#gsWide').onclick();assert(!ctx.document.body.classList.contains('gs-wide'));
const rep=fs.readFileSync(path.join(root,'repertoire.js'),'utf8'),player=rep.slice(rep.indexOf('function repPlayerMarkup'),rep.indexOf('async function repPage'));
assert(player.indexOf('id="repPlay"')<player.indexOf('id="repViewport"'));assert(player.indexOf('id="repViewport"')<player.indexOf('id="repFretSection"'));
assert(player.includes('class="gs-transport"'));assert(player.indexOf('id="repFlow"')<player.indexOf('class="gs-player-options"'));assert.equal((player.match(/id="repFlow"/g)||[]).length,1);assert(player.includes('class="gs-player-options"'));
assert(inline.includes('storage.set(\'done\',done);progress();gsRefreshCourseMarkers()'));assert(!inline.includes("storage.set('done',done);stop();progress();coursePage(c,current)"));
assert(html.includes('tabindex="-1"'));assert(fs.readFileSync(path.join(root,'sw.js'),'utf8').includes('./ergonomics.css'));
const css=fs.readFileSync(path.join(root,'ergonomics.css'),'utf8'),navRule=css.match(/#gsMobileNav\{display:grid;[^}]+\}/)?.[0]||'';
assert(navRule.includes('position:fixed;inset:auto 0 0;margin:0;'),'mobile nav must override the generic nav bottom margin');
assert(navRule.includes('safe-area-inset-bottom'),'safe-area inset is retained');
console.log('PASS grouped navigation, touch menu, Escape and focus restoration, focus preference, score-first transport, non-restarting completion, offline stylesheet');
