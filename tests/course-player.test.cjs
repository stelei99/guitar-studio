const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.join(__dirname,'..'),engine=require(path.join(root,'vendor/alphaTab.min.js')),html=fs.readFileSync(path.join(root,'index.html'),'utf8'),inline=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)][0][1];
const ctx={document:{querySelector(){},addEventListener(){}},window:{},engine};vm.createContext(ctx);
for(const file of ['curriculum.js','technique.js','course-player.js','repertoire.js'])vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),ctx);
vm.runInContext(inline.slice(0,inline.indexOf('const all=courses.flatMap')),ctx);
const courses=vm.runInContext('courses',ctx),built=new Map();let counts={lessons:0,bars:0,notes:0};
for(const course of courses)for(const lesson of course.lessons){
 Object.assign(ctx,{lesson,courseId:course.id});const score=vm.runInContext('courseBuildScore(lesson,courseId,engine)',ctx),staff=score.tracks[0].staves[0];
 assert.equal(score.tempo,lesson.bpm,lesson.id);assert.equal(score.masterBars.length,lesson.bars.length,lesson.id);assert.deepEqual(Array.from(staff.tuning),[64,59,55,50,45,40]);assert.equal(staff.displayTranspositionPitch,-12);
 for(let i=0;i<lesson.bars.length;i++){
  const bar=staff.bars[i],events=lesson.bars[i].map(raw=>typeof raw?.duration==='number'?raw:{duration:1,notes:Array.isArray(raw)?raw:[raw]});assert.equal(bar.voices[0].beats.length,events.length,lesson.id);
  let dur=0;for(let j=0;j<events.length;j++){const e=events[j],beat=bar.voices[0].beats[j];assert.equal(beat.playbackDuration,e.duration*960,lesson.id+' duration');assert.equal(beat.notes.length,e.notes.length,lesson.id);assert.equal(beat.isRest,!e.notes.length,lesson.id);dur+=beat.playbackDuration;
   for(let k=0;k<e.notes.length;k++){const n=beat.notes[k],s=e.notes[k];assert.equal(n.string,7-s.s,lesson.id);assert.equal(n.fret,s.f,lesson.id);assert.equal(n.realValue,s.m,lesson.id);counts.notes++}
  }assert.equal(dur,3840,lesson.id);counts.bars++;
 }
 const midi=new engine.midi.MidiFile(),generator=new engine.midi.MidiFileGenerator(score,new engine.Settings(),new engine.midi.AlphaSynthMidiFileHandler(midi));generator.generate();
 assert(generator.tickLookup.getMasterBar(score.masterBars[0]).end>0,lesson.id);assert(midi.tracks.length>0,lesson.id);counts.lessons++;built.set(lesson.id,{score,staff,midi,generator});
}
const getBeat=(id,b,i)=>built.get(id).staff.bars[b].voices[0].beats[i];
assert(getBeat('c08',0,0).notes[0].isHammerPullOrigin);assert(getBeat('c08',0,1).notes[0].isHammerPullDestination);
assert.equal(getBeat('e10',1,0).notes[0].slideOutType,engine.model.SlideOutType.Shift);assert(getBeat('e10',1,0).notes[0].slideTarget);
assert(getBeat('e08',0,1).notes[0].hasBend);assert.equal(getBeat('e08',0,1).notes[0].maxBendPoint.value,4);
assert.equal(getBeat('e09',0,0).notes[0].vibrato,engine.model.VibratoType.Slight);
assert.equal(getBeat('f10',0,0).notes[0].harmonicType,engine.model.HarmonicType.Natural);
assert(getBeat('e03',0,0).isPalmMute);
assert.equal(built.get('b06').score.masterBars[0].tripletFeel,engine.model.TripletFeel.Triplet8th);
const b06=courses.find(c=>c.id==='blues').lessons.find(l=>l.id==='b06');ctx.b06=b06;const straight=vm.runInContext('courseBuildScore(b06,"blues",engine,25,{shuffle:false})',ctx);assert.equal(straight.masterBars[0].tripletFeel,engine.model.TripletFeel.NoTripletFeel);
assert.equal(counts.lessons,79);assert.equal(counts.bars,208);assert(counts.notes>899);
const markup=vm.runInContext('repPlayerMarkup()',ctx);for(const id of ['repPlay','repFretBoard','repTrainBegin','repFrom','repCountIn','repPassSave','repSheet'])assert(markup.includes('id="'+id+'"'));
console.log('PASS: '+counts.lessons+' actual alphaTab scores with MIDI generation, '+counts.bars+' bars and '+counts.notes+' exact pitches/frets; technique annotations, shared UI and shuffle switch');
