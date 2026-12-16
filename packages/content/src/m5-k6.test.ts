import { describe, expect, it } from 'vitest';
import { createRng } from '@harmonia/theory';
import {
  choiceLabel,
  exerciseHints,
  contextSourceText,
  exercisePrompt,
  generateExercise,
  hintText,
  lessonReviewItem,
  type ExerciseItem,
  type ExerciseSpec,
} from '@harmonia/exercises';
import { catalogue } from './authoring.ts';

// M5-K6: offene Sprachhinweise aus dem Erstdurchgang der Stufen 1–2
// (docs/quality/m5/k6-pr-beschreibung.md). Spezifikationen aus dem Katalog, Erst- und
// Wiederholungsaufgabe, 64 Seeds.
const locales = ['de', 'en-US', 'en-GB'] as const;
const seeds = Array.from({ length: 64 }, (_, i) => i + 1);

function items(spec: ExerciseSpec): ExerciseItem[] {
  return seeds.flatMap((seed) => {
    const initial = generateExercise(spec, createRng(seed));
    try {
      return [
        initial,
        lessonReviewItem({ id: 'm5.k6', contentVersion: 1, exercises: [spec] }, seed, 0),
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

describe('M5-K6 H-7: englische Schreibaufgaben nennen den Akkord mit Artikel', () => {
  const build = setsWith('CHORD_BUILD');
  it('hat Schreibsätze im Katalog', () => {
    expect(build.map(({ id }) => id)).toContain('chords.l2.qualities.apply.exercises');
  });
  it.each(build)('$id', ({ spec }) => {
    let vowel = 0;
    for (const item of items(spec)) {
      // Diatonische Aufgaben nennen keinen Akkordnamen („Build the diatonic triad …“).
      if ('diatonic' in item) continue;
      for (const locale of ['en-US', 'en-GB'] as const) {
        const prompt = exercisePrompt(item, locale);
        const match = /^Write (an?) ([A-G])/u.exec(prompt);
        if (!match) throw new Error(`Frage ohne Artikel: ${prompt}`);
        const [, article, letter] = match as unknown as [string, string, string];
        expect(article, prompt).toBe(/[AEF]/u.test(letter) ? 'an' : 'a');
        if (article === 'an') vowel++;
      }
      expect(exercisePrompt(item, 'de')).toMatch(/^Schreibe diese/u);
    }
    expect(
      vowel + items(spec).filter((item) => 'diatonic' in item && item.diatonic).length,
    ).toBeGreaterThan(0);
  });
});

describe('M5-K6 N-1d: Hinweis 1 nennt nur bei Vorzeichen ein Versetzungszeichen', () => {
  const sets = [...setsWith('NOTE_NAME'), ...setsWith('NOTE_PLACE')];
  it.each(sets)('$id', ({ spec }) => {
    for (const item of items(spec)) {
      if (!('pitch' in item) || item.type === 'KEY_FIND') continue;
      const natural = item.pitch.alter === 0;
      expect(hintText(item, exerciseHints(item, 1), 'de').includes('Versetzungszeichen')).toBe(
        !natural,
      );
      for (const locale of ['en-US', 'en-GB'] as const)
        expect(hintText(item, exerciseHints(item, 1), locale).includes('accidental')).toBe(
          !natural,
        );
    }
  });
});

describe('M5-K6 H3: Wiederholungszeichen klein wie die übrigen Taktstriche', () => {
  it('rhythm.l1.values.fill.exercises', () => {
    const set = catalogue.exerciseSets.find(({ id }) => id === 'rhythm.l1.values.fill.exercises');
    if (!set) throw new Error('Übungssatz fehlt');
    let found = 0;
    for (const { spec } of set.exercises)
      for (const item of items(spec)) {
        if (item.type !== 'KNOWLEDGE_MC') continue;
        for (const locale of ['en-US', 'en-GB'] as const) {
          const labels = item.choices.map((choice) => choiceLabel(item, choice, locale));
          for (const label of labels)
            if (label.includes('repeat sign')) {
              expect(label).toMatch(/^(?:start|end) repeat sign$/u);
              found++;
            }
          expect(hintText(item, exerciseHints(item, 2), locale)).not.toMatch(
            /(?:Start|End) repeat sign/u,
          );
        }
      }
    expect(found).toBeGreaterThan(0);
  });
});

describe('M5-K6 H-6 und H-10: Merkmal und Halbtonmuster in Quellenfragen', () => {
  const context = setsWith('CONTEXT_CHOICE');
  const shownText = (item: ExerciseItem, locale: (typeof locales)[number]) => {
    if (item.type !== 'CONTEXT_CHOICE') throw new Error('falscher Typ');
    return [
      exercisePrompt(item, locale),
      contextSourceText(item, locale),
      ...item.choices.map((choice) => choiceLabel(item, choice, locale)),
    ].join('\n');
  };
  it.each(context)('$id', ({ spec }) => {
    for (const item of items(spec))
      for (const locale of locales) {
        const shown = shownText(item, locale);
        expect(shown).not.toMatch(/Merkmal: Erweiterte|feature: Expanded/u);
        expect(shown).not.toContain('Semitone steps:');
        if (locale === 'en-US') expect(shown).not.toContain('Step sizes in semitones');
        if (locale === 'en-GB') expect(shown).not.toContain('Step sizes in half steps');
      }
  });
  it('zeigt die neuen Formen tatsächlich', () => {
    const shown = context.flatMap(({ spec }) =>
      items(spec).flatMap((item) =>
        locales.map((locale) => [locale, shownText(item, locale)] as const),
      ),
    );
    expect(shown.some(([l, s]) => l === 'de' && s.includes('Merkmal: erweiterte'))).toBe(true);
    expect(shown.some(([l, s]) => l === 'en-US' && s.includes('Step sizes in half steps:'))).toBe(
      true,
    );
    expect(shown.some(([l, s]) => l === 'en-GB' && s.includes('Step sizes in semitones:'))).toBe(
      true,
    );
    // Rendert alle Quellenfragen in drei Sprachen: allein etwa 3,5 s, unter Parallellast mehr.
  }, 30_000);
});
