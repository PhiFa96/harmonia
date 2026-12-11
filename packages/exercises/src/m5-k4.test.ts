import { describe, expect, it } from 'vitest';
import { createRng } from '@harmonia/theory';
import {
  evaluateExercise,
  exerciseFeedback,
  exerciseHints,
  exercisePrompt,
  expectedAnswer,
  generateExercise,
  hintText,
  type ExerciseItem,
  type ExerciseSpec,
} from './index.ts';
import { contextSourceText } from './context-text.ts';

// M5-K4: Nacharbeit der Stufe-2-Befunde C-1 bis G-3 und H-5
// (docs/quality/m5/stufe-2/erstdurchgang/uebrige-pakete.md). Spezifikationen wie im Katalog.
const locales = ['de', 'en-US', 'en-GB'] as const;
const seeds = Array.from({ length: 64 }, (_, i) => i + 1);

function items(spec: ExerciseSpec): ExerciseItem[] {
  return seeds.map((seed) => generateExercise(spec, createRng(seed)));
}
function texts(item: ExerciseItem, locale: (typeof locales)[number]) {
  return [
    exercisePrompt(item, locale),
    hintText(item, exerciseHints(item, 1), locale),
    hintText(item, exerciseHints(item, 2), locale),
    hintText(item, exerciseHints(item, 3), locale),
    exerciseFeedback(item, evaluateExercise(item, expectedAnswer(item)), locale).message,
  ].join('\n');
}

describe('M5-K4 C-1: Moll-Klausel nur in Molltonarten', () => {
  const minorClause = /Moll ist|natürliches Moll|natural minor|Minor means/u;
  it.each([
    {
      type: 'CHORD_BUILD',
      params: {
        clefs: ['treble'],
        range: { minMidi: 60, maxMidi: 84 },
        maxAccidentals: 1,
        types: ['major', 'minor', 'diminished'],
        inversions: [0],
        diatonic: true,
      },
    },
    { type: 'CONTEXT_CHOICE', params: { topics: ['diatonic-triad'] } },
  ] as ExerciseSpec[])('$type', (spec) => {
    let major = 0,
      minor = 0;
    for (const item of items(spec)) {
      const mode =
        item.type === 'CHORD_BUILD'
          ? item.diatonic?.key.mode
          : item.type === 'CONTEXT_CHOICE' && item.source.kind === 'key'
            ? item.source.key.mode
            : undefined;
      expect(mode).toBeDefined();
      for (const locale of locales) {
        const prompt = exercisePrompt(item, locale);
        if (mode === 'minor') expect(prompt, prompt).toMatch(minorClause);
        else expect(prompt, prompt).not.toMatch(minorClause);
      }
      if (mode === 'minor') minor++;
      else major++;
    }
    expect(major).toBeGreaterThan(0);
    expect(minor).toBeGreaterThan(0);
  });
});

describe('M5-K4 C-2/C-3: Akkordtonrollen in reiner Grundstellung', () => {
  const spec = {
    type: 'CONTEXT_CHOICE',
    params: { topics: ['chord-member'], rootPosition: true },
  } as ExerciseSpec;
  it('nennt keine wechselnde Lage und keine Engine', () => {
    for (const item of items(spec))
      for (const locale of locales) {
        const all = texts(item, locale);
        expect(all).not.toMatch(
          /Lage kann wechseln|inversion can vary|gedanklich in Grundstellung/u,
        );
        expect(all).not.toMatch(/tiefste Ton kann eine andere|lowest note may have a different/u);
        expect(all).not.toMatch(/\bEngine\b|\bengine\b/u);
      }
  });
  it('behält den Umkehrungshinweis, wenn Umkehrungen möglich sind', () => {
    const mixed = items({
      type: 'CONTEXT_CHOICE',
      params: { topics: ['chord-member'] },
    });
    for (const item of mixed) {
      expect(exercisePrompt(item, 'de')).toContain('Die Lage kann wechseln.');
      expect(texts(item, 'en-US')).not.toMatch(/\bengine\b/u);
    }
  });
});

