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
