import { createRng, keyFromFifths, keySignature, midi } from '@harmonia/theory';
import type { Pitch } from '@harmonia/theory';
import { describe, expect, it } from 'vitest';
import { chordAnswerId, chordTargets } from './chords.ts';
import { diagnoseAnswer } from './diagnosis.ts';
import { evaluateExercise, expectedAnswer } from './evaluate.ts';
import { generateExercise } from './generate.ts';
import { inputTarget, keyAnswerId, pitchAnswerId } from './pitch-input.ts';
import { scaleAnswerId, scalePitches, signatureAnswerId, signatureKey } from './tonality.ts';
import type { ExerciseItem, ExerciseSpec } from './types.ts';

type ItemOf<T, I = ExerciseItem> = I extends ExerciseItem
  ? T extends I['type']
    ? I
    : never
  : never;
function item<T extends ExerciseSpec['type']>(
  spec: Extract<ExerciseSpec, { type: T }>,
  accept: (value: ItemOf<T>) => boolean = () => true,
): ItemOf<T> {
  for (let seed = 0; seed < 500; seed++) {
    const value = generateExercise(spec, createRng(seed)) as ItemOf<T>;
    if (accept(value)) return value;
  }
  throw new Error('Keine passende Aufgabe');
}
const message = (value: ExerciseItem, answer: string) => {
  const result = evaluateExercise(value, answer);
  expect(result, answer).toMatchObject({ validAnswer: true, correct: false });
  return diagnoseAnswer(value, result, 'de')?.message;
};
const alter = (pitch: Pitch, by: number): Pitch => ({ ...pitch, alter: pitch.alter + by });