describe('M5-K4 S-4: Tonleitern als vollständige Nominalphrase', () => {
  it.each(['major', 'naturalMinor', 'harmonicMinor', 'melodicMinor'] as const)('%s', (type) => {
    const spec = {
      type: 'SCALE_BUILD',
      params: {
        clefs: ['treble'],
        range: { minMidi: 60, maxMidi: 84 },
        maxAccidentals: 1,
        fifths: [-3, -2, -1, 0, 1, 2, 3],
        types: [type],
        direction: 'both',
      },
    } as ExerciseSpec;
    for (const item of items(spec)) {
      expect(exercisePrompt(item, 'de')).toMatch(/^Schreibe die (?:\S+ )?(?:Dur|Moll)tonleiter /u);
      for (const locale of ['en-US', 'en-GB'] as const)
        expect(exercisePrompt(item, locale)).toMatch(/^Write the (?:\S+ )?(?:major|minor) scale /u);
      for (const locale of locales) {
        const explanation = exerciseFeedback(
          item,
          evaluateExercise(item, expectedAnswer(item)),
          locale,
        ).message;
        expect(explanation, explanation).toMatch(/(?:^|\n|\. )(?:Die|The) \S+/u);
        expect(explanation).not.toMatch(
          /(?:^|: |\. )(?:natürliches|harmonisches|melodisches) Moll /u,
        );
        expect(explanation).not.toMatch(
          /(?:^|: |\. )(?:major|natural minor|harmonic minor|melodic minor) (?:ascending|descending)/u,
        );
      }
    }
  });
});

describe('M5-K4 A-1 und H-5: Hörfragen zu Dreiklängen', () => {
  const base = {
    clefs: ['treble'],
    range: { minMidi: 60, maxMidi: 84 },
    maxAccidentals: 1,
    presentation: 'aural',
  };
  it('verwendet keinen ungebeugten Genitiv „des Akkord“', () => {
    for (const item of items({
      type: 'CHORD_IDENTIFY',
      params: { ...base, types: ['major', 'minor'], inversions: [0, 1, 2] },
    } as ExerciseSpec))
      expect(texts(item, 'de')).not.toMatch(/des Akkord\b/u);
  });
  it('fragt bei reiner Grundstellung nicht nach der Umkehrung', () => {
    for (const item of items({
      type: 'CHORD_IDENTIFY',
      params: { ...base, types: ['major', 'minor', 'diminished', 'augmented'], inversions: [0] },
    } as ExerciseSpec)) {
      expect(exercisePrompt(item, 'de')).toContain('in Grundstellung. Welche Art hörst du?');
      for (const locale of ['en-US', 'en-GB'] as const)
        expect(exercisePrompt(item, locale)).toContain(
          'in root position. Which quality do you hear?',
        );
    }
  });
});

describe('M5-K4 G-1/G-2: Quellenvergleich mit zeitnahen Jahren', () => {
  const spec = {
    type: 'CONTEXT_CHOICE',
    params: { topics: ['source-comparison'] },
  } as ExerciseSpec;
  it('erzeugt höchstens zwei Jahre Abstand und eigene Sätze für gleiche Angaben', () => {
    let agree = 0;
    for (const item of items(spec)) {
      if (item.type !== 'CONTEXT_CHOICE' || item.source.kind !== 'document')
        throw new Error('Dokumentquelle erwartet');
      const { year, secondYear = year, relation } = item.source;
      expect(secondYear - year).toBeGreaterThanOrEqual(0);
      expect(secondYear - year).toBeLessThanOrEqual(2);
      const answer = expectedAnswer(item);
      if (relation === 'same-event')
        expect(answer).toBe(
          year === secondYear ? 'comparison:agreement-not-proof' : 'comparison:unresolved-conflict',
        );
      for (const locale of locales) {
        const source = contextSourceText(item, locale);
        expect(source).not.toMatch(/(\d{4}) (?:beziehungsweise|and) \1/u);
        expect(source).not.toMatch(/aus \d{4}/u);
      }
      if (relation === 'same-event' && year === secondYear) {
        agree++;
        expect(contextSourceText(item, 'de')).toContain(`übereinstimmend auf ${String(year)}`);
        expect(contextSourceText(item, 'en-US')).toContain(
          `both date the same performance to ${String(year)}`,
        );
      }
    }
    expect(agree).toBeGreaterThan(0);
  });
});

describe('M5-K4 S-5: amerikanische Schreibweise in Aufgabentexten', () => {
  it.each(['fifth-neighbour', 'jazz-roots', 'jazz-source', 'source-comparison'] as const)(
    '%s',
    (topic) => {
      for (const item of items({
        type: 'CONTEXT_CHOICE',
        params: { topics: [topic] },
      })) {
        const us = [
          texts(item, 'en-US'),
          item.type === 'CONTEXT_CHOICE' ? contextSourceText(item, 'en-US') : '',
        ].join('\n');
        expect(us).not.toMatch(/neighbour|programme|colour/u);
      }
    },
  );
  it('en-GB behält die britischen Formen', () => {
    const [item] = items({
      type: 'CONTEXT_CHOICE',
      params: { topics: ['fifth-neighbour'] },
    });
    if (!item) throw new Error('Aufgabe erwartet');
    expect(texts(item, 'en-GB')).toContain('Neighbouring');
    expect(texts(item, 'en-US')).toContain('Neighboring');
  });
});
