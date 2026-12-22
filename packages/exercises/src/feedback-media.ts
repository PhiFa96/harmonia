import { note, singleStaffScore } from '@harmonia/notation';
import type { Score } from '@harmonia/notation';
import { buildScale, duration, midi } from '@harmonia/theory';
import type { Key } from '@harmonia/theory';
import type { ExerciseItem } from './types.ts';
import { asksAuralInversion, chordBassReplay } from './chords.ts';
import { isKeySignatureItem, signatureKey } from './tonality.ts';
import { progressionAudio } from './rework-context.ts';

function keyExample(key: Key, octave: number): Score {
  const pitches = buildScale(
    { ...key.tonic, octave },
    key.mode === 'major' ? 'major' : 'naturalMinor',
    { includeOctave: true },
  );
  return singleStaffScore(
    [
      pitches.slice(0, 4).map((p) => note(p, duration('quarter'))),
      pitches.slice(4).map((p) => note(p, duration('quarter'))),
    ],
    { clef: octave === 3 ? 'bass' : 'treble' },
  );
}
/** Ergänzende Medien nur, wenn die Aufgabe selbst noch kein vollständiges Lösungsbild zeigt. */
export function feedbackMedia(item: ExerciseItem): {
  score?: Score;
  audio?: Score;
  /** Eigener Klang erst nach der Wertung; die Frage selbst klingt unverändert. */
  replay?: Score;
  label?: 'source' | 'key';
} {
  if (asksAuralInversion(item)) return { replay: chordBassReplay(item) };
  if (item.type === 'CADENCE_IDENTIFY') return { audio: item.score };
  if (item.type === 'MELODY_DICTATION' || item.type === 'RHYTHM_DICTATION')
    return { audio: item.score };
  if (isKeySignatureItem(item))
    return { audio: keyExample(signatureKey(item), item.clef === 'bass' ? 3 : 4), label: 'key' };
  if (item.type === 'CONTEXT_CHOICE') {
    if (item.source.kind === 'score') return { audio: item.source.score, label: 'source' };
    if (item.source.kind === 'key')
      return { audio: keyExample(item.source.key, 4), label: 'source' };
    if (item.source.kind === 'progression')
      return { audio: progressionAudio(item.source), label: 'source' };
    return {};
  }
  if (item.type === 'SING_INTERVAL' || item.type === 'PLAY_BACK' || item.type === 'SIGHT_SING')
    return { audio: item.score };
  if (item.type === 'NOTE_NAME' && item.feedbackClef === 'register') {
    const clef = midi(item.pitch) < 60 ? 'bass' : 'treble';
    return {
      score: singleStaffScore([[note(item.pitch, duration('whole'))]], { clef }),
      audio: item.score,
    };
  }
  if (
    (item.type === 'NOTE_NAME' && item.presentation === 'octave-name') ||
    (item.type === 'KEY_FIND' && (item.presentation === 'name' || item.presentation === 'step'))
  )
    return { score: item.score, audio: item.score };
  return {};
}
