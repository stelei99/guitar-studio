const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.join(__dirname,'..'), ctx=vm.createContext({document:{addEventListener(){}},window:{addEventListener(){}},console});
for(const f of ['rhythm.js','repertoire.js','guitar-flow.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx);
const result=vm.runInContext(`
const lesson={id:'g01',name:'Test',bpm:60,bars:[[{duration:1,notes:[]},{s:1,f:0,m:64},{duration:2,notes:[{s:2,f:1,m:60},{s:1,f:0,m:64}]}],[{duration:1,notes:[]},{s:2,f:3,m:62},{duration:2,notes:[]}]]};
const chart=flowLessonChart(lesson),plan=flowPlan(chart,60),range=flowPlan(chart,120,2,2);
const state=rhythmMatchState(plan);
rhythmMatchOnset(state,1.02,1);rhythmMatchPitch(state,1,{midi:64,cents:0,name:'E4'});
rhythmMatchOnset(state,2.01,2);rhythmMatchOnset(state,5,3);rhythmMatchPitch(state,3,{midi:61,cents:0,name:'Cis4'});
const staff={bars:[]},instrument={staff,tuning:[64,59,55,50,45,40],capo:0,max:24};
const bar={voices:[]},voice={bar};bar.staff=staff;bar.voices=[voice];voice.beats=[{voice,playbackDuration:960,notes:[{isStringed:true,string:6,fret:2}]},{voice,playbackDuration:960,notes:[],isRest:true}];staff.bars=[bar];
const imported=flowScoreChart({tempo:70,masterBars:[{timeSignatureNumerator:4,timeSignatureDenominator:4}]},instrument,0,0,'Import');
JSON.stringify({chart,plan,range,stats:flowStats(state),imported})
`,ctx);
const {chart,plan,range,stats,imported}=JSON.parse(result);
assert.equal(chart.duration,8);assert.deepEqual(plan.targets.map(t=>t.time),[1,2,5]);assert.equal(range.targets[0].time,.5);assert.equal(range.duration,2);
assert.equal(stats.hits,2);assert.equal(stats.score,200);assert.equal(stats.correct,1);assert.equal(stats.pitchTotal,2);
assert.deepEqual(imported.events[0].notes,[{string:1,fret:2,midi:66}]);assert.equal(imported.duration,4);
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');assert(html.includes('data-flow-lesson=')&&html.includes("else if(id==='flow')flowPage()"));assert.equal(html.match(/if\(page==='flow'\)flowStop\(\)/g).length,2);
assert(fs.readFileSync(path.join(root,'sw.js'),'utf8').includes('./guitar-flow.js'));
console.log('PASS course notes, rests, timing/pitch, chord scoring, range timing, imported TAB positions, navigation and cache');
// Exercise data only: real AlphaTab grace-note timing, including before/on-beat ornaments.
ctx.engine=require(path.join(root,'vendor/alphaTab.min.js'));
const variants=vm.runInContext(`
['3.1{gr bb} 5.1 7.1 8.1 9.1 | 3.1 5.1 7.1 8.1','3.1{gr ob} 5.1 7.1 8.1 9.1 | 3.1 5.1 7.1 8.1'].map(tex=>{
 const score=engine.importer.ScoreLoader.loadAlphaTex(tex,new engine.Settings());
 const c=flowScoreChart(score,repFretInstruments(score)[0],0,1,'Übung');
 const sound=flowPlan(c,60),mic=flowPlan(c,60,1,2,true);
 return JSON.stringify({graces:c.graces,bars:c.bars,sound:sound.targets.map(t=>t.time),mic:mic.targets.map(t=>t.time)})
})`,ctx).map(x=>JSON.parse(x));
assert.equal(variants[0].graces,1);assert.deepEqual(variants[0].bars,[{bar:1,beat:0},{bar:2,beat:4}]);assert.deepEqual(variants[0].sound.slice(0,3),[0,.125,1.125]);assert.deepEqual(variants[1].sound.slice(0,3),[0,.125,1]);assert.deepEqual(variants[1].mic,[0,1,2,3,4,5,6,7]);
const combined=JSON.parse(vm.runInContext(`JSON.stringify(flowPlan({bars:[{bar:1,beat:0}],duration:4,events:[{bar:1,beat:0,notes:[{string:1,fret:2,midi:66}]},{bar:1,beat:0,notes:[{string:6,fret:0,midi:40}]}]},60))`,ctx));assert.equal(combined.targets.length,1);assert.equal(combined.targets[0].midi,null);assert.equal(combined.targets[0].notes.length,2);
console.log('PASS actual AlphaTab grace timing, microphone simplification and simultaneous voice merging');
// Quarter, eighth, sixteenth, half and tied notes must retain their exact visual time ratios.
const durations=JSON.parse(vm.runInContext(`JSON.stringify((()=>{
 const c=flowLessonChart({id:'duration',name:'Notenwerte',bpm:60,bars:[[
 {duration:.25,notes:[{s:1,f:0,m:64}]},{duration:.5,notes:[{s:2,f:0,m:59}]},{duration:1,notes:[{s:3,f:0,m:55}]},{duration:2,notes:[{s:4,f:0,m:50}]},{duration:.25,notes:[]}
 ]]});
 const p=flowPlan(c,60),scaled=flowPlan(c,120);
 const g=p.targets.map(t=>flowNoteGeometry(p,t,t.notes[0],0));
 const s=p.targets[3],release=flowNoteGeometry(p,s,s.notes[0],s.time+s.duration);
 const two=flowPlan({bars:[{bar:1,beat:0}],duration:4,events:[{bar:1,beat:0,duration:1,notes:[{string:1,fret:0,midi:64}]},{bar:1,beat:0,duration:3,notes:[{string:6,fret:0,midi:40}]}]},60);
 // A tie across beats must lengthen the original without adding an attack.
 const st={bars:[]},instrument={staff:st,tuning:[64,59,55,50,45,40],capo:0,max:24};
 const b={staff:st,voices:[]},v={bar:b,beats:[]};b.voices=[v];st.bars=[b];
 const n={isStringed:true,string:6,fret:3},dest={isStringed:true,string:6,fret:3,isTieDestination:true,tieOrigin:n},dest2={isStringed:true,string:6,fret:3,isTieDestination:true,tieOrigin:dest};
 v.beats=[{voice:v,playbackStart:0,playbackDuration:960,notes:[n]},{voice:v,playbackStart:960,playbackDuration:960,notes:[dest]},{voice:v,playbackStart:1920,playbackDuration:960,notes:[dest2]},{voice:v,playbackStart:2880,playbackDuration:960,isRest:true,notes:[]}];
 const tied=flowPlan(flowScoreChart({tempo:60,masterBars:[{timeSignatureNumerator:4,timeSignatureDenominator:4}]},instrument,0,0,'Bindung'),60);
 return {dur:p.targets.map(t=>t.notes[0].duration),scaled:scaled.targets.map(t=>t.notes[0].duration),ratios:g.map(x=>x.width/g[0].width),release,two:two.targets[0].notes.map(n=>n.duration),tie:tied.targets.map(t=>({time:t.time,duration:t.duration}))}
})())`,ctx));
assert.deepEqual(durations.dur,[.25,.5,1,2]);assert.deepEqual(durations.scaled,[.125,.25,.5,1]);
for(let i=0;i<4;i++)assert(Math.abs(durations.ratios[i]-[1,2,4,8][i])<1e-8);
assert(Math.abs(durations.release.end-.17)<1e-8);assert.equal(durations.release.held,false);
assert.deepEqual(durations.two,[1,3]);assert.deepEqual(durations.tie,[{time:0,duration:3}]);
const els=new Map();ctx.document.getElementById=id=>{if(!els.has(id))els.set(id,{innerHTML:'',textContent:'',value:0,max:0});return els.get(id)};
vm.runInContext(`(()=>{const p=flowPlan({bars:[{bar:1,beat:0}],duration:4,events:[{bar:1,beat:0,duration:4,notes:[{string:1,fret:0,midi:64}]}]},60);flowPaint({plan:p,state:rhythmMatchState(p),visual:true},2)})()`,ctx);
assert.match(els.get('flowNotes').innerHTML,/flow-note-tail.*holding/);
assert(!els.get('flowNotes').innerHTML.includes('class="flow-note '),'bar remains after head leaves the screen');
console.log('PASS individual duration, proportional length, same time scale at release, continued ties, simultaneous note lengths, sustained-tail paint');
