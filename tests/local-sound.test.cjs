const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.join(__dirname,'..'),ctx=vm.createContext({console,Blob,Uint8Array});
vm.runInContext(fs.readFileSync(path.join(root,'local-sound.js'),'utf8'),ctx);
(async()=>{
 assert.equal(await vm.runInContext('gsLocalFontGet()',ctx),null);
 ctx.file=new Blob([Buffer.from('RIFF0000sfbk'),new Uint8Array(32)]);ctx.file.name='My local GM.sf2';
 const result=await vm.runInContext('gsLocalFontChoose(file)',ctx);
 assert.equal(result.value.name,'My local GM.sf2');assert.equal(result.persistent,false);
 assert.equal((await vm.runInContext('gsLocalFontGet()',ctx)).blob,ctx.file);
 ctx.bad=new Blob(['invalid content']);
 await assert.rejects(vm.runInContext('gsLocalFontChoose(bad)',ctx),/SF2/);
 assert.equal((await vm.runInContext('gsLocalFontGet()',ctx)).blob,ctx.file);
 await vm.runInContext('gsLocalFontSet(null)',ctx);assert.equal(await vm.runInContext('gsLocalFontGet()',ctx),null);
 assert(vm.runInContext('gsLocalSoundMarkup()',ctx).includes('Standardklang'));
 for(const f of ['index.html','sw.js'])assert(fs.readFileSync(path.join(root,f),'utf8').includes('local-sound.js?v=410'));
 const js=fs.readFileSync(path.join(root,'local-sound.js'),'utf8');assert(!/\bfetch\s*\(/.test(js));
 console.log('PASS local SoundFont validation, memory-only fallback, reset, no network transfer, PWA assets.');
})().catch(e=>{console.error(e);process.exitCode=1;});
