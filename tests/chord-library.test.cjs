const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.join(__dirname,'..'),ctx=vm.createContext({console,esc:s=>String(s)});
for(const f of ['smart-fingering.js','chord-library.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx);
const res=vm.runInContext(`(()=>{let combinations=0,variants=0,empty=[];for(let root=0;root<12;root++)for(const type of clTypes){
 const rows=clGenerate(root,type.id,19);if(!rows.length)empty.push([root,type.id]);combinations++;variants+=rows.length;
 for(const v of rows){const pcs=new Set(v.f.flatMap((f,i)=>f<0?[]:[clMod(clTuning[i]+f-root)]));
 if(type.required.some(n=>!pcs.has(clMod(n)))||[...pcs].some(n=>!type.formula.map(clMod).includes(n)))throw Error('wrong chord tone '+root+type.id);
 if(v.f.length!==6||v.g.length!==6||v.f.some((f,i)=>f<-1||f>19||!Number.isInteger(f)||f>0&&(v.g[i]<1||v.g[i]>4)))throw Error('invalid fingering');
 if(clMod(Math.min(...v.notes.map(n=>n.m)))!==v.bass)throw Error('wrong bass');
 if(new Set(v.notes.map(n=>n.row)).size!==v.notes.length)throw Error('string duplication');
 }
 const labels=clSpell(root,type);if(labels.length!==type.formula.length||labels.some(x=>x.includes('undefined')))throw Error('bad note spelling');
 }return JSON.stringify({combinations,variants,empty});})()`,ctx);
const result=JSON.parse(res);assert.equal(result.combinations,288);assert.deepEqual(result.empty,[]);
const get=s=>JSON.parse(vm.runInContext('JSON.stringify('+s+')',ctx));
assert.deepEqual(get(`['C/E','Am7','Fis','Desmaj7','B','H','Bb','As','Esus4','C-Dur','D-Moll','G7b9','F#dim7'].map(clParse)`),[
 {root:0,type:'major',bass:'4'},{root:9,type:'m7',bass:'any'},{root:6,type:'major',bass:'any'},{root:1,type:'maj7',bass:'any'},{root:10,type:'major',bass:'any'},{root:11,type:'major',bass:'any'},{root:10,type:'major',bass:'any'},{root:8,type:'major',bass:'any'},{root:4,type:'sus4',bass:'any'},{root:0,type:'major',bass:'any'},{root:2,type:'minor',bass:'any'},{root:7,type:'7b9',bass:'any'},{root:6,type:'dim7',bass:'any'}]);
assert.deepEqual(get(`clSpell(10,clType('major'))`),['B','D','F']);
assert.deepEqual(get(`clSpell(6,clType('maj7'))`),['Fis','Ais','Cis','Eis']);
assert(vm.runInContext(`clGenerate(0,'major').filter(v=>clMatch(v,'open','4','first')).every(v=>v.open&&v.bass===4&&v.high<=5)`,ctx));
assert(vm.runInContext(`clDiagram(clGenerate(0,'major')[0],0,clType('major')).includes('<svg')`,ctx));
// Exercise page controller, search, filters, favorites and the existing audio/board actions.
const ui=vm.runInContext(`(()=>{
 const nodes=new Map();
 for(const id of ['content','clRoot','clType','clSearchFeedback','clQuery','clFind','clStyle','clPosition','clBass','clFavFilter','clFilterToggle','clAdvanced','clReset','clFavList','clMore','clDetail','clCount','clGrid','clFavorite','clPlay','clArp','clStop','clBoard'])nodes.set(id,{value:'',hidden:false,attrs:{},setAttribute(k,v){this.attrs[k]=v},classList:{toggle(){}},querySelectorAll(){return []}});
 globalThis.document={getElementById:id=>nodes.get(id)};
 globalThis.storage={data:{},get(k,d){return this.data[k]??d},set(k,v){this.data[k]=v}};
 globalThis.fretCount=19;globalThis.stop=()=>{};
 clPage();if(!nodes.get('clDetail').innerHTML.includes('Akkord'))throw Error('page');
 if(!nodes.get('clAdvanced').hidden||!nodes.get('clSearchFeedback').hidden)throw Error('search not compact');
 nodes.get('clFilterToggle').onclick();if(nodes.get('clAdvanced').hidden||nodes.get('clFilterToggle').attrs['aria-expanded']!=='true')throw Error('filter expansion');
 nodes.get('clFilterToggle').onclick();if(!nodes.get('clAdvanced').hidden)throw Error('filter collapse');
 nodes.get('clQuery').value='C/E';nodes.get('clFind').onclick();
 if(clState.bass!=='4'||!clRows.length||clRows.some(v=>v.bass!==4)||!nodes.get('clFilterToggle').textContent.includes('(1)'))throw Error('search inversion / active filter');
 nodes.get('clFavorite').onclick();if(clFavorites().length!==1)throw Error('favorite save');
 nodes.get('clFavFilter').onclick();if(clRows.length!==1)throw Error('favorite filter');
 nodes.get('clReset').onclick();if(clState.bass!=='any'||clState.onlyFav)throw Error('filter reset');
 nodes.get('clQuery').value='F#m7';nodes.get('clFind').onclick();
 if(clState.root!==6||clState.type!=='m7'||!clRows.length)throw Error('root/type');
 nodes.get('clStyle').onchange({target:{value:'barre'}});if(clRows.some(v=>!v.barre))throw Error('barre filter');
 return true;
})()`,ctx);assert(ui);
const html=fs.readFileSync(path.join(root,'index.html'),'utf8'),sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
for(const f of ['chord-library.js','chord-library.css'])assert(html.includes(f)&&sw.includes(f));
assert(html.includes("if(typeof clPage==='function'){clPage();return;}"));
console.log('PASS '+result.combinations+' chord types/roots, '+result.variants+' pitch-verified voicings, German search/spelling, inversion and position filters, diagrams and cache.');
