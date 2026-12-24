import type { AudioEngine, Playback } from '@harmonia/audio';
import type { Score } from '@harmonia/notation';
import { expressiveTimeline, scoreTimeline } from '@harmonia/notation';
import { playTones } from './play-tones.ts';

export const EXAMPLE_BPM = 90;

/** Beispiele der Lerntexte werden vorgetragen und klingen auf dem Klavier, wie die Texte es sagen. */
export function playExample(
  engine: AudioEngine,
  score: Score,
  bpm = EXAMPLE_BPM,
  delaySeconds = 0,
): Playback {
  return playTones(
    engine,
    expressiveTimeline(score, bpm),
    engine.context.currentTime + 0.05 + delaySeconds,
    { keys: true },
  );
}

/**
 * Notenbild einer Aufgabe: alle Töne gleich stark, damit keine Betonung eine Antwort vorwegnimmt.
 * Es klingt das für Übungen gewählte Instrument.
 */
export function playTaskScore(
  engine: AudioEngine,
  score: Score,
  bpm = EXAMPLE_BPM,
  delaySeconds = 0,
): Playback {
  return playTones(
    engine,
    scoreTimeline(score, { bpm }),
    engine.context.currentTime + 0.05 + delaySeconds,
  );
}
