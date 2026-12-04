import { PIANO_SAMPLES } from '../../apps/mobile/src/audio/piano-samples.ts';
import { createAudioEngine, createSampler } from '../../packages/audio/src/index.ts';
import { playCue } from './sound-cues.ts';
import type { SoundCue } from './sound-cues.ts';

const sampleRate = 48000;
const decoder = new OfflineAudioContext(1, 1, sampleRate);
const piano = Promise.all(
  PIANO_SAMPLES.map(async ({ midi, cents, asset }) => {
    // The local harness bundles the exact app assets as URLs.
    const response = await fetch(String(asset));
    if (!response.ok) throw new Error(`Klavierprobe ${String(midi)} fehlt`);
    return { midi, cents, buffer: await decoder.decodeAudioData(await response.arrayBuffer()) };
  }),
).then((samples) => createSampler(samples));

export async function render(cue: SoundCue, frames: number) {
  const context = new OfflineAudioContext(1, frames, sampleRate);
  const engine = createAudioEngine(context, {
    instrument: await piano,
    timers: {
      setInterval: () => {
        throw new Error('Offline-Timer');
      },
      clearInterval: () => undefined,
    },
  });
  playCue(engine, cue);
  const pcm = (await context.startRendering()).getChannelData(0);
  const bytes = new Uint8Array(frames * 2);
  const output = new DataView(bytes.buffer);
  for (let i = 0; i < pcm.length; i++) {
    const value = Math.max(-1, Math.min(1, pcm[i] ?? 0));
    output.setInt16(i * 2, Math.round(value * (value < 0 ? 32768 : 32767)), true);
  }
  let binary = '';
  for (let offset = 0; offset < bytes.length; offset += 16384)
    binary += String.fromCharCode(...bytes.subarray(offset, offset + 16384));
  return btoa(binary);
}
