import {
  grandStaffTarget,
  layoutScore,
  parseScore,
  scoreTimeline,
  validateScore,
} from '@harmonia/notation';
import { catalogue } from '@harmonia/content/catalogue';

// Die Notenbeispiele der Stufe 2 werden hier geprüft, weil das Paket content
// das Notationspaket nicht importieren darf (tools/check-package-graph.mjs).
describe('Stufe 2: Klaviersystem-Beispiele', () => {
  it('jedes Zweizeilen-Beispiel ergibt ein Ziel und genau einen Ton im Zeitverlauf', () => {
    const cards = catalogue.knowledgeCards.filter((c) =>
      c.id.startsWith('notation.l2.clefs-registers'),
    );
    for (const example of cards.flatMap((c) => c.examples)) {
      const score = parseScore(example.score);
      if (score.staves.length === 2) {
        grandStaffTarget(score);
        expect(scoreTimeline(score, { bpm: 90 }).tones).toHaveLength(1);
      }
    }
  });

  it('prüft alle Karten der Stufe 2 mit dem aktuellen Notensatz', () => {
    const levels = new Set(
      catalogue.levels.filter((level) => level.number === 2).map((level) => level.id),
    );
    const units = catalogue.units.filter((unit) => levels.has(unit.levelId));
    const cards = catalogue.knowledgeCards.filter((card) =>
      units.some((unit) => card.id.startsWith(`${unit.id}.`)),
    );
    expect(cards).toHaveLength(147);
    for (const c of cards)
      for (const e of c.examples) {
        const score = parseScore(e.score);
        expect(validateScore(score, { allowPickup: false })).toEqual([]);
        expect(() => layoutScore(score)).not.toThrow();
      }
  });
});
