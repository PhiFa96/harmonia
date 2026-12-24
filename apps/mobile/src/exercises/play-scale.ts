import type { AudioEngine, Playback } from '@harmonia/audio';
import type { ScaleItem } from '@harmonia/exercises';
import { scalePitches } from '@harmonia/exercises';
import { needsKeys } from '@harmonia/notation';

/** Reihenfolge bewahren; ein Abbruch stoppt ausschließlich die Stimmen dieser Aufgabe. */
export function playScale(engine: AudioEngine, item: ScaleItem): Playback {
  const voices: Playback[] = [];
  const startTime = engine.context.currentTime + 0.05;
  const pitches = scalePitches(item);
  const keys = needsKeys(pitches.map((pitch) => ({ pitch, durationSeconds: 0.45 })));
  try {
    pitches.forEach((pitch, index) => {
      voices.push(engine.playPitch(pitch, { when: startTime + index * 0.5, duration: 0.45, keys }));
    });
  } catch (error) {
    voices.forEach((voice) => {
      voice.stop();
    });
    throw error;
  }
  return {
    startTime,
    endTime: Math.max(...voices.map((voice) => voice.endTime)),
    stop: () => {
      voices.forEach((voice) => {
        voice.stop();
      });
    },
  };
}
