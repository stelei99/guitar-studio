const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),{webcrypto}=require('node:crypto'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../sync.js'),'utf8'),remote={},applied=new Set();
let offline=false,failAfterCommit=false,skillsEnabled=false,legacyEnabled=false;
function device(){
 const store=new Map(),localStorage={get length(){return store.size},key:i=>[...store.keys()][i],getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)};
 const ctx={localStorage,crypto:webcrypto,URL,AbortController,document:{getElementById:()=>null,querySelectorAll:()=>[],addEventListener(){}},window:{addEventListener(){}},setTimeout,clearTimeout,setInterval,done:[],all:[],current:null,page:'trainer',progress(){},home(){},studyPreferences:x=>x,fetch:async(url,options)=>{
  assert.equal(url,'https://praim.example/api/v1/sync');assert.equal(options.redirect,'error');assert.equal(options.credentials,'omit');if(offline)throw Error('Failed to fetch');
  const ops=JSON.parse(options.body).ops;if(!skillsEnabled)assert(!ops.some(op=>op.key.startsWith('skill:')),'old server receives no training records');
  for(const op of ops)if(!applied.has(op.id)){applied.add(op.id);if((!op.seed&&!op.key.startsWith('history:'))||!Object.hasOwn(remote,op.key))remote[op.key]=op.value}
  if(failAfterCommit){failAfterCommit=false;throw Error('Failed to fetch')}
  return {ok:true,json:async()=>JSON.parse(JSON.stringify({records:remote,ack:ops.map(o=>o.id),features:[...(skillsEnabled?['skills-v1']:[]),...(legacyEnabled?['legacy-ids','ear-v1']:[])]}))}
 }};
 vm.createContext(ctx);vm.runInContext(src,ctx);vm.runInContext(fs.readFileSync(path.join(__dirname,'../adaptive.js'),'utf8'),ctx);
 const run=code=>vm.runInContext(code,ctx);
 const set=(key,value)=>{ctx.k=key;ctx.v=value;run("constOld = gsRawGet(k,null); gsRawSet(k,v); gsSyncTrack(k,constOld,v)")};
 // In strict mode assign an existing global.
 ctx.constOld=null;
 return {run,set,read:key=>JSON.parse(store.get('gs-'+key)||'null'),store};
}
(async()=>{
 const a=device(),b=device();
 a.run("gsRawSet('done',['g01']);gsRawSet('studyHistory',[{id:'g01',date:'2026-12-30',minutes:10,rating:'solid'}]);gsSyncSeed();gsRawSet('sync-config',{endpoint:'https://praim.example/api',token:'x'.repeat(48)})");
 await a.run('gsSyncRun()');assert.deepEqual(a.read('done'),['g01']);assert.equal(a.run('gsSyncPending().length'),0);
 b.run("gsRawSet('done',['g02']);gsSyncSeed();gsRawSet('sync-config',{endpoint:'https://praim.example/api',token:'x'.repeat(48)})");
 await b.run('gsSyncRun()');assert.deepEqual(b.read('done').sort(),['g01','g02']);assert.equal(b.read('studyHistory').length,1);
 offline=true;a.set('done',[]);a.set('visited',['g03']);await a.run('gsSyncRun()');assert.equal(a.run('gsSyncPending().length'),2);assert.deepEqual(a.read('done'),[]);
 offline=false;b.set('done',['g01','g02','g04']);await b.run('gsSyncRun()');
 failAfterCommit=true;await a.run('gsSyncRun()');assert.equal(a.run('gsSyncPending().length'),2);
 await a.run('gsSyncRun()');assert.deepEqual(a.read('done').sort(),['g02','g04']);assert.equal(a.run('gsSyncPending().length'),0);await b.run('gsSyncRun()');assert.deepEqual(b.read('done').sort(),['g02','g04']);assert.deepEqual(b.read('visited'),['g01','g02','g03']);
 const day={id:'g04',date:'2026-12-30',minutes:15,rating:'solid'};
 a.set('studyHistory',[...a.read('studyHistory'),{...day,syncId:'a-session'}]);b.set('studyHistory',[...b.read('studyHistory'),{...day,syncId:'b-session'}]);await a.run('gsSyncRun()');await b.run('gsSyncRun()');await a.run('gsSyncRun()');assert.equal(a.read('studyHistory').length,3);
 a.run("gsSkillAdd({mode:'name',pc:4,s:1,f:0,correct:1})");
 await a.run('gsSyncRun()');assert.equal(Object.keys(remote).filter(k=>k.startsWith('skill:')).length,0);
 skillsEnabled=true;await a.run('gsSyncRun()');assert.equal(Object.keys(remote).filter(k=>k.startsWith('skill:')).length,1);await b.run('gsSyncRun()');assert.equal(Object.keys(b.read('skills')).length,1);
 b.run("gsSkillAdd({mode:'octave',pc:4,s:1,f:0,correct:0})");offline=true;await b.run('gsSyncRun()');assert.equal(Object.keys(b.read('skills')).length,2);offline=false;await b.run('gsSyncRun()');await a.run('gsSyncRun()');assert.equal(Object.keys(a.read('skills')).length,2);
 a.set('done',[...a.read('done'),'b1']);await a.run('gsSyncRun()');assert(a.read('done').includes('b1'));assert(!Object.hasOwn(remote,'done:b1'));
 legacyEnabled=true;await a.run('gsSyncRun()');assert.equal(remote['done:b1'],true);await b.run('gsSyncRun()');assert(b.read('done').includes('b1'));
 a.run("gsSkillAdd({mode:'earMelody',correct:1})");await a.run('gsSyncRun()');await b.run('gsSyncRun()');assert(Object.values(b.read('skills')).some(x=>x.mode==='earMelody'));
 assert.throws(()=>a.run("gsSyncEndpoint('http://praim.example')"));assert.throws(()=>a.run("gsSyncEndpoint('https://user:pass@praim.example')"));
 console.log('PASS: two devices, initial merge, offline completion undo, offline visits, idempotent retry, distinct practice sessions, legacy server compatibility, offline training sync, HTTPS-only endpoint');
})().catch(e=>{console.error(e);process.exitCode=1});
