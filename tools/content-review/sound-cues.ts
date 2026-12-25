import {
  feedbackMedia,
  inputTarget,
  isVoiceItem,
  pulseExample,
  satbScore,
} from '../../packages/exercises/src/index.ts';
import type { ExerciseItem, RhythmItem } from '../../packages/exercises/src/index.ts';
import { parseScore } from '../../packages/notation/src/index.ts';
import type { Score } from '../../packages/notation/src/index.ts';
import type { Pitch } from '../../packages/theory/src/index.ts';
import type { AudioEngine } from '../../packages/audio/src/index.ts';
import { feedbackCanPlay, questionMedium } from '../../apps/mobile/src/exercises/exercise-media.ts';
import {
  canPlayExercise,
  playExercise,
} from '../../apps/mobile/src/exercises/exercise-playback.ts';
import { playPianoKey } from '../../apps/mobile/src/exercises/play-piano-key.ts';
import { playRhythm } from '../../apps/mobile/src/exercises/play-rhythm.ts';

export type SoundCue =
  | { role: string; type: 'play'; source: Score | ExerciseItem; task?: boolean }
  | { role: string; type: 'key'; pitch: Pitch }
  | { role: string; type: 'record'; source: RhythmItem; metronome: 'through' | 'count-in' };

export function exampleCue(example: {
  score: string;
  pulse?: { bpm: number } | undefined;
}): SoundCue {
  const score = parseScore(example.score);
  return {
    role: 'Beispiel',
    type: 'play',
    source: example.pulse ? pulseExample(score, example.pulse.bpm) : score,
  };
}

/** Authored playback at the generated tempo, with one recording cycle and canonical key input. */
export function taskCues(item: ExerciseItem): SoundCue[] {
  const media = feedbackMedia(item);
  const source = media.audio ?? item;
  const question = questionMedium(item) === 'audio' || isVoiceItem(item);
  const feedback = feedbackCanPlay(item, media);
  const cues: SoundCue[] = [];
  if ((question || feedback) && canPlayExercise(source))
    cues.push({
      role: question && feedback ? 'Frage und Erklärung' : question ? 'Frage' : 'Erklärung',
      type: 'play',
      // Die Kadenzfrage beginnt in der App mit dem Tonika-Dreiklang.
      source: item.type === 'CADENCE_IDENTIFY' ? item : source,
      task: true,
    });
  // VoiceLeadingAnswerInput spielt nach der Lösung die Beispielaussetzung (eigene Eingaben sind frei).
  if (item.type === 'VOICE_LEADING')
    cues.push({
      role: 'Beispielaussetzung nach Lösung',
      type: 'play',
      source: satbScore(item.example, item.fifths),
    });
  if (item.type === 'RHYTHM_TAP') {
    cues.push({
      role: 'Einzählen und Grundschläge',
      type: 'record',
      source: item,
      metronome: 'through',
    });
    cues.push({
      role: 'Einzählen im Übungsmodus',
      type: 'record',
      source: item,
      metronome: 'count-in',
    });
  }
  if (item.type === 'KEY_FIND')
    cues.push({ role: 'Zieltaste bei gehaltener Eingabe', type: 'key', pitch: inputTarget(item) });
  return cues;
}

export function playCue(engine: AudioEngine, cue: SoundCue) {
  switch (cue.type) {
    case 'play':
      return playExercise(engine, cue.source, undefined, undefined, cue.task);
    case 'key':
      return playPianoKey(engine, cue.pitch);
    case 'record':
      return playRhythm(engine, cue.source, 'record', cue.metronome);
  }
}
