import { midiToFrequency, chordNotes, stringNote, type Chord } from './chords';

type WebkitWindow = Window & { webkitAudioContext?: typeof AudioContext };
let context: AudioContext | undefined;
let output: DynamicsCompressorNode | undefined;
const bufferCache = new Map<number,AudioBuffer>();
let enabled=true;

export function setAudioEnabled(value:boolean) { enabled=value; }
async function ready() {
  const Ctor = window.AudioContext || (window as WebkitWindow).webkitAudioContext;
  if (!Ctor) throw new Error('Audio indisponibil');
  if (!context || context.state==='closed') {
    context=new Ctor();
    output=context.createDynamicsCompressor();
    output.threshold.value=-17;
    output.knee.value=20;
    output.ratio.value=5;
    output.attack.value=.008;
    output.release.value=.15;
    output.connect(context.destination);
    bufferCache.clear();
  }
  if(context.state!=='running') await context.resume();
  return context;
}
// A short Karplus–Strong plucked-string model for isolated educational chords.
function sample(ctx:AudioContext, midi:number):AudioBuffer {
  const existing=bufferCache.get(midi); if(existing)return existing;
  const frequency=midiToFrequency(midi);
  const frames=Math.floor(ctx.sampleRate*1.65);
  const buffer=ctx.createBuffer(1,frames,ctx.sampleRate);
  const data=buffer.getChannelData(0);
  const delay=Math.max(2,Math.round(ctx.sampleRate/frequency-.5));
  const ring=new Float32Array(delay);
  let seed=(midi*69621)>>>0;
  for(let i=0;i<delay;i++) {
    seed=(seed*1664525+1013904223)>>>0;
    ring[i]=((seed/4294967296)*2-1)*(.78+.18*Math.sin(i/delay*2*Math.PI));
  }
  for(let i=0;i<frames;i++) {
    const pos=i%delay;
    const value=ring[pos];
    ring[pos]=(value+ring[(pos+1)%delay])*.4965;
    data[i]=value*Math.min(1,i/24)*Math.exp(-i/(ctx.sampleRate*1.1));
  }
  bufferCache.set(midi,buffer);return buffer;
}
function pluck(ctx:AudioContext,midi:number,time:number,volume:number) {
  const source=ctx.createBufferSource();
  const gain=ctx.createGain(), tone=ctx.createBiquadFilter();
  tone.type='lowpass'; tone.frequency.value=5300; tone.Q.value=.4;
  gain.gain.value=volume;
  source.buffer=sample(ctx,midi);
  source.connect(tone).connect(gain).connect(output!);
  source.start(time);source.onended=()=>{source.disconnect();tone.disconnect();gain.disconnect()};
}
export async function playString(chord:Chord,index:number) {
  const midi=stringNote(chord,index);
  if(!enabled || midi===undefined)return;const ctx=await ready();
  if(enabled)pluck(ctx,midi,ctx.currentTime,.25);
}
export async function strumChord(chord:Chord,direction:'down'|'up') {
  if(!enabled)return;const ctx=await ready();
  if(!enabled)return;const notes=chordNotes(chord);
  if(direction==='up')notes.reverse();
  notes.forEach((note,i)=>pluck(ctx,note.midi,ctx.currentTime+.012+i*.054,.14));
}
