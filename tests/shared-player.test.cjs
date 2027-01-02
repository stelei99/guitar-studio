const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.join(__dirname,'..'),engine=require(path.join(root,'vendor/alphaTab.min.js')),els=new Map(),storage=new Map();let instances=[];
const el=id=>{if(!els.has(id))els.set(id,{textContent:'',innerHTML:'',value:'',checked:false,hidden:false,disabled:false,style:{setProperty(){}},dataset:{},closest(){return el(id+'-label')},querySelectorAll(){return []}});return els.get(id)};
class Emitter{constructor(){this.fn=[]}on(f){this.fn.push(f)}emit(v){for(const f of this.fn)f(v)}}
class Api{
 constructor(sheet,settings){this.settings=new engine.Settings();this.settings.fillFromJson(settings);instances.push(this);for(const n of ['error','playerReady','playerPositionChanged','playerStateChanged','activeBeatsChanged','beatMouseDown','playerFinished'])this[n]=new Emitter();this.isReadyForPlayback=false}
 destroy(){this.destroyed=true}
 load(score,tracks){this.score=score;this.tracks=tracks;const gen=new engine.midi.MidiFileGenerator(score,new engine.Settings(),new engine.midi.AlphaSynthMidiFileHandler(new engine.midi.MidiFile()));gen.generate();this.tickCache=gen.tickLookup;this.isReadyForPlayback=true;this.playerReady.emit();return true}
 playPause(){this.played=true}play(){this.played=true;return true}stop(){this.stopped=true}renderTracks(){}updateSettings(){}render(){}changeTrackMute(){}changeTrackSolo(){}playBeat(b){this.preview=b}scrollToCursor(){}
}
const namespace={...engine,AlphaTabApi:Api};
const ctx={document:{addEventListener(){},getElementById:el,querySelectorAll(){return []},baseURI:'https://example.test/guitar-studio/'},window:{alphaTab:namespace},console,URL,localStorage:{setItem:(k,v)=>storage.set(k,v)},engine:namespace,page:'classic',valid:true};
vm.createContext(ctx);for(const file of ['repertoire.js','course-player.js'])vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),ctx);
ctx.lesson={id:'test',name:'Test',bpm:60,bars:[[{s:1,f:0,m:64,l:0,r:'i'},{s:1,f:1,m:65,l:1,r:'m'},{s:1,f:3,m:67,l:3,r:'i'},{s:1,f:1,m:65,l:1,r:'m'}]]};
(async()=>{
 await vm.runInContext("repOpen({id:'lesson:test',courseLessonId:'test',passages:[]},false,{course:true,active:()=>valid,build:e=>courseBuildScore(lesson,'classic',e)})",ctx);
 assert.equal(instances.length,1);const api=instances[0];assert.equal(api.settings.display.staveProfile,1);assert.equal(api.score.tempo,60);assert.equal(el('repPlay').disabled,false);assert.equal(el('repMix').hidden,true);assert.equal(api.isLooping,true);assert.equal(api.metronomeVolume,.65);assert.equal(vm.runInContext('repLibrary.length',ctx),0);
 assert.equal(api.settings.notation.isNotationElementVisible(engine.NotationElement.EffectFingering),false);
 const fingering=engine.NotationElement.EffectFingering,diagrams=engine.NotationElement.ChordDiagrams,firstNote=api.score.tracks[0].staves[0].bars[0].voices[0].beats[0].notes[0],finger=firstNote.rightHandFinger;
 for(const [value,profile,show] of [['0',2,false],['1',1,false],['2',2,true],['3',3,true],['0',2,false]]){
  el('repView').onchange({target:{value}});assert.equal(api.settings.display.staveProfile,profile);
  assert.equal(api.settings.notation.isNotationElementVisible(fingering),show);assert.equal(api.settings.notation.isNotationElementVisible(diagrams),value!=='0');
  assert.equal(api.settings.notation.fingeringMode,show?engine.FingeringMode.ScoreDefault:engine.FingeringMode.SingleNoteEffectBand);
  assert.equal(firstNote.rightHandFinger,finger);assert.equal(firstNote.fret,0);assert.equal(firstNote.realValue,64);
 }
 el('repPlay').onclick();assert(api.played);el('repSpeed').value='50';el('repSpeed').oninput();assert.equal(api.playbackSpeed,.5);assert.match(el('repSpeedLabel').textContent,/30 BPM/);
 el('repPassName').value='Takt 1';await el('repPassSave').onclick();const saved=JSON.parse(storage.get('gs-coursePassages:test'));assert.equal(saved[0].name,'Takt 1');assert.equal(saved[0].a,0);
 vm.runInContext('repDestroy()',ctx);assert(api.destroyed);
 ctx.localBlob=new Blob([Buffer.from('RIFF0000sfbk')]);ctx.gsLocalFontGet=async()=>({name:'Local GM.sf2',blob:ctx.localBlob});
 await vm.runInContext("repOpen({id:'local',courseLessonId:'test',passages:[]},false,{course:true,active:()=>valid,build:e=>courseBuildScore(lesson,'classic',e)})",ctx);
 assert(instances.at(-1).settings.player.soundFont.startsWith('blob:'));
 await vm.runInContext("repOpen({id:'fallback',courseLessonId:'test',passages:[]},false,{course:true,defaultSound:true,active:()=>valid,build:e=>courseBuildScore(lesson,'classic',e)})",ctx);
 assert(instances.at(-1).settings.player.soundFont.endsWith('sonivox.sf2'));
 assert.equal(instances.at(-1).settings.notation.isNotationElementVisible(engine.NotationElement.EffectFingering),false);
 ctx.storage={get:(k,d)=>k==='playerDefaults'?{view:'3',metro:'off',loop:'on'}:d};
 vm.runInContext(fs.readFileSync(path.join(root,'settings.js'),'utf8'),ctx);
 await vm.runInContext("repOpen({id:'prefs',courseLessonId:'test',passages:[]},false,{course:true,active:()=>valid,build:e=>courseBuildScore(lesson,'classic',e)})",ctx);
 assert.equal(instances.at(-1).settings.display.staveProfile,3);assert.equal(instances.at(-1).metronomeVolume,0);assert.equal(instances.at(-1).isLooping,true);
 vm.runInContext('repDestroy()',ctx);const instanceCount=instances.length;
 ctx.valid=false;await vm.runInContext("repOpen({id:'discard'},false,{course:true,active:()=>valid,build:e=>courseBuildScore(lesson,'classic',e)})",ctx);assert.equal(instances.length,instanceCount);
 console.log('PASS: shared controller binds actual lesson model, playback/tempo, local passage saving, cleanup and invalidated loading; no repertoire duplication');
})().catch(e=>{console.error(e);process.exitCode=1});
