const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.join(__dirname,'..'),engine=require(path.join(root,'vendor/alphaTab.min.js')),ctx={document:{addEventListener(){}},engine};
vm.createContext(ctx);
for(const file of ['course-player.js','free-library.js'])vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),ctx);
const pieces=vm.runInContext('gsFreeCatalog',ctx);
assert.equal(pieces.length,70);
assert.equal(new Set(pieces.map(p=>p.id)).size,70);
assert.deepEqual(Object.fromEntries(['classical','blues','fingerstyle','folk','rock'].map(x=>[x,pieces.filter(p=>p.genre===x).length])),{classical:30,blues:10,fingerstyle:10,folk:10,rock:10});
assert.equal(pieces.filter(p=>p.level===1).length,35);
assert.equal(pieces.filter(p=>p.kind==='historical').length,2);
assert.equal(new Set(pieces.map(p=>JSON.stringify(p.bars.map(b=>b.map(e=>[e.duration,e.notes.map(n=>[n.s,n.f])]))))).size,70,'distinct notation');
for(const p of pieces){
 assert(p.bars.length>=8);assert.match(p.id,/^q\d{2}$/);
 ctx.p=p;const score=vm.runInContext('courseBuildScore(p,p.genre,engine,p.program)',ctx);
 assert.equal(score.artist,p.artist);assert.equal(score.masterBars.length,p.bars.length);assert.equal(score.tempo,p.bpm);
 for(let i=0;i<p.bars.length;i++){
  const bar=p.bars[i],beats=score.tracks[0].staves[0].bars[i].voices[0].beats;
  assert.equal(bar.reduce((n,e)=>n+e.duration,0),4,p.id+' bar '+i);
  assert.equal(beats.length,bar.length);
  for(let j=0;j<bar.length;j++){const e=bar[j];assert.equal(new Set(e.notes.map(n=>n.s)).size,e.notes.length);assert(e.notes.every(n=>n.s>=1&&n.s<=6&&n.f>=0&&n.f<=12&&n.l>=0&&n.l<=4));assert.equal(beats[j].playbackDuration,960*e.duration);assert.equal(beats[j].notes.length,e.notes.length)}
 }
 const midi=new engine.midi.MidiFile(),generator=new engine.midi.MidiFileGenerator(score,new engine.Settings(),new engine.midi.AlphaSynthMidiFileHandler(midi));generator.generate();
 assert(midi.tracks.length>0);
}
assert(vm.runInContext('gsFreeMatches(gsFreeCatalog[0],{genre:"classical",level:"1",status:"new",query:"sor"},{})',ctx));
assert(!vm.runInContext('gsFreeMatches(gsFreeCatalog[0],{genre:"rock",level:"all",status:"all",query:""},{})',ctx));
assert(vm.runInContext('gsFreeMatches(gsFreeCatalog[0],{genre:"all",level:"all",status:"solid",query:""},{q01:{rating:"solid"}})',ctx));
console.log('PASS: 70 unique playable scores, distribution, complete bars, valid string positions, MIDI generation, filters');
