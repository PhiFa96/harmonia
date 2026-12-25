import type { AudioEngine, Playback } from '@harmonia/audio';
import type { FollowPlan, Score } from '@harmonia/notation';
import { expressiveTimeline } from '@harmonia/notation';
import { playTones } from './play-tones.ts';

const EPSILON = 1e-6;

/** Ausschnitt eines Stücks ab dem ersten Takt der Auswahl; Beginn der Partiturzeit steht in `offset`. */
export function playPiece(
  engine: AudioEngine,
  score: Score,
  plan: FollowPlan,
  bpm: number,
  range: { readonly from: number; readonly to: number },
): Playback & { readonly offset: number } {
  const offset = plan.measureSeconds[range.from] ?? 0;
  const end = plan.measureSeconds[range.to + 1] ?? plan.measureSeconds.at(-1) ?? 0;
  const tones = expressiveTimeline(score, bpm)
    .tones.filter(
      (tone) => tone.onsetSeconds > offset - EPSILON && tone.onsetSeconds < end - EPSILON,
    )
    .map((tone) => ({
      ...tone,
      onsetSeconds: tone.onsetSeconds - offset,
      durationSeconds: Math.min(tone.durationSeconds, end - tone.onsetSeconds),
    }));
  const playback = playTones(
    engine,
    { tones, durationSeconds: end - offset },
    engine.context.currentTime + 0.1,
  );
  return { ...playback, offset };
}
