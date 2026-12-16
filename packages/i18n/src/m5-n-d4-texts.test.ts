import { describe, expect, it } from 'vitest';

import authored from './authored-content.json' with { type: 'json' };
import { createContentI18n, createI18n } from './instance.ts';
import type { AppLocale } from './locale.ts';

// M5 N-D4 (Stufe 4): Texte der neuen Anwendungsquellen und ehrlich abgeschwächte Fähigkeitsziele.
const LOCALES: readonly AppLocale[] = ['de', 'en-US', 'en-GB'];
const TOPICS = [
  'simultaneous-note',
  'chord-extension',
  'secondary-dominant',
  'common-tone',
  'sonata-key-plan',
  'sonata-section',
  'partial-interval',
  'tuning-frequency',
];
const OPTIONS = ['extension-9', 'extension-b9', 'extension-sharp9', 'extension-b5'];
const content = authored as unknown as Parameters<typeof createContentI18n>[1];

describe.each(LOCALES)('M5 N-D4 Texte (%s)', (locale) => {
  const t = createI18n(locale).t as unknown as (key: string) => string;
  it('hat Frage, zwei Hinweise und Erklärung für jede neue Quelle', () => {
    for (const topic of TOPICS)
      for (const part of ['contextQuestion', 'contextHint1', 'contextHint2', 'contextExplain']) {
        const key = `exercise.${part}_${topic}`;
        expect(t(key), key).not.toBe(key);
        expect(t(key).length).toBeGreaterThan(20);
      }
    for (const key of [
      'exercise.contextQuestion_tuning-frequency_equal',
      'exercise.contextExplain_partial-interval_reduced',
      'exercise.contextSonata_themes',
      'exercise.contextSonata_motifs',
      'exercise.contextPartials',
      'exercise.contextFrequency',
      'exercise.contextVoiceUpper',
      'exercise.contextVoiceLower',
      'exercise.contextOption_secondary',
      'exercise.contextOption_hertz',
    ])
      expect(t(key), key).not.toBe(key);
  });
  it('beschriftet die Erweiterungen eindeutig mit Akkordsymbol', () => {
    const labels = OPTIONS.map((option) => t(`exercise.contextOption_${option}`));
    expect(new Set(labels).size).toBe(4);
    expect(labels.map((label) => /\((9|♭9|♯9|♭5)\)$/u.test(label))).toEqual([
      true,
      true,
      true,
      true,
    ]);
  });
  it('nennt die Sonatenform als verbreitetes Modell, nicht als feste Regel', () => {
    for (const key of [
      'exercise.contextQuestion_sonata-key-plan',
      'exercise.contextExplain_sonata-key-plan',
      'exercise.contextExplain_sonata-section',
    ])
      expect(t(key)).toMatch(locale === 'de' ? /verbreiteten Modell/u : /common model/u);
  });
  it('verwendet die britischen bzw. amerikanischen Formen', () => {
    const texts = TOPICS.flatMap((topic) =>
      ['contextHint2', 'contextExplain'].map((part) => t(`exercise.${part}_${topic}`)),
    )
      .concat(t('exercise.contextPartials'))
      .join(' ');
    if (locale === 'en-GB') {
      expect(texts).not.toMatch(/half step|leading tone|[Ii]dealized/u);
      expect(texts).toMatch(/semitone/u);
    }
    if (locale === 'en-US') expect(texts).not.toMatch(/semitone|leading note|[Ii]dealised/u);
  });
  it('schwächt die vier Ziele ohne Anwendungsform ab', () => {
    const c = createContentI18n(locale, content).t as unknown as (key: string) => string;
    const titles = [
      c('content.levelFour.units.sonata.skill3'),
      c('content.levelFour.units.analysis.skill3'),
      c('content.levelFour.units.orchestration.skill1'),
      c('content.levelFour.units.orchestration.skill2'),
    ];
    expect(titles).toEqual(
      locale === 'de'
        ? [
            'Formteile zuordnen',
            'Analysebegriffe zuordnen',
            'Tonumfang und Register erklären',
            'Verdopplungen erklären',
          ]
        : [
            'Assign formal sections',
            'Match analysis terms',
            'Explain range and register',
            'Explain doublings',
          ],
    );
  });
});
