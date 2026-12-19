import { describe, expect, it } from 'vitest';
import { catalogue } from './authoring.ts';

/** M5 N-L: Literaturabgleich der Stufen 3–4. Texte: packages/i18n/src/m5-n-l-texts.test.ts. */
describe('M5 N-L: Versionen', () => {
  it('hebt Katalog auf 48 und ändert nur Karte und Artikel des Stimmsatzes', () => {
    // Spätere Pakete heben den Katalog weiter; Datensätze auf 48 bleiben eine Teilmenge.
    expect(catalogue.contentVersion).toBeGreaterThanOrEqual(48);
    const records = [
      ...catalogue.skills,
      ...catalogue.exerciseSets,
      ...catalogue.knowledgeCards,
      ...catalogue.knowledgeArticles,
      ...catalogue.lessons,
    ];
    const changed = records.filter((record) => record.contentVersion === 48).map((r) => r.id);
    for (const id of changed)
      expect(['satz.l4.voice-leading.article', 'satz.l4.voice-leading.card-range']).toContain(id);
  });
});
