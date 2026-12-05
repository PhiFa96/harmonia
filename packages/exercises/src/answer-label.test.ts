import { describe, expect, it } from 'vitest';
import { createRng } from '@harmonia/theory';
import {
  answerLabel,
  choiceLabel,
  expectedAnswer,
  generateExercise,
  type ExerciseItem,
  type ExerciseSpec,
} from './index.ts';

const locales = ['de', 'en-US', 'en-GB'] as const;
const unknown = ['Unbekannte Antwort', 'Unknown answer'];

// Freie Eingaben ohne Auswahl: die Lösung muss trotzdem lesbar beschrieben werden (M5-Befund W).
const freeInputs: readonly ExerciseSpec[] = [
  {
    type: 'KEY_FIND',
    params: { clefs: ['treble'], range: { minMidi: 60, maxMidi: 71 }, maxAccidentals: 1 },
  },
  {
    type: 'NOTE_PLACE',
    params: { clefs: ['treble', 'bass'], range: { minMidi: 57, maxMidi: 64 }, maxAccidentals: 1 },
  },
  {
    type: 'INTERVAL_BUILD',
    params: {
      clefs: ['treble'],
      range: { minMidi: 60, maxMidi: 84 },
      maxAccidentals: 1,
      intervals: ['m3', 'M3', 'P5'],
      direction: 'up',
    },
  },
  {
    type: 'CHORD_BUILD',
    params: {
      clefs: ['treble'],
      range: { minMidi: 60, maxMidi: 84 },
      maxAccidentals: 1,
      types: ['major', 'minor'],
      inversions: [0],
    },
  },
  {
    type: 'SCALE_BUILD',
    params: {
      clefs: ['treble'],
      range: { minMidi: 60, maxMidi: 84 },
      maxAccidentals: 1,
      types: ['major'],
      direction: 'ascending',
      fifths: [-1, 0, 1],
    },
  },
  { type: 'KEYSIG_BUILD', params: { fifths: [-2, 0, 3] } },
  { type: 'MELODY_DICTATION', params: { level: 2 } },
  { type: 'RHYTHM_DICTATION', params: { level: 2 } },
  {
    type: 'RHYTHM_TAP',
    params: { meters: ['2/4', '3/4', '4/4'], tempos: [72], level: 'quarters', rests: false },
  },
  {
    type: 'SIGHT_SING',
    params: { level: 1, clefs: ['treble'], range: { minMidi: 60, maxMidi: 76 }, maxAccidentals: 0 },
  },
  {
    type: 'SING_INTERVAL',
    params: {
      level: 1,
      clefs: ['treble'],
      range: { minMidi: 60, maxMidi: 76 },
      maxAccidentals: 0,
      intervals: ['m3', 'P5'],
    },
  },
  {
    type: 'PLAY_BACK',
    params: {
      level: 2,
      clefs: ['treble'],
      range: { minMidi: 60, maxMidi: 76 },
      maxAccidentals: 0,
      intervals: ['M2', 'P4'],
    },
  },
  { type: 'MATCH', params: { topics: ['rests'], maxDots: 0, count: 3 } },
  { type: 'ORDER', params: { topics: ['noteValues'], maxDots: 0, count: 4, direction: 'both' } },
];

function spec(type: ExerciseSpec['type']): ExerciseSpec {
  const found = freeInputs.find((entry) => entry.type === type);
  if (!found) throw new Error(`Spezifikation ${type} fehlt`);
  return found;
}
function first(items: readonly ExerciseItem[]): ExerciseItem {
  const [item] = items;
  if (!item) throw new Error('Keine Aufgabe erzeugt');
  return item;
}
function items(spec: ExerciseSpec): ExerciseItem[] {
  return Array.from({ length: 12 }, (_, seed) => generateExercise(spec, createRng(seed + 1)));
}

describe('answerLabel', () => {
  it.each(freeInputs.map((entry) => [entry.type, entry] as const))(
    'beschreibt die Lösung von %s in allen Sprachen',
    (_, entry) => {
      for (const item of items(entry))
        for (const locale of locales) {
          const label = answerLabel(item, expectedAnswer(item), locale);
          expect(label.trim()).not.toBe('');
          expect(unknown).not.toContain(label);
        }
    },
  );

  it('benennt bei KEY_FIND die Taste mit der Schreibweise des Ziels', () => {
    const [item] = items(spec('KEY_FIND')).filter(
      (entry) => entry.type === 'KEY_FIND' && entry.pitch.alter === -1,
    );
    if (item?.type !== 'KEY_FIND') throw new Error('Kein Ziel mit ♭ erzeugt');
    const label = answerLabel(item, expectedAnswer(item), 'en-US');
    expect(label).toContain('♭');
    // Eine fremde Taste wird ohne Bezug auf das Ziel benannt.
    expect(answerLabel(item, 'key:62', 'de')).toBe('d¹');
  });

  it('nennt Rhythmus-Anschläge und Pulsschläge getrennt', () => {
    const rhythm = first(items(spec('RHYTHM_TAP')));
    const pulse = first(
      items({
        type: 'RHYTHM_TAP',
        params: { meters: ['4/4'], tempos: [72], level: 'pulse', rests: false, toleranceMs: 160 },
      }),
    );
    expect(answerLabel(rhythm, expectedAnswer(rhythm), 'de')).toMatch(/Notenanf.+: 0, .+ ms$/u);
    expect(answerLabel(pulse, expectedAnswer(pulse), 'de')).toBe(
      '4 gleichmäßige Grundschläge: 0, 833, 1667, 2500 ms',
    );
    expect(answerLabel(pulse, expectedAnswer(pulse), 'en-GB')).toBe(
      '4 steady beats: 0, 833, 1667, 2500 ms',
    );
  });

  it('ordnet beim Zuordnen jedem Begriff seine Erklärung zu', () => {
    const item = first(items(spec('MATCH')));
    if (item.type !== 'MATCH') throw new Error('Zuordnung erwartet');
    const label = answerLabel(item, expectedAnswer(item), 'en-GB');
    expect(label.split(' · ')).toHaveLength(item.facts.length);
    expect(label).toMatch(/rest – Silence for/u);
  });

  it('weist ungültige Antworten zurück und übernimmt Auswahlantworten unverändert', () => {
    for (const entry of freeInputs)
      for (const item of items(entry).slice(0, 2))
        expect(answerLabel(item, 'ungültig', 'de')).toBe('Unbekannte Antwort');
    const choice = generateExercise(
      { type: 'INTERVAL_IDENTIFY_VISUAL', params: { intervals: ['M3', 'P5'] } },
      createRng(3),
    );
    const answer = expectedAnswer(choice);
    for (const locale of locales)
      expect(answerLabel(choice, answer, locale)).toBe(choiceLabel(choice, answer, locale));
  });
});
