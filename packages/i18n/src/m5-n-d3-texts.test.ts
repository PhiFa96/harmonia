import { describe, expect, it } from 'vitest';

import authored from './authored-content.json' with { type: 'json' };
import { createContentI18n, createI18n } from './instance.ts';
import type { AppLocale } from './locale.ts';

// M5 N-D3 (Stufe 3): Texte der neuen Anwendungsquellen und ehrlich abgeschwächte Fähigkeitsziele.
const LOCALES: readonly AppLocale[] = ['de', 'en-US', 'en-GB'];
const TOPICS = [
  'mode-identify',
  'common-chord',
  'leading-tone-target',
  'motif-relation',
  'period-ending',
  'edition-evidence',
  'lead-sheet-symbol',
];
const OPTIONS = [
  'motif-repetition',
  'motif-shift',
  'motif-variation',
  'period-open-closed',
  'period-open-open',
  'period-closed-open',
  'period-closed-closed',
  'edition-editorial',
  'edition-source-reading',
  'edition-unresolved',
  'edition-later-layer',
];
const content = authored as unknown as Parameters<typeof createContentI18n>[1];

describe.each(LOCALES)('M5 N-D3 Texte (%s)', (locale) => {
  const t = createI18n(locale).t as unknown as (key: string) => string;
  it('hat Frage, zwei Hinweise und Erklärung für jede neue Quelle', () => {
    for (const topic of TOPICS)
      for (const part of ['contextQuestion', 'contextHint1', 'contextHint2', 'contextExplain']) {
        const key = `exercise.${part}_${topic}`;
        expect(t(key), key).not.toBe(key);
        expect(t(key).length).toBeGreaterThan(20);
      }
  });
  it('beschriftet die Optionen eindeutig', () => {
    const labels = OPTIONS.map((option) => t(`exercise.contextOption_${option}`));
    expect(
      labels.every((label, index) => label !== `exercise.contextOption_${OPTIONS[index] ?? ''}`),
    ).toBe(true);
    expect(new Set(labels).size).toBe(labels.length);
  });
  it('kennzeichnet die Editionsfälle als fiktiv', () => {
    for (const finding of ['bracketed', 'reported', 'unreported', 'corrected'])
      expect(t(`exercise.contextEdition_${finding}`)).toMatch(
        /^(Fiktiver Lehrfall|Fictional teaching case):/,
      );
  });
  it('schwächt die drei Ziele ohne Anwendungsform ab', () => {
    const c = createContentI18n(locale, content).t as unknown as (key: string) => string;
    const titles = [
      c('content.levelThree.units.harmonyModulation.skill2'),
      c('content.levelThree.units.formsPhrases.skill2'),
      c('content.levelThree.units.formsDesigns.skill1'),
    ];
    expect(titles).toEqual(
      locale === 'de'
        ? [
            'Tonikalisierung und Modulation begrifflich trennen',
            'Phrase und Vordersatz beschreiben',
            'Zwei- und dreiteilige Form unterscheiden',
          ]
        : [
            `Distinguish ${locale === 'en-GB' ? 'tonicisation' : 'tonicization'} and modulation as concepts`,
            'Describe phrase and antecedent',
            'Tell binary and ternary form apart',
          ],
    );
  });
});
