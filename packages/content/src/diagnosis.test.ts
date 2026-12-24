import { createRng, midi, parseInterval, semitones } from '@harmonia/theory';
import {
  choiceLabel,
  diagnoseAnswer,
  evaluateExercise,
  expectedAnswer,
  generateExercise,
  isIntervalReadingItem,
} from '@harmonia/exercises';
import type { ExerciseItem } from '@harmonia/exercises';
import { describe, expect, it } from 'vitest';
import { catalogue } from './authoring.ts';

const LOCALES = ['de', 'en-US', 'en-GB'] as const;
const levels = new Map(
  catalogue.lessons.flatMap((lesson) => lesson.exerciseSetIds.map((id) => [id, lesson.unitId])),
);
/** Alle Aufgaben der ersten App (Stufen 1–2) mit jeder falschen Auswahlantwort. */
function* wrongAnswers(): Generator<{ item: ExerciseItem; answer: string }> {
  for (const set of catalogue.exerciseSets) {
    if (!/\.l[12]\./.test(levels.get(set.id) ?? '')) continue;
    for (const { spec } of set.exercises)
      for (let seed = 0; seed < 4; seed++) {
        const item = generateExercise(spec, createRng(`${set.id}:${String(seed)}`));
        if (!('choices' in item)) continue;
        for (const answer of item.choices)
          if (answer !== expectedAnswer(item) && evaluateExercise(item, answer).validAnswer)
            yield { item, answer };
      }
  }
}
describe('Diagnose falscher Antworten über den Katalog', () => {
  it('liefert in jeder Sprache vollständige Sätze ohne offene Platzhalter', () => {
    let count = 0;
    for (const { item, answer } of wrongAnswers())
      for (const locale of LOCALES) {
        const diagnosis = diagnoseAnswer(item, evaluateExercise(item, answer), locale);
        if (!diagnosis) continue;
        count++;
        const message = diagnosis.message ?? '';
        expect(message, `${item.type} ${answer}`).toMatch(
          /^(?:\p{Lu}|[a-h](?:is|es|s)*[¹²³\d]? ).*[.!?]$/su,
        );
        expect(message).not.toMatch(/\{\{|\$t\(|undefined|NaN|diagnosis\.|glossary:|content\./);
      }
    expect(count).toBeGreaterThan(1000);
  });
  it('erklärt jeden falsch gelesenen Notennamen im Notensystem', () => {
    let count = 0;
    for (const { item, answer } of wrongAnswers()) {
      if (item.type !== 'NOTE_NAME' || item.question || item.presentation) continue;
      count++;
      for (const locale of LOCALES)
        expect(
          diagnoseAnswer(item, evaluateExercise(item, answer), locale)?.message,
          `${answer} statt ${expectedAnswer(item)}`,
        ).toBeTruthy();
    }
    expect(count).toBeGreaterThan(50);
  });
  it('spielt im Vergleich genau das gewählte und das richtige Intervall', () => {
    let count = 0;
    for (const { item, answer } of wrongAnswers()) {
      if (item.type !== 'INTERVAL_IDENTIFY_AURAL' && item.type !== 'INTERVAL_IDENTIFY_VISUAL')
        continue;
      if (isIntervalReadingItem(item) && item.question !== 'quality') continue;
      const comparison = diagnoseAnswer(item, evaluateExercise(item, answer), 'de')?.comparison;
      const distance = (id: string) => Math.abs(semitones(parseInterval(id)));
      if (distance(answer) === distance(expectedAnswer(item))) {
        expect(comparison).toBeUndefined();
        continue;
      }
      if (!comparison) throw new Error('Hörvergleich fehlt');
      const { chosen, correct } = comparison;
      if (!('from' in chosen) || !('to' in chosen) || !('from' in correct) || !('to' in correct))
        throw new Error('Intervall erwartet');
      count++;
      expect(Math.abs(midi(chosen.to) - midi(chosen.from))).toBe(distance(answer));
      expect(Math.abs(midi(correct.to) - midi(correct.from))).toBe(distance(expectedAnswer(item)));
      expect(chosen.from).toEqual(correct.from);
      expect(comparison.chosenLabel).toBe(choiceLabel(item, answer, 'de'));
    }
    expect(count).toBeGreaterThan(50);
  });
  it('spielt im Akkordvergleich die Töne der gewählten Antwort nach eigener Tabelle', () => {
    const steps: Record<string, readonly number[]> = {
      major: [0, 4, 7],
      minor: [0, 3, 7],
      diminished: [0, 3, 6],
      augmented: [0, 4, 8],
    };
    let count = 0;
    for (const { item, answer } of wrongAnswers()) {
      if (item.type !== 'CHORD_IDENTIFY') continue;
      const comparison = diagnoseAnswer(item, evaluateExercise(item, answer), 'de')?.comparison;
      if (!comparison || !('pitches' in comparison.chosen) || !('chord' in comparison.chosen))
        continue;
      const { chord, pitches } = comparison.chosen;
      const expected = steps[chord.type];
      if (!expected) throw new Error(`Unerwartete Akkordart ${chord.type}`);
      count++;
      const root = midi({ ...chord.root, octave: 4 });
      const sounding = pitches.map((pitch) => (midi(pitch) - root + 120) % 12);
      expect([...sounding].sort((a, b) => a - b)).toEqual([...expected]);
      expect(sounding[0]).toBe(expected[chord.inversion]);
    }
    expect(count).toBeGreaterThanOrEqual(30);
  });
  it('schweigt bei richtigen und ungültigen Antworten', () => {
    const set = catalogue.exerciseSets[0];
    const spec = set?.exercises[0]?.spec;
    if (!spec) throw new Error('Fixture');
    const item = generateExercise(spec, createRng(1));
    expect(
      diagnoseAnswer(item, evaluateExercise(item, expectedAnswer(item)), 'de'),
    ).toBeUndefined();
    expect(diagnoseAnswer(item, evaluateExercise(item, 'unsinn'), 'de')).toBeUndefined();
  });
});
