import { note, pitchAt, singleStaffScore, type Score } from '@harmonia/notation';
import {
  diatonicIndex,
  duration,
  fromMidi,
  LETTERS,
  midi,
  parsePitch,
  type Pitch,
  type Rng,
} from '@harmonia/theory';
import { pitchPool } from './parameters.ts';
import type { KeyFindItem, KeyFindParams, NoteItem, NoteNameParams } from './types.ts';

export function sourcePitch(score: Score, event = 0): Pitch {
  const pitch = pitchAt(score, { measure: 0, event });
  if (!pitch) throw new RangeError('Ton im Aufgabenbeispiel fehlt');
  return pitch;
}

const bottom = diatonicIndex(parsePitch('E4'));
function positionId(step: number) {
  return `${step % 2 === 0 ? 'line' : 'space'}:${String(Math.floor(step / 2) + 1)}`;
}
export function staffPositionId(pitch: Pitch) {
  return positionId(diatonicIndex(pitch) - bottom);
}

export function generateStaffNote(params: NoteNameParams, rng: Rng): NoteItem {
  const natural = params.presentation === 'natural';
  const range = params.range ?? { minMidi: 64, maxMidi: 77 };
  if (
    params.clefs?.some((clef) => clef !== 'treble') ||
    range.minMidi < 64 ||
    range.maxMidi > 77 ||
    params.includeOctave ||
    params.feedbackClef ||
    params.sourceSystem ||
    (natural
      ? params.question || params.maxAccidentals === 0
      : params.presentation || params.maxAccidentals)
  )
    throw new RangeError('Unvereinbare Parameter für die Notenfrage im Violinschlüssel');
  const pitch = rng.pick(pitchPool(range, 0));
  const clef = 'treble';
  if (natural) {
    const alterations = [-1, 1].filter(
      (change) => midi(pitch) + change >= range.minMidi && midi(pitch) + change <= range.maxMidi,
    );
    const altered = { ...pitch, alter: rng.pick(alterations) };
    const distractors = rng
      .shuffle(LETTERS.filter((letter) => letter !== pitch.letter))
      .slice(0, 2);
    return {
      type: 'NOTE_NAME',
      presentation: 'natural',
      clef,
      pitch,
      score: singleStaffScore([[note(altered, duration('half')), note(pitch, duration('half'))]]),
      choices: rng.shuffle([
        `${pitch.letter}:0`,
        `${pitch.letter}:${String(altered.alter)}`,
        ...distractors.map((letter) => `${letter}:0`),
      ]),
    };
  }
  const step = diatonicIndex(pitch) - bottom;
  const adjacent = [step - 1, step, step + 1].filter((n) => n >= 0 && n <= 8);
  const others = rng.shuffle(
    Array.from({ length: 9 }, (_, i) => i).filter((i) => !adjacent.includes(i)),
  );
  return {
    type: 'NOTE_NAME',
    question: 'staff-position',
    clef,
    pitch,
    score: singleStaffScore([[note(pitch, duration('whole'))]]),
    choices: rng.shuffle([...adjacent, ...others.slice(0, 4 - adjacent.length)].map(positionId)),
  };
}

/**
 * Ziel eines Tastenschritts. Ganztöne stehen auf dem benachbarten Stammton (F → Es, nicht Dis),
 * damit Erklärung und Lösungsbild eine große Sekunde zeigen. Halbtöne behalten die bisherige
 * Kreuzschreibung; beide Schreibweisen sind kleine Sekunden oder chromatische Halbtöne.
 */
export function keyboardStepTarget(start: Pitch, distance: -2 | -1 | 1 | 2): Pitch {
  const target = midi(start) + distance;
  if (Math.abs(distance) === 1) return fromMidi(target);
  const index = LETTERS.indexOf(start.letter) + Math.sign(distance);
  const letter = LETTERS[(index + LETTERS.length) % LETTERS.length];
  if (!letter) throw new RangeError('Stammton fehlt');
  const octave = start.octave + (index < 0 ? -1 : index >= LETTERS.length ? 1 : 0);
  const pitch = { letter, alter: 0, octave };
  return { ...pitch, alter: target - midi(pitch) };
}

/** Fester Ausschnitt C4–C5: So liegen beide Halbtöne zwischen weißen Tasten, E–F und H–C, im Bild. */
export const KEYBOARD_STEP_RANGE = { minMidi: 60, maxMidi: 72 } as const;

export function generateKeyboardStep(params: KeyFindParams, rng: Rng): KeyFindItem {
  const range = KEYBOARD_STEP_RANGE;
  if (
    params.maxAccidentals ||
    params.clefs?.some((clef) => clef !== 'treble') ||
    (params.range &&
      (params.range.minMidi !== range.minMidi || params.range.maxMidi !== range.maxMidi))
  )
    throw new RangeError('Tastenschritte beginnen auf einer weißen Taste im Ausschnitt C4–C5');
  const pairs = pitchPool(range, 0).flatMap((start) =>
    ([-2, -1, 1, 2] as const)
      .map((distance) => ({ start, target: midi(start) + distance, distance }))
      .filter(({ target }) => target >= range.minMidi && target <= range.maxMidi),
  );
  const { start, distance } = rng.pick(pairs);
  const pitch = keyboardStepTarget(start, distance);
  return {
    type: 'KEY_FIND',
    presentation: 'step',
    clef: 'treble',
    pitch,
    choices: [],
    keyboardRange: { first: range.minMidi, last: range.maxMidi },
    score: singleStaffScore([[note(start, duration('half')), note(pitch, duration('half'))]]),
  };
}
