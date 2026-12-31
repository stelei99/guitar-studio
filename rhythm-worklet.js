/* Local transient detection. Only onset timestamps and short analysis buffers
   are sent within the browser to the UI; there is no recording or network. */
'use strict';
function rhythmDspState(){return {previous:0,level:0,edge:0,floor:.0008,last:-Infinity,blocks:0}}
function rhythmDspBlock(state,input,rate,frame){
 let energy=0,edgeEnergy=0,previous=state.previous;
 for(let i=0;i<input.length;i++){const x=input[i];energy+=x*x;const d=x-previous;edgeEnergy+=d*d;previous=x}
 state.previous=previous;const rms=Math.sqrt(energy/input.length),edge=Math.sqrt(edgeEnergy/input.length),time=(frame+input.length*.5)/rate;
 const blockSeconds=input.length/rate,decay=Math.exp(-blockSeconds/.045),edgeDecay=Math.exp(-blockSeconds/.035);
 const oldLevel=state.level,oldEdge=state.edge,threshold=Math.max(.0045,state.floor*3.5);
 const amplitudeRise=rms>Math.max(threshold,oldLevel*1.65)&&rms-oldLevel>Math.max(.002,state.floor*1.25);
 const edgeRise=edge>Math.max(.0018,oldEdge*2.7)&&rms>Math.max(threshold,oldLevel*.72)&&edge-oldEdge>.001;
 const onset=state.blocks>=8&&time-state.last>=.085&&(amplitudeRise||edgeRise);
 state.level=onset?rms:Math.max(rms,oldLevel*decay);
 state.edge=onset?edge:Math.max(edge,oldEdge*edgeDecay);
 // Noise floor follows quiet passages, not sustained instrument tones.
 const floorTarget=Math.min(rms,.018);
 if(rms<state.floor*2.3||state.blocks<8)state.floor=Math.max(.00025,state.floor*.97+floorTarget*.03);
 if(onset)state.last=time;state.blocks++;
 return onset?{time,strength:rms}:null;
}
if(typeof AudioWorkletProcessor!=='undefined'){
 class RhythmOnsetProcessor extends AudioWorkletProcessor{
  constructor(options){super();this.state=rhythmDspState();this.serial=0;this.capture=!!options.processorOptions?.capture;this.pending=null;this.sustain=!!options.processorOptions?.sustain;this.levelEvery=Math.round(sampleRate*.05);this.nextLevel=0;this.length=sampleRate>96000?16384:sampleRate>48000?8192:4096;this.delay=Math.round(sampleRate*.012)}
  process(inputs){
   const input=inputs[0]?.[0];if(!input?.length)return true;
   const onset=rhythmDspBlock(this.state,input,sampleRate,currentFrame);
   if(this.sustain&&currentFrame>=this.nextLevel){this.nextLevel=currentFrame+this.levelEvery;let v=0;for(const x of input)v+=x*x;this.port.postMessage({type:'level',time:currentFrame/sampleRate,rms:Math.sqrt(v/input.length)});}
   if(onset){
    const id=++this.serial;this.port.postMessage({type:'onset',id,time:onset.time,strength:onset.strength});
    if(this.capture){this.pending={id,data:new Float32Array(this.length),offset:0,skip:this.delay}}
   }
   const p=this.pending;if(p){let start=Math.min(input.length,p.skip);p.skip-=start;if(start<input.length){let count=Math.min(input.length-start,p.data.length-p.offset);p.data.set(input.subarray(start,start+count),p.offset);p.offset+=count;if(p.offset===p.data.length){this.port.postMessage({type:'pitch',id:p.id,rate:sampleRate,buffer:p.data.buffer},[p.data.buffer]);this.pending=null}}}
   // All output remains zero. The node only analyzes the incoming signal.
   return true
  }
 }
 registerProcessor('guitar-rhythm-onsets',RhythmOnsetProcessor)
}
