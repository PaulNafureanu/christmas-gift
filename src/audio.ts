import { midiToFrequency } from './chords';

export type Stroke = { string: number; midi: number; delay: number };
type WebkitWindow = Window & { webkitAudioContext?: typeof AudioContext };

let engine:
  { context: AudioContext; output: DynamicsCompressorNode } | undefined;
const bufferCache = new Map<number, AudioBuffer>();
const voices = new Map<AudioBufferSourceNode, GainNode>();
let generation = 0;

function getEngine() {
  if (engine && engine.context.state !== 'closed') return engine;
  const Context =
    window.AudioContext || (window as WebkitWindow).webkitAudioContext;
  if (!Context) throw new Error('Audio indisponibil');
  const context = new Context();
  const output = context.createDynamicsCompressor();
  output.threshold.value = -17;
  output.knee.value = 20;
  output.ratio.value = 5;
  output.attack.value = 0.008;
  output.release.value = 0.15;
  output.connect(context.destination);
  bufferCache.clear();
  engine = { context, output };
  return engine;
}

export function stopAudio() {
  generation++;
  for (const [source, gain] of voices) {
    const now = source.context.currentTime;
    gain.gain.setTargetAtTime(0, now, 0.004);
    source.stop(now + 0.025);
  }
  voices.clear();
}

// A short Karplus–Strong plucked-string model for isolated educational chords.
function sample(ctx: AudioContext, midi: number): AudioBuffer {
  const existing = bufferCache.get(midi);
  if (existing) return existing;
  const frequency = midiToFrequency(midi);
  const frames = Math.floor(ctx.sampleRate * 1.65);
  const buffer = ctx.createBuffer(1, frames, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  const delay = Math.max(2, Math.round(ctx.sampleRate / frequency - 0.5));
  const ring = new Float32Array(delay);
  let seed = (midi * 69621) >>> 0;
  for (let i = 0; i < delay; i++) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    ring[i] =
      ((seed / 4294967296) * 2 - 1) *
      (0.78 + 0.18 * Math.sin((i / delay) * 2 * Math.PI));
  }
  for (let i = 0; i < frames; i++) {
    const pos = i % delay;
    const value = ring[pos];
    ring[pos] = (value + ring[(pos + 1) % delay]) * 0.4965;
    data[i] =
      value * Math.min(1, i / 24) * Math.exp(-i / (ctx.sampleRate * 1.1));
  }
  bufferCache.set(midi, buffer);
  return buffer;
}

export async function playNotes(strokes: readonly Stroke[]) {
  const request = generation;
  const { context, output } = getEngine();
  if (context.state !== 'running') await context.resume();
  if (request !== generation) return;
  if (context.state !== 'running') throw new Error('Audio indisponibil');

  const start = context.currentTime;
  const volume = strokes.length === 1 ? 0.24 : 0.15;
  for (const { midi, delay } of strokes) {
    const source = context.createBufferSource();
    const gain = context.createGain();
    const tone = context.createBiquadFilter();
    tone.type = 'lowpass';
    tone.frequency.value = 4600;
    tone.Q.value = 0.4;
    gain.gain.value = volume;
    source.buffer = sample(context, midi);
    source.connect(tone).connect(gain).connect(output);
    voices.set(source, gain);
    source.onended = () => {
      voices.delete(source);
      source.disconnect();
      tone.disconnect();
      gain.disconnect();
    };
    source.start(start + delay);
  }
}
