import { describe, expect, it } from 'vitest';
import {
  choiceLabel,
  createRng,
  exerciseHints,
  expectedAnswer,
  generateExercise,
  hintText,
  intervalReadingSemitones,
  isIntervalReadingItem,
  rhythmBeatCount,
  rhythmMeter,
  type ExerciseItem,
} from '@harmonia/exercises';
import { catalogue } from './authoring.ts';

const locales = ['de', 'en-US', 'en-GB'] as const;
const setIds = [
  'fundament.reading-and-listening.exercises',
  'aural.l1.pitch-intervals.intervals.exercises',
  'rhythm.l1.simple-meter.meter.exercises',
  'rhythm.l1.simple-meter.count-in.exercises',
  'rhythm.l2.subdivision.practice.exercises',
];

function verifyNarrowing(item: ExerciseItem, distinguishingQuantity: RegExp) {
  const answer = expectedAnswer(item);
  for (const locale of locales) {
    const hint1 = hintText(item, exerciseHints(item, 1), locale);
    const hint2 = hintText(item, exerciseHints(item, 2), locale);
    const answerLabel = choiceLabel(item, answer, locale);
    expect(hint1.toLowerCase()).not.toContain(answerLabel.toLowerCase());
    const candidates = item.choices
      .map((choice) => choiceLabel(item, choice, locale))
      .filter((label) => hint2.includes(label));
    if (item.choices.length === 2) {
      expect(candidates).toHaveLength(0);
      expect(hint2).not.toMatch(distinguishingQuantity);
      continue;
    }
    expect(candidates).toHaveLength(2);
    expect(candidates).toContain(answerLabel);
    const prose = candidates.reduce((text, label) => text.replace(label, ''), hint2);
    expect(prose).not.toContain(answerLabel);
    expect(hint1 + ' ' + prose).not.toMatch(distinguishingQuantity);
  }
}

describe('M5-K1: Hinweise zählen nur als Hilfestellung', () => {
  it.each(setIds)(
    '%s: prüft jede Spezifikation über 400 Seeds in DE/US/GB',
    (id) => {
      const set = catalogue.exerciseSets.find((exerciseSet) => exerciseSet.id === id);
      if (!set) throw new Error(id);
      for (const [index, { spec }] of set.exercises.entries()) {
        for (let seed = 0; seed < 400; seed++) {
          const item = generateExercise(spec, createRng(`k1:${String(index)}:${String(seed)}`));
          if (item.type === 'INTERVAL_IDENTIFY_AURAL' || item.type === 'INTERVAL_IDENTIFY_VISUAL') {
            verifyNarrowing(
              item,
              /\d+\s*(?:Halbton|Halbtöne|half step|semitone|Stammto|letter name)/iu,
            );
          } else if (item.type === 'METER_IDENTIFY' && item.presentation !== 'pickup') {
            const count = rhythmBeatCount(item);
            const grouping = rhythmMeter(item).grouping.join(' + ');
            verifyNarrowing(
              item,
              new RegExp(
                `\\b${String(count)}\\s+(?:Grundschl|beats)|${grouping.replaceAll('+', '\\+')}`,
                'iu',
              ),
            );
          } else {
            // Auftakt, Mittippen, Tonname und Singaufgaben haben andere Ziele.
            // Prüfe auch sie auf eine vorgezogene Antwort oder eine irrtümliche Eingrenzung.
            const answer = expectedAnswer(item);
            for (const locale of locales) {
              for (const level of [1, 2] as const) {
                const hint = hintText(item, exerciseHints(item, level), locale);
                expect(hint).not.toContain(answer);
                if (item.type === 'METER_IDENTIFY' && item.presentation === 'pickup')
                  expect(hint).not.toContain(choiceLabel(item, answer, locale));
              }
            }
          }
        }
      }
    },
    30_000,
  );

  it('grenzt auch die explizite visuelle Qualitätsfrage seedabhängig ein', () => {
    const distractors = new Map<string, Set<string>>();
    const spec = {
      type: 'INTERVAL_IDENTIFY_VISUAL',
      params: { question: 'quality', intervals: ['m3', 'M3', 'P4', 'P5'] },
    } as const;
    for (let seed = 0; seed < 400; seed++) {
      const item = generateExercise(spec, createRng(seed));
      if (!isIntervalReadingItem(item)) throw new Error('Qualitätsfrage fehlt');
      verifyNarrowing(
        item,
        new RegExp(
          `\\b${String(intervalReadingSemitones(item))}\\s*(?:Halbton|Halbtöne|half step|semitone)`,
          'iu',
        ),
      );
      const answer = expectedAnswer(item);
      const hint = hintText(item, exerciseHints(item, 2), 'en-US');
      const observed = distractors.get(answer) ?? new Set<string>();
      for (const choice of item.choices)
        if (choice !== answer && hint.includes(choiceLabel(item, choice, 'en-US')))
          observed.add(choice);
      distractors.set(answer, observed);
    }
    expect(distractors.size).toBe(4);
    expect([...distractors.values()].every((options) => options.size === 3)).toBe(true);
  });

  it('behält eine Gruppierung bei, wenn mehrere Taktarten dieselbe Gruppierung haben', () => {
    const item = generateExercise(
      { type: 'METER_IDENTIFY', params: { meters: ['3/4', '3/8'] } },
      createRng(1),
    );
    for (const locale of locales)
      expect(hintText(item, exerciseHints(item, 2), locale)).toContain('1 + 1 + 1');
  });
});
