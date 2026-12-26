import { historyStops } from '@harmonia/content/history-journey';
import { parseScore } from '@harmonia/notation';
import type { EraPage } from '@/history/era-notation';
import { eraPages } from '@/history/era-notation';

const SCALE = 10;
type Era = (typeof historyStops)[number]['id'];

function pagesOf(era: Era): readonly EraPage[] {
  const stop = historyStops.find(({ id }) => id === era);
  if (!stop) throw new Error('Station fehlt');
  return eraPages(era, parseScore(stop.sceneScore), SCALE);
}

/** Lage der Notenköpfe in Tonschritten über der Linie, auf der der Schlüssel steht */
function stepsAboveClef(page: EraPage | undefined): readonly number[] {
  const clef = page?.elements.find((element) => element.kind === 'text');
  if (!page || !clef) throw new Error('Schlüssel fehlt');
  return page.notes.map(({ y }) => Math.round((clef.y - y) / (SCALE / 2)));
}

const texts = (page: EraPage | undefined) =>
  (page?.elements ?? []).flatMap((element) => (element.kind === 'text' ? [element.text] : []));

describe('Klangmodelle in der Schreibweise ihrer Zeit', () => {
  it('schreibt die Melodie des Mittelalters mit Quadratnoten auf vier Linien ab dem C', () => {
    const [page, ...others] = pagesOf('medieval');
    expect(others).toHaveLength(0);
    expect(page?.lines).toHaveLength(4);
    // C-Schlüssel, darauf c d e g
    expect(stepsAboveClef(page)).toEqual([0, 1, 2, 4]);
    expect(texts(page).slice(1)).toEqual(Array(4).fill('\uE990'));
  });

  it('gibt jeder Stimme der Renaissance ein eigenes Blatt mit eigenem Schlüssel', () => {
    const [upper, lower, ...others] = pagesOf('renaissance');
    expect(others).toHaveLength(0);
    for (const page of [upper, lower]) expect(page?.lines).toHaveLength(5);
    // Violinschlüssel auf g¹: e² f² g² f²
    expect(stepsAboveClef(upper)).toEqual([5, 6, 7, 6]);
    // C-Schlüssel auf c¹: e¹ f¹ nach einer Pause von zwei Vierteln
    expect(stepsAboveClef(lower)).toEqual([2, 3]);
    expect(texts(lower)).toContain('\uE9F4');
    // Gleichzeitige Noten stehen untereinander.
    expect(lower?.notes.map(({ x }) => x)).toEqual(upper?.notes.slice(2).map(({ x }) => x));
    expect(lower?.notes.map(({ from }) => from)).toEqual([2, 3]);
  });

  it('schreibt im Barock nur den Bass und darüber für jeden Ton die Ziffer der Sexte', () => {
    const [page] = pagesOf('baroque');
    expect(page?.notes).toHaveLength(4);
    // Tenorschlüssel auf c¹: c¹ d¹ e¹ f¹
    expect(stepsAboveClef(page)).toEqual([0, 1, 2, 3]);
    expect(texts(page).filter((text) => text === '\uEA5B')).toHaveLength(4);
    const figures = page?.elements.flatMap((element) =>
      element.kind === 'text' && element.text === '\uEA5B' ? [element.y] : [],
    );
    for (const y of figures ?? []) {
      expect(y).toBeGreaterThan(0);
      expect(y).toBeLessThan(Math.min(...(page?.notes ?? []).map((note) => note.y)));
    }
  });

  it('zeigt die Motive der Klassik in heutiger Schreibweise mit einer Pause dazwischen', () => {
    const [page] = pagesOf('classical');
    expect(page?.notes.map(({ from }) => from)).toEqual([0, 0.5, 1, 1.5, 4, 4.5, 5, 5.5]);
    // In der Pause klingt nichts.
    expect(page?.notes.some(({ from, to }) => from <= 3 && 3 < to)).toBe(false);
  });

  it.each(['medieval', 'renaissance', 'baroque', 'classical'] as const)(
    '%s: alles bleibt auf dem Blatt und wächst mit dem Linienabstand',
    (era) => {
      const stop = historyStops.find(({ id }) => id === era);
      if (!stop) throw new Error('Station fehlt');
      const double = eraPages(era, parseScore(stop.sceneScore), 2 * SCALE);
      pagesOf(era).forEach((page, index) => {
        for (const { x, y } of page.notes) {
          expect(x).toBeGreaterThan(0);
          expect(x).toBeLessThan(page.width);
          expect(y).toBeGreaterThan(0);
          expect(y).toBeLessThan(page.height);
        }
        expect(double[index]?.width).toBeCloseTo(2 * page.width, 0);
        expect(double[index]?.height).toBeCloseTo(2 * page.height, 0);
      });
    },
  );
});
