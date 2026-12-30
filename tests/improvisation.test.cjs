const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const ctx={document:{addEventListener(){}},window:{addEventListener(){}},console};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname,'../theory.js'),'utf8'),ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname,'../improvisation.js'),'utf8'),ctx);
vm.runInContext(`
const check=(x,msg)=>{if(!x)throw Error(msg)};
const strings=[64,59,55,50,45,40];
for(let root=0;root<12;root++)for(const form of Object.keys(impForms)){
 const chords=impProgression(root,form);check(chords.length===12,'12 bars');check(chords[0].root===root,'tonic');check(chords[11].root===(root+7)%12,'turnaround');
 for(const [i,c] of chords.entries()){check(c.tones.length===4&&new Set(c.tones).size===4,'seventh chords');check(c.tones[1]===(c.root+(form==='minor'&&(impForms[form].degrees[i]===0||impForms[form].degrees[i]===5)?3:4))%12,'quality');
  for(const groove of Object.keys(impGrooves))for(let beat=0;beat<4;beat++){
   const events=impBeatEvents(c,beat,groove,{bass:true,comp:true,drums:true});check(events.length>0&&events.every(e=>e.offset>=0&&e.offset<1&&e.duration>0),'events valid');
   check(events.filter(e=>e.part==='bass'||e.part==='comp').every(e=>c.tones.includes(e.midi%12)),'accompaniment chord tones');
   check(impBeatEvents(c,beat,groove,{bass:false,comp:false,drums:false}).length===0,'mute');
  }
 }
 for(const scale of ['minor','blues','major'])for(const box of ['0','1','2','3','4','all'])for(const frets of [18,20,24]){
  const p={root,scale,box,frets,targets:true,exercise:'free'},plan=impFretPlan(p,chords[0]);check(plan.span[0]>=0&&plan.span[1]<=frets&&plan.span[0]<=plan.span[1],'span');
  check(plan.points.every(n=>n.f>=0&&n.f<=frets&&n.pc===n.midi%12),'valid positions');
  check(plan.points.filter(n=>n.scaleNote).every(n=>plan.scale.includes(n.pc)),'scale pitch classes');
  check(plan.points.filter(n=>n.kind==='root').every(n=>n.pc===chords[0].root),'root highlights');
  check(plan.points.filter(n=>n.kind==='guide').every(n=>[chords[0].tones[1],chords[0].tones[3]].includes(n.pc)),'guide tones');
  if(box!=='all'&&scale!=='blues')check(plan.points.filter(n=>n.scaleNote).length===12,'two notes per string '+root+' '+scale+' '+box+' '+frets);
 }
}
check(impProgression(9,'quick')[1].root===2,'quick IV');
check(impProgression(9,'minor')[8].root===5,'minor flat VI');
check(impBeatEvents(impProgression(9,'standard')[0],1,'shuffle',{comp:true}).some(e=>Math.abs(e.offset-2/3)<1e-8),'shuffle swing');
check(impBeatEvents(impProgression(9,'standard')[0],1,'straight',{comp:true}).some(e=>e.offset===.5),'straight eighth');
`,ctx);
console.log('PASS: 12 keys, three blues progressions, all chord qualities, five boxes and full neck at 18/20/24 frets, guide tones, grooves and mute');
