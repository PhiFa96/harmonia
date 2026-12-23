import { describe, expect, it } from 'vitest';
import { catalogue } from './authoring.ts';

/** M5 N-BG3: Graph (A7-Rest) und gleiche Beispiele in Karte und Artikel. Notenbilder: tools/m5-n-bg3-examples.test.mjs. */
const skill = (id: string) => catalogue.skills.find((entry) => entry.id === id);

describe('M5 N-BG3: Graph (A7-Rest)', () => {
  it('bindet die Analyse an Formen und Kadenzen der Stufe 3 statt an die Sonatenform', () => {
    expect(skill('analysis.l4.score.s1')?.prerequisites).toEqual([
      'forms.l3.designs.s3',
      'harmony.l3.cadences.s3',
    ]);
  });
  it('bindet den Geschichtsüberblick nur an die Quellenmethoden', () => {
    expect(skill('history.l4.survey.s1')?.prerequisites).toEqual(['history.l3.methods.s3']);
  });
  it('setzt beide Fähigkeiten auf Version 46', () => {
    for (const id of ['analysis.l4.score.s1', 'history.l4.survey.s1'])
      expect(skill(id)?.contentVersion, id).toBe(46);
  });
});

describe('M5 N-BG3: Kartenbeispiele', () => {
  it('Karten und Artikelabschnitte zeigen in den Stufen 3–4 dasselbe Beispiel', () => {
    const cards = new Map(
      catalogue.knowledgeCards.map((entry) => [entry.titleKey, entry.examples] as const),
    );
    for (const article of catalogue.knowledgeArticles) {
      if (!/\.l[34]\./u.test(article.id)) continue;
      for (const section of article.sections) {
        const expected = cards.get(section.headingKey);
        if (expected)
          expect(section.examples, `${article.id} ${section.headingKey}`).toEqual(expected);
      }
    }
  });
});

describe('M5 N-BG3: Versionen', () => {
  it('hebt Katalog auf 46 und lässt die Stufen 1–2 unberührt', () => {
    expect(catalogue.contentVersion).toBeGreaterThanOrEqual(46);
    const records = [
      ...catalogue.skills,
      ...catalogue.exerciseSets,
      ...catalogue.knowledgeCards,
      ...catalogue.knowledgeArticles,
      ...catalogue.lessons,
    ];
    for (const record of records)
      // Erst K7 (Katalog 51) und ADR 0092 (Katalog 52) ändern die Stufen 1–2 wieder; die Pakete dazwischen nicht.
      if (/\.l[12]\./u.test(record.id) && record.contentVersion < 51)
        expect(record.contentVersion, record.id).toBeLessThan(46);
  });
});