describe('Diagnose freier Eingaben', () => {
  it('trennt Vorzeichen, Oktave und Nachbarplatz beim Notensetzen', () => {
    const place = item(
      { type: 'NOTE_PLACE', params: { clefs: ['treble'], maxAccidentals: 1 } },
      (value) => inputTarget(value).letter === 'G' && inputTarget(value).alter === 0,
    );
    const target = inputTarget(place);
    expect(message(place, pitchAnswerId(alter(target, 1)))).toContain('Der Stammton sitzt richtig');
    expect(message(place, pitchAnswerId({ ...target, letter: 'A' }))).toContain('Das war knapp');
    expect(
      message(place, pitchAnswerId({ ...target, octave: target.octave === 4 ? 5 : 4 })),
    ).toContain('nicht die Oktavlage');
  });
  it('erkennt Stammtontaste, falsche Richtung und Nachbartaste', () => {
    const find = item(
      { type: 'KEY_FIND', params: { clefs: ['treble'], maxAccidentals: 1 } },
      (value) => inputTarget(value).alter === 1 && inputTarget(value).letter === 'F',
    );
    const target = inputTarget(find);
    expect(message(find, keyAnswerId(alter(target, -1)))).toContain(
      'Das ist die Taste für den Stammton F. Das Versetzungszeichen verschiebt ihn um 1 Halbton nach oben',
    );
    expect(message(find, keyAnswerId(alter(target, -2)))).toContain('falsche Richtung');
    expect(message(find, keyAnswerId(alter(target, 1)))).toContain('links daneben');
    const octave = midi(target) > 72 ? target.octave - 1 : target.octave + 1;
    expect(message(find, keyAnswerId({ ...target, octave }))).toContain('anderen Oktave');
  });
  it('benennt das tatsächlich gebaute Intervall und die falsche Richtung', () => {
    const build = item(
      {
        type: 'INTERVAL_BUILD',
        params: { clefs: ['treble'], intervals: ['P5'], direction: 'up', maxAccidentals: 0 },
      },
      (value) => value.from.letter === 'F' && value.from.octave === 4,
    );
    expect(message(build, 'B4')).toBe(
      'Aufgebaut hast du: übermäßige Quarte. Gefragt ist: reine Quinte.',
    );
    expect(message(build, 'E4')).toContain('andere Richtung');
    expect(message(build, 'C#5')).toContain('Du hast cis² gesetzt, richtig ist c²');
  });
  it('nennt beim Akkord den fremden und den fehlenden Ton', () => {
    const build = item(
      {
        type: 'CHORD_BUILD',
        params: { types: ['major'], inversions: [0], clefs: ['treble'], maxAccidentals: 0 },
      },
      (value) => value.chord.root.letter === 'C',
    );
    const [root, bass, third] = chordTargets(build);
    if (!root || !bass || !third) throw new Error('Dreiklang erwartet');
    const answer = (a: Pitch, b: Pitch) => chordAnswerId([root, a, b]);
    expect(message(build, answer(alter(bass, -1), third))).toContain('Du hast es');
    expect(message(build, answer({ ...bass, letter: 'F' }, third))).toMatch(
      /^Nicht im Akkord: f.*Es fehlt: e/,
    );
  });
  it('erkennt eine vollständige Tonleiter anderer Art und sonst die erste falsche Stelle', () => {
    const build = item({
      type: 'SCALE_BUILD',
      params: { types: ['harmonicMinor'], clefs: ['treble'], fifths: [0] },
    });
    const target = scalePitches(build);
    const natural = target.map((pitch) => ({ ...pitch, alter: 0 }));
    expect(message(build, scaleAnswerId(natural))).toContain('natürliches Moll');
    const wrong = target.map((pitch, index) => (index === 2 ? alter(pitch, 1) : pitch));
    expect(message(build, scaleAnswerId(wrong))).toMatch(/^Die ersten 2 Töne stimmen\./);
  });
  it('unterscheidet Reihenfolge und fremde Vorzeichnung', () => {
    const build = item({ type: 'KEYSIG_BUILD', params: { clefs: ['treble'], fifths: [3] } });
    const target = keySignature(signatureKey(build));
    expect(message(build, signatureAnswerId([...target].reverse()))).toContain('Fis, Cis, Gis');
    expect(message(build, signatureAnswerId(keySignature(keyFromFifths(2, 'major'))))).toMatch(
      /vorzeichnung von D.Dur/,
    );
  });
  it('ändert keine Wertung und bleibt bei richtigen Antworten still', () => {
    const place = item({ type: 'NOTE_PLACE', params: { clefs: ['treble'], maxAccidentals: 0 } });
    const result = evaluateExercise(place, expectedAnswer(place));
    expect(result.correct).toBe(true);
    expect(diagnoseAnswer(place, result, 'de')).toBeUndefined();
  });
});
describe('Diagnose der Schlüsselverwechslung', () => {
  it('nennt den Namen, den dieselbe Stelle im Violinschlüssel hat', () => {
    // Dritte Linie: im Violinschlüssel H, im Bassschlüssel D.
    const read = item(
      { type: 'NOTE_NAME', params: { clefs: ['bass'], maxAccidentals: 0 } },
      (value) =>
        value.pitch.letter === 'D' && value.pitch.octave === 3 && value.choices.includes('B:0'),
    );
    expect(message(read, 'B:0')).toBe(
      'An dieser Stelle steht im Violinschlüssel H. Hier gilt aber der Bassschlüssel, deshalb heißt die Note D.',
    );
  });
});

describe('Weit danebenliegende Notennamen', () => {
  const far = (clef: 'treble' | 'bass', correct: string, chosen: string) =>
    message(
      item(
        { type: 'NOTE_NAME', params: { clefs: [clef], maxAccidentals: 0 } },
        (value) => pitchAnswerId(value.pitch) === correct && value.choices.includes(chosen),
      ),
      chosen,
    );
  it('führt vom Ton des Schlüssels über jede Linie und jeden Zwischenraum zur Note', () => {
    expect(far('treble', 'C5', 'G:0')).toBe(
      'Im Violinschlüssel gehört die zweite Linie von unten zum G. Gehe von dort über jede Linie und jeden Zwischenraum: G – A – H – C. Hier steht C.',
    );
    expect(far('treble', 'E4', 'B:0')).toContain('G – F – E. Hier steht E.');
    expect(far('bass', 'C3', 'F:0')).toBe(
      'Im Bassschlüssel gehört die zweite Linie von oben zum F. Gehe von dort über jede Linie und jeden Zwischenraum: F – E – D – C. Hier steht C.',
    );
  });
  it('nennt die Linie des Schlüssels selbst als Ausgangspunkt', () => {
    expect(far('treble', 'G4', 'D:0')).toContain('legt der Schlüssel selbst fest. Hier steht G.');
  });
});
