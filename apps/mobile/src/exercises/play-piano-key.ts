import type { AudioEngine } from '@harmonia/audio';

/** One held key; the caller owns the stop on release. */
export function playPianoKey(engine: AudioEngine, pitch: Parameters<AudioEngine['playPitch']>[0]) {
  return engine.playPitch(pitch, { duration: 4, velocity: 0.25 });
}
