import { PIANO_SAMPLES } from '../../apps/mobile/src/audio/piano-samples.ts';
import woodblock from '../../apps/mobile/assets/sounds/percussion/woodblock.mp3';
import { PIANO_SOUND, WOODBLOCK_SOUND } from '../../apps/mobile/src/audio/sampler-options.ts';
import { createAudioEngine, createSampler } from '../../packages/audio/src/index.ts';
import { playCue } from './sound-cues.ts';
import type { SoundCue } from './sound-cues.ts';

const sampleRate = 48000;
const decoder = new OfflineAudioContext(1, 1, sampleRate);
/** The local harness bundles the exact app assets as URLs. */
async function load(midi: number, cents: number, asset: unknown) {
  const response = await fetch(String(asset));
  if (!response.ok) throw new Error(`Probe ${String(midi)} fehlt`);
  return { midi, cents, buffer: await decoder.decodeAudioData(await response.arrayBuffer()) };
}
const piano = Promise.all(
  PIANO_SAMPLES.map(({ midi, cents, asset }) => load(midi, cents, asset)),
).then((samples) => createSampler(samples, PIANO_SOUND));
const click = load(WOODBLOCK_SOUND.midi, WOODBLOCK_SOUND.cents, woodblock).then((sample) =>
  createSampler([sample], WOODBLOCK_SOUND.sound),
);

export async function render(cue: SoundCue, frames: number) {
  const context = new OfflineAudioContext(1, frames, sampleRate);
  const engine = createAudioEngine(context, {
    instrument: await piano,
    click: await click,
    room: true,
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
