/* Guitar Studio 1.2 – shared alphaTab course player. The existing lesson data remains the source of truth. */
'use strict';
const courseSounds=[{id:24,name:'Nylon-Gitarre'},{id:25,name:'Western / Stahlsaiten'},{id:26,name:'Jazz-Gitarre'},{id:27,name:'E-Gitarre clean'},{id:28,name:'E-Gitarre gedämpft'},{id:29,name:'Overdrive'},{id:30,name:'Verzerrte E-Gitarre'}];
function courseDefaultSound(courseId){return courseId==='electric'?27:courseId==='blues'||courseId==='finger'?25:24}
function courseSound(courseId){const v=Number(storage.get('courseSound:'+courseId,courseDefaultSound(courseId)));return courseSounds.some(s=>s.id===v)?v:courseDefaultSound(courseId)}
function courseEvent(raw){return typeof raw?.duration==='number'?raw:{duration:1,notes:Array.isArray(raw)?raw:[raw]}}
// Techniques are explicit annotations only on lessons that teach them.
// Pitch/fret pairs and durations remain those authored in the existing lesson.
function courseTechnique(lessonId,bar,index,raw,engine,beat){
 const m=engine.model,ns=beat.notes;
 if((lessonId==='e03'||lessonId==='e06'||lessonId==='x06')&&ns.length){beat.isPalmMute=true;ns.forEach(n=>n.isPalmMute=true)}
 if((lessonId==='c08'||lessonId==='x10'&&index%2===0)&&ns.length===1){const next=bar.events[index+1];if(next?.notes.length===1&&next.notes[0].s===raw.notes[0].s&&next.notes[0].f!==raw.notes[0].f)ns[0].isHammerPullOrigin=true}
 // Explicit slide on the first ascending note pair of the second bar in the position-change exercise.
 if(((lessonId==='e10'&&bar.index===1)||lessonId==='x11')&&index===0&&ns.length===1){ns[0].slideOutType=m.SlideOutType.Shift}
 if((lessonId==='e08'||lessonId==='x12')&&index===1&&ns.length===1){const note=ns[0];note.bendStyle=m.BendStyle.Gradual;note.addBendPoint(new m.BendPoint(0,0));note.addBendPoint(new m.BendPoint(60,4));note.bendType=m.BendType.Bend}
 if((lessonId==='e09'||lessonId==='x12'&&index===2)&&ns.length){for(const note of ns)note.vibrato=m.VibratoType.Slight}
 if(lessonId==='f10'&&ns.length){for(const note of ns){note.harmonicType=m.HarmonicType.Natural;note.harmonicValue=12}}
 if(lessonId==='c11'&&ns.length){const dynamics=bar.index===0?[m.DynamicValue.P,m.DynamicValue.MP,m.DynamicValue.MF,m.DynamicValue.F]:[m.DynamicValue.MF,m.DynamicValue.MP,m.DynamicValue.P];beat.dynamics=dynamics[Math.min(index,dynamics.length-1)];ns.forEach(n=>n.dynamics=beat.dynamics)}
}
function courseBuildScore(lesson,courseId,engine,program=courseDefaultSound(courseId),options={}){
 const m=engine.model,score=new m.Score(),settings=new engine.Settings();
 score.title=lesson.name;score.artist=lesson.artist||'Guitar Studio';score.addTrack(new m.Track());
 const track=score.tracks[0];track.name=courseSounds.find(s=>s.id===program)?.name||'Gitarre';track.shortName='Git.';track.playbackInfo.program=program;track.playbackInfo.primaryChannel=0;track.playbackInfo.secondaryChannel=1;track.playbackInfo.volume=12;track.ensureStaveCount(1);
 const staff=track.staves[0];staff.stringTuning.tunings=[64,59,55,50,45,40];staff.stringTuning.isStandard=true;staff.showStandardNotation=true;staff.showTablature=true;staff.displayTranspositionPitch=-12;
 const durations={.5:m.Duration.Eighth,1:m.Duration.Quarter,2:m.Duration.Half,4:m.Duration.Whole};
 const rh={p:m.Fingers.Thumb,i:m.Fingers.IndexFinger,m:m.Fingers.MiddleFinger,a:m.Fingers.AnnularFinger};
 for(let bi=0;bi<lesson.bars.length;bi++){
  const master=new m.MasterBar();master.timeSignatureNumerator=4;master.timeSignatureDenominator=4;
  if(lesson.id==='b06'&&options.shuffle!==false)master.tripletFeel=m.TripletFeel.Triplet8th;
  if(bi===0)master.tempoAutomations.push(m.Automation.buildTempoAutomation(false,0,lesson.bpm,2,true));
  score.addMasterBar(master);
  const bar=new m.Bar();bar.clef=m.Clef.G2;staff.addBar(bar);const voice=new m.Voice();bar.addVoice(voice);
  const events=lesson.bars[bi].map(courseEvent);
  for(let ei=0;ei<events.length;ei++){
   const e=events[ei];if(!durations[e.duration])throw Error('Nicht unterstützter Notenwert: '+e.duration);
   const beat=new m.Beat();beat.duration=durations[e.duration];beat.isEmpty=false;
   for(const source of e.notes){
    if(source.s<1||source.s>6||source.f<0||source.f>48)throw Error('Ungültige Saiten-/Bundangabe.');
    const note=new m.Note();note.string=7-source.s;note.fret=source.f;
    note.leftHandFinger=source.f===0?m.Fingers.NoOrDead:source.l>=1&&source.l<=4?source.l:m.Fingers.Unknown;
    if(rh[source.r]!==undefined)note.rightHandFinger=rh[source.r];beat.addNote(note);
   }
   const stroke=e.notes[0]?.r;if(stroke==='↓'||stroke==='↑'){
    beat.pickStroke=stroke==='↓'?m.PickStroke.Down:m.PickStroke.Up;
    if(e.notes.length>1){beat.brushType=stroke==='↓'?m.BrushType.BrushDown:m.BrushType.BrushUp;beat.brushDuration=60}
   }
   courseTechnique(lesson.id,{index:bi,events},ei,e,engine,beat);voice.addBeat(beat);
  }
 }
 score.finish(settings);return score;
}
function courseEngineMarkup(course,lesson){
 const program=courseSound(course.id),sound=courseSounds.map(s=>'<option value="'+s.id+'" '+(program===s.id?'selected':'')+'>'+s.name+'</option>').join('');
 return '<div id="courseEngine"><div class="panel course-engine-tools"><div class="row space"><h3>Notenplayer</h3><span class="small">alphaTab · '+lesson.bpm+' BPM</span></div><div class="course-engine-controls"><label>Gitarrenklang <select id="courseSound">'+sound+'</select></label>'+(lesson.id==='b06'?'<label><input id="courseShuffle" type="checkbox" checked> Shuffle</label>':'')+'<button id="courseFallbackToggle">Einfache Ansicht</button></div><div id="repStatus" class="rep-status" role="status">Noten-Engine wird geladen …</div></div>'+repPlayerMarkup()+'</div>';
}
let courseUsingLegacy=false;
function courseMountPlayer(course,lesson){
 const toggle=document.getElementById('courseFallbackToggle'),legacy=document.getElementById('courseLegacy'),engineWrap=document.getElementById('courseEngine'),sound=document.getElementById('courseSound'),shuffle=document.getElementById('courseShuffle');
 if(!toggle||!legacy||!engineWrap||!sound)return;
 courseUsingLegacy=false;
 const active=()=>page===course.id&&current.id===lesson.id&&document.getElementById('courseEngine')===engineWrap&&!courseUsingLegacy;
 const load=()=>{
  stop();const item={id:'lesson:'+lesson.id,courseLessonId:lesson.id,title:lesson.name,artist:'Guitar Studio',passages:storage.get('coursePassages:'+lesson.id,[])};
  return repOpen(item,false,{course:true,active,build:engine=>courseBuildScore(lesson,course.id,engine,Number(sound.value),{shuffle:shuffle?shuffle.checked:true}),notice:'Noten und TAB, Gitarrenklang aus Soundfont, mitlaufendes Griffbrett und Übungsstudio. Töne und Rhythmus stammen aus der Kurslektion.',onError:()=>{if(active()){legacy.hidden=false;toggle.textContent='alphaTab erneut versuchen';courseUsingLegacy=true;const p=document.getElementById('repPlayer');if(p)p.hidden=true}}});
 };
 toggle.onclick=()=>{
  if(courseUsingLegacy){courseUsingLegacy=false;legacy.hidden=true;toggle.textContent='Einfache Ansicht';load()}
  else{repDestroy();courseUsingLegacy=true;legacy.hidden=false;const p=document.getElementById('repPlayer');if(p)p.hidden=true;toggle.textContent='Zur alphaTab-Ansicht';repMessage('Einfache Noten- und TAB-Vorschau aktiv.')}
 };
 sound.onchange=()=>{storage.set('courseSound:'+course.id,Number(sound.value));if(!courseUsingLegacy)load()};
 if(shuffle)shuffle.onchange=()=>{if(!courseUsingLegacy)load()};
 load();
}
