import { describe, expect, it } from 'vitest';
import { catalogue } from './authoring.ts';

/** M5 N-B4: Stufe-4-Beispiele und -Texte (A3, B3, B5, B10, B11, B12). Notenbilder: tools/m5-n-b4-examples.test.mjs. */
const card = (id: string) => catalogue.knowledgeCards.find((entry) => entry.id === id);
const CHANGED_CARDS = [
  'notation.l4.multivoice.card-voices',
  'notation.l4.multivoice.card-systems',
  'rhythm.l4.complex.card-syncopation',
  'satz.l4.figured-bass.card-bass',
  'satz.l4.figured-bass.card-six',
  'satz.l4.figured-bass.card-sixfour',
  'satz.l4.figured-bass.card-realisation',
  'acoustics.l4.tuning.card-harmonics',
  'acoustics.l4.tuning.card-purefifth',
  'acoustics.l4.tuning.card-equal',
  'acoustics.l4.tuning.card-meantone',
  'satz.l4.voice-leading.card-range',
  'instruments.l4.orchestration.card-range',
  'instruments.l4.orchestration.card-transposing',
  'forms.l4.sonata.card-recapitulation',
  'harmony.l4.applied.card-secondary',
  'harmony.l4.applied.card-pivot',
  'harmony.l4.applied.card-confirmation',
  'harmony.l4.applied.card-cadence',
  'jazzpop.l4.voicings.card-twofiveone',
  'jazzpop.l4.voicings.card-leadsheet',
  'analysis.l4.score.card-motivic',
  'analysis.l4.score.card-evidence',
  'history.l4.survey.card-context',
  'history.l4.survey.card-edition',
  'history.l4.survey.card-recording',
  'history.l4.survey.card-uncertainty',
  'aural.l4.preparation.card-dictation',
];

describe('M5 N-B4: Karten der Stufe 4', () => {
  it('setzt die überarbeiteten Karten auf Version 47', () => {
    for (const id of CHANGED_CARDS) expect(card(id)?.contentVersion, id).toBeGreaterThanOrEqual(47);
  });
  it('zeigt bei den transponierenden Instrumenten zwei Beispiele', () => {
    const examples = card('instruments.l4.orchestration.card-transposing')?.examples ?? [];
    expect(examples.map((example) => example.captionKey)).toEqual([
      'content.levelFour.units.orchestration.transposingCaption',
      'content.levelFour.units.orchestration.transposingCaption2',
    ]);
    const article = catalogue.knowledgeArticles.find(
      (entry) => entry.id === 'instruments.l4.orchestration.article',
    );
    const section = article?.sections.find((entry) =>
      entry.bodyKey.endsWith('orchestration.transposingBody'),
    );
    expect(section?.examples).toEqual(examples);
  });
  it('stellt mehrere Systeme als getrennte Stimmen dar, nicht als großes Lernbild', () => {
    const parts = catalogue.knowledgeCards
      .filter((entry) => CHANGED_CARDS.includes(entry.id))
      .flatMap((entry) =>
        entry.examples
          .filter((example) => example.score.includes('\n'))
          .map((example) => [entry.id, example.staffPresentation]),
      );
    expect(parts.length).toBeGreaterThanOrEqual(10);
    for (const [id, presentation] of parts) expect(presentation, id).toBe('parts');
  });
});

describe('M5 N-B4: Versionen', () => {
  it('hebt Katalog auf 47 und ändert nur Stufe 4', () => {
    expect(catalogue.contentVersion).toBeGreaterThanOrEqual(47);
    const records = [
      ...catalogue.skills,
      ...catalogue.exerciseSets,
      ...catalogue.knowledgeCards,
      ...catalogue.knowledgeArticles,
      ...catalogue.lessons,
    ];
    for (const record of records)
      if (record.contentVersion === 47) expect(record.id, record.id).toMatch(/\.l4\./u);
  });
});
