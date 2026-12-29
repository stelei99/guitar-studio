const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const els=new Map(),storageMap=new Map(),element=id=>{if(!els.has(id))els.set(id,{innerHTML:'',value:'',checked:false});return els.get(id)};
const ctx={document:{addEventListener(){},querySelector(){return null}},window:{},page:'theory',courses:[{id:'theory',lessons:[{id:'t1',name:'A-Moll-Pentatonik'}]}],guitarTypes:{classical:{default:19,label:'Klassisch'},acoustic:{default:20,label:'Akustik'},electric:{default:24,label:'Elektrisch'}},storage:{get:(k,d)=>storageMap.has(k)?storageMap.get(k):d,set:(k,v)=>storageMap.set(k,v)},$:element,esc:s=>String(s).replace(/[&<>"]/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[x])),console};
vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(__dirname,'../theory.js'),'utf8'),ctx);
const evaluate=code=>vm.runInContext(code,ctx);
const mod=n=>((n%12)+12)%12,tuning=[40,45,50,55,59,64];
const pitches={C:0,Cis:1,Des:1,D:2,Dis:3,Es:3,E:4,Eis:5,F:5,Fis:6,Ges:6,G:7,Gis:8,As:8,A:9,Ais:10,B:10,H:11};
for(let i=0;i<12;i++){
 const major=evaluate('thKey('+i+')'),minor=evaluate('thKey('+i+',true)');
 assert.equal(major.root,mod(i*7));assert.equal(minor.root,mod(major.root+9));assert.equal(major.signatureNotes.length,Math.abs(major.signature));
 for(const k of [major,minor]){assert.deepEqual(Array.from(k.names.map(n=>pitches[n])),Array.from(k.formula.map(f=>mod(k.root+f))));ctx.key=k;for(const seventh of [false,true]){const chords=evaluate('thChords(key,'+seventh+')');assert.equal(chords.length,7);assert(chords.every(c=>c.names.length===(seventh?4:3)&&c.names.every((n,i)=>pitches[n]===c.tones[i])));}}
 for(let shape=0;shape<5;shape++){const frets=evaluate('thCagedGrip('+major.root+','+shape+',19)');assert(frets.every(f=>f<=19));const tones=new Set(frets.map((f,s)=>f<0?null:mod(tuning[s]+f-major.root)).filter(x=>x!==null));assert.deepEqual([...tones].sort((a,b)=>a-b),[0,4,7]);}
 for(let box=0;box<5;box++)for(const max of [19,20,24]){const frets=evaluate('thPentGrip('+minor.root+','+box+','+max+')');assert(frets.every(pair=>pair.length===2&&pair.every(f=>f>=0&&f<=max)));assert(frets.every((pair,s)=>pair.every(f=>[0,3,5,7,10].includes(mod(tuning[s]+f-minor.root)))));}
}
assert.equal(evaluate('thChords(thKey(0))[6].name'),'Hdim');assert.equal(evaluate('thChords(thKey(0,true))[4].name'),'Em');assert.equal(evaluate('thChords(thKey(0),true)[4].name'),'G7');
assert.equal(evaluate('thChords(thKey(0),true)[6].name'),'Hm7♭5');
for(const view of ['scale','chords','caged','pent','intervals','quiz','ear']){storageMap.set('theoryPrefs',{view,index:6,minor:true});evaluate('theoryPage()');assert(element('#content').innerHTML.includes('Quintenzirkel'));assert.equal((element('#content').innerHTML.match(/data-th-key=/g)||[]).length,24);}
for(let i=0;i<50;i++){evaluate('thQuizNew()');let q=evaluate('thQuiz');assert(q.choices.includes(q.answer));assert.equal(new Set(q.choices).size,4);}
for(let i=0;i<50;i++){evaluate('thEarNew()');let q=evaluate('thEar');assert(q.choices.includes(q.answer));assert.equal(new Set(q.choices).size,4);}
console.log('PASS: 12 circle sectors + relative minors, all diatonic spellings and chords, 60 CAGED grips, 180 pentatonic boxes, all views, quiz');
