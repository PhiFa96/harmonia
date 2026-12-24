import type { AudioEngine, Playback } from '@harmonia/audio';
import {
  isChordItem,
  isKeySignatureItem,
  isScaleItem,
  isRhythmItem,
  isKnowledgeItem,
  isVoiceItem,
  isDictationItem,
} from '@harmonia/exercises';
import type { ExerciseItem } from '@harmonia/exercises';
import type { Pitch, Score } from '@harmonia/notation';
import { needsKeys } from '@harmonia/notation';
import { playScale } from './play-scale.ts';
import { playChordExercise } from './play-chord.ts';
import { playRhythm } from './play-rhythm.ts';
import { playListening } from './play-listening.ts';
import { playCadence } from './play-cadence.ts';
import { playExample, playTaskScore, EXAMPLE_BPM } from './play-example.ts';

const outside = (...pitches: Pitch[]) =>
  needsKeys(pitches.map((pitch) => ({ pitch, durationSeconds: 0.8 })));

export function canPlayExercise(source: ExerciseItem | Score): boolean {
  return (
    'staves' in source ||
    !(isKnowledgeItem(source) || isKeySignatureItem(source) || source.type === 'CONTEXT_CHOICE')
  );
}

/** Schedules the same playback on a caller-provided audio clock, independent of UI state. */
export function playExercise(
  engine: AudioEngine,
  item: ExerciseItem | Score,
  bpm = EXAMPLE_BPM,
  rhythmBpm?: number,
  /** Notenbild gehört zu einer Aufgabe: ohne Vortrag, mit dem gewählten Instrument. */
  task = false,
): Playback {
  if ('staves' in item) return (task ? playTaskScore : playExample)(engine, item, bpm);
  if (item.type === 'LISTENING_CHOICE') return playListening(engine, item);
  if (item.type === 'CADENCE_IDENTIFY') return playCadence(engine, item, bpm);
  if (isRhythmItem(item))
    return playRhythm(engine, { ...item, bpm: rhythmBpm ?? item.bpm }, 'demo');
  if (isChordItem(item)) return playChordExercise(engine, item);
  if (isScaleItem(item)) return playScale(engine, item);
  if (isVoiceItem(item)) return playTaskScore(engine, item.score, bpm);
  if ('pitch' in item)
    return engine.playPitch(item.pitch, { duration: 0.8, keys: outside(item.pitch) });
  if ('from' in item)
    return engine.playInterval(
      item.from,
      item.to,
      item.playback === 'harmonic' ? 'harmonic' : 'melodic',
      { duration: 0.8, keys: outside(item.from, item.to) },
    );
  if (!('score' in item)) throw new Error('Keine abspielbare Aufgabe');
  return playTaskScore(engine, item.score, bpm);
}

export function exercisePlaybackMs(
  engine: AudioEngine,
  item: ExerciseItem | Score,
  active: Playback,
) {
  return 'staves' in item ||
    item.type === 'LISTENING_CHOICE' ||
    isRhythmItem(item) ||
    isChordItem(item) ||
    isScaleItem(item) ||
    item.type === 'FUNCTION_ANALYSIS' ||
    item.type === 'CADENCE_IDENTIFY' ||
    isDictationItem(item) ||
    isVoiceItem(item)
    ? Math.max(0, active.endTime - engine.context.currentTime) * 1000 + 50
    : 'pitch' in item || !('from' in item) || item.playback === 'harmonic'
      ? 850
      : 1650;
}
