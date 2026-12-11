import { describe, expect, it } from 'vitest';
import { createRng, keyFifths } from '@harmonia/theory';
import {
  choiceLabel,
  evaluateExercise,
  exerciseFeedback,
  exerciseHints,
  expectedAnswer,
  generateExercise,
  hintText,
  lessonReviewItem,
  type ExerciseItem,
  type ExerciseSpec,
} from '@harmonia/exercises';
import { catalogue } from './authoring.ts';

// M5-K5: Nacharbeit der Befunde E-1 bis E-3 sowie H-12 und H-14 aus dem
// Erstdurchgang der K4-Zeilen (docs/quality/m5/stufe-2/erstdurchgang/k4-nacharbeit.md).
// Die Spezifikationen kommen aus dem Katalog; geprüft werden Erst- und Wiederholungsaufgabe.
const locales = ['de', 'en-US', 'en-GB'] as const;
const seeds = Array.from({ length: 64 }, (_, i) => i + 1);

function items(spec: ExerciseSpec): ExerciseItem[] {
  return seeds.flatMap((seed) => {
    const initial = generateExercise(spec, createRng(seed));
    try {
      return [
        initial,
        lessonReviewItem({ id: 'm5.k5', contentVersion: 1, exercises: [spec] }, seed, 0),
      ];
    } catch {
      return [initial];
    }
  });
}

function setsWith(type: string) {
  return catalogue.exerciseSets.flatMap((set) =>
    set.exercises
      .filter(({ spec }) => spec.type === type)
      .map(({ spec }) => ({ id: set.id, spec })),
  );
}

const chordSets = [...setsWith('CHORD_IDENTIFY'), ...setsWith('CHORD_BUILD')];
const explanation = (item: ExerciseItem, locale: (typeof locales)[number]) =>
  exerciseFeedback(item, evaluateExercise(item, expectedAnswer(item)), locale).message;

describe('M5-K5 E-1: Akkordname am Satzanfang groß', () => {
  const lowerAdjective = /^(?!\p{Ll}\S*-)\p{Ll}/u;
  it('lässt Moll-Tonartnamen klein', () => {
    const minor = chordSets
      .filter(({ id }) => id === 'chords.l2.inversions.apply.exercises')
      .flatMap(({ spec }) => items(spec))
      .map((item) => hintText(item, exerciseHints(item, 3), 'de'))
      .find((text) => /^[a-h]\S*-Moll-Dreiklang/u.test(text));
    expect(minor).toBeDefined();
  });
  it('hat Akkordsätze im Katalog', () => {
    expect(chordSets.length).toBeGreaterThan(10);
  });
  it.each(chordSets)('$id', ({ spec }) => {
    for (const item of items(spec))
      for (const locale of locales) {
        // Ein Adjektiv am Satzanfang muss groß stehen. Moll-Tonartnamen wie „c-Moll-…“
        // bleiben klein, weil der Kleinbuchstabe im Deutschen Moll kennzeichnet.
        const solution = hintText(item, exerciseHints(item, 3), locale);
        expect(solution, solution).not.toMatch(lowerAdjective);
        expect(explanation(item, locale)).not.toMatch(/! (?!\p{Ll}\S*-)\p{Ll}/u);
      }
  });
});

describe('M5-K5 E-3/H-14: Hinweis 2 verrät bei Akkorderkennung keine Lösung', () => {
  const identify = setsWith('CHORD_IDENTIFY');
  it.each(identify)('$id', ({ spec }) => {
    for (const item of items(spec)) {
      if (item.type !== 'CHORD_IDENTIFY') throw new Error('falscher Typ');
      for (const locale of locales) {
        const hint = hintText(item, exerciseHints(item, 2), locale);
        const labels = item.choices.map((choice) => choiceLabel(item, choice, locale));
        // Optionsnamen können Teil eines anderen sein („C-Moll-Dreiklang“ in „…, erste
        // Umkehrung“). Deshalb wird die Kandidatenliste des Hinweises genau zerlegt.
        const list = /: (.+)\.$/u.exec(hint)?.[1];
        const named = list ? list.split(' / ') : [];
        if (item.choices.length === 2)
          expect(
            labels.some((label) => hint.includes(label)),
            hint,
          ).toBe(false);
        else {
          expect(named, hint).toHaveLength(2);
          for (const label of named) expect(labels, hint).toContain(label);
          expect(named, hint).toContain(choiceLabel(item, expectedAnswer(item), locale));
        }
        expect(hint).not.toMatch(/Von dort brauchst du|Bestimme .*Terz|you need|Find .*third/u);
      }
    }
  });
});

describe('M5-K5 H-12: Erkennungsaufgaben ohne Satz zu geschriebenen Antworten', () => {
  const writing = /Beim Schreiben zählen|Written answers require/u;
  it.each(chordSets)('$id', ({ spec }) => {
    for (const item of items(spec))
      for (const locale of locales) {
        if (item.type === 'CHORD_IDENTIFY') expect(explanation(item, locale)).not.toMatch(writing);
        else expect(explanation(item, locale)).toMatch(writing);
      }
  });
});

describe('M5-K5 E-2: Quintnachbar aufwärts von einer b-Tonart', () => {
  const sets = setsWith('CONTEXT_CHOICE').filter(({ spec }) =>
    JSON.stringify(spec).includes('fifth-neighbour'),
  );
  it('findet den Satz scales.l2.keys.practice', () => {
    expect(sets.map(({ id }) => id)).toContain('scales.l2.keys.practice.exercises');
  });
  it.each(sets)('$id', ({ spec }) => {
    let fromFlat = 0;
    for (const item of items(spec)) {
      const hint = hintText(item, exerciseHints(item, 1), 'de');
      expect(hint).not.toContain('um ein Kreuz');
      expect(hint).toContain('Das kann zuerst ein vorhandenes b entfernen.');
      expect(hintText(item, exerciseHints(item, 1), 'en-US')).toContain(
        'This can first remove an existing flat.',
      );
      const source = (
        item as { source?: { key?: Parameters<typeof keyFifths>[0]; direction?: number } }
      ).source;
      if (source?.key && source.direction === 1 && keyFifths(source.key) < 0) fromFlat++;
    }
    expect(fromFlat).toBeGreaterThan(0);
  });
});
