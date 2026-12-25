import type { AudioEngine, Playback } from '@harmonia/audio';
import type { ChordItem } from '@harmonia/exercises';
import { chordReferencePitch, chordTargets } from '@harmonia/exercises';
import { needsKeys } from '@harmonia/notation';

/** Bezugston und Akkord auf der Audio-Uhr planen; beide gehören ausschließlich dieser Aufgabe. */
export function playChordExercise(engine: AudioEngine, item: ChordItem): Playback {
  const targets = chordTargets(item);
  const keys = needsKeys(targets.map((pitch) => ({ pitch, durationSeconds: 1.2 })));
  if (item.type !== 'CHORD_IDENTIFY' || item.presentation !== 'aural')
    return engine.playChord(targets, { duration: 1.2, keys });
  const reference = chordReferencePitch(item);
  const voices: Playback[] = [];
  const startTime = engine.context.currentTime + 0.05;
  try {
    voices.push(engine.playPitch(reference, { when: startTime, duration: 0.65, keys }));
    voices.push(engine.playChord(targets, { when: startTime + 0.9, duration: 1.2, keys }));
  } catch (error) {
    voices.forEach((voice) => {
      voice.stop();
    });
    throw error;
  }
  let stopped = false;
  return {
    startTime,
    endTime: Math.max(...voices.map((voice) => voice.endTime)),
    stop: () => {
      if (stopped) return;
      stopped = true;
      voices.forEach((voice) => {
        voice.stop();
      });
    },
  };
}
