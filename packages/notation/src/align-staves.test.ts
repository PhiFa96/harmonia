import { describe, expect, it } from 'vitest';

import type { LayoutItem } from './layout.ts';
import { layoutScore } from './layout.ts';
import { parseScore } from './shorthand.ts';

const options = { endBarline: 'final', alignStaves: true } as const;
const heads = (items: readonly LayoutItem[], staff: number) =>
  items.filter(
    (item): item is Extract<LayoutItem, { kind: 'glyph' }> =>
      item.kind === 'glyph' && item.role === 'notehead' && (item.ref?.staff ?? 0) === staff,
  );

describe('Notensysteme ausrichten', () => {
  // Halbe gegen Achtel: Ohne gemeinsame Spalten verschieben sich die Zählzeiten.
  const uneven = 'treble | 4/4 | C5/2 E5/4 G5/4 | C5/1\nbass | 4/4 | C3/8*8 | F#3/2 G3/2'.replace(
    'C3/8*8',
    Array.from({ length: 8 }, () => 'C3/8').join(' '),
  );

  it('setzt gleichzeitige Töne genau untereinander', () => {
    const { items } = layoutScore(parseScore(uneven), options);
    const upper = heads(items, 0).map((h) => h.x);
    const lower = heads(items, 1).map((h) => h.x);
    expect([lower[0], lower[4], lower[6], lower[8]]).toEqual(upper);
  });

  it('hält Hälse an ihren Notenköpfen und Balken an ihren Hälsen', () => {
    const { items } = layoutScore(parseScore(uneven), options);
    const single = layoutScore(parseScore('bass | 4/4 | F#3/2 G3/2'), options);
    const offset = (list: readonly LayoutItem[], staff: number, measure: number) => {
      const head = heads(list, staff).find((h) => h.ref?.measure === measure);
      const stem = list.find(
        (i) =>
          i.kind === 'line' &&
          i.role === 'stem' &&
          (i.ref?.staff ?? 0) === staff &&
          i.ref?.measure === measure,
      );
      return stem?.kind === 'line' && head ? stem.x1 - head.x : NaN;
    };
    expect(offset(items, 1, 1)).toBeCloseTo(offset(single.items, 0, 0), 2);
    const stems = items.flatMap((i) => (i.kind === 'line' && i.role === 'stem' ? [i.x1] : []));
    for (const beam of items)
      if (beam.kind === 'beam')
        expect(Math.min(...stems.map((x) => Math.abs(x - beam.x1)))).toBeLessThan(0.1);
  });

  it('rückt Systeme auseinander, wenn sich ihre Noten sonst berühren', () => {
    const close = parseScore('treble | 4/4 | C5/4 C5/4 C5/2 & C4/4 C4/4 C4/2\nbass | 4/4 | A4/1');
    const ys = (staff: number) =>
      heads(layoutScore(close, options).items, staff).map((head) => head.y);
    // Untere Hälse reichen 3,5 Abstände unter das c¹; das a¹ des Basssystems bleibt darunter.
    expect(Math.min(...ys(1)) - Math.max(...ys(0))).toBeGreaterThan(3.5);
  });

  it('rückt bei einer Sekunde die untere Stimme neben die obere', () => {
    const { items } = layoutScore(
      parseScore('treble | 4/4 | G4/2 C5/2 & F4/2 E4/2\nbass | 4/4 | C3/1'),
      options,
    );
    const at = (voice: number) =>
      heads(items, 0)
        .filter((head) => (head.ref?.voice ?? 0) === voice)
        .map((head) => head.x);
    expect((at(1)[0] ?? 0) - (at(0)[0] ?? 0)).toBeGreaterThan(1);
    expect(at(1)[1]).toBe(at(0)[1]);
  });

  it('verändert ohne die Option kein bestehendes Notenbild', () => {
    const score = parseScore(uneven);
    expect(layoutScore(score, { alignStaves: false })).toEqual(layoutScore(score));
    const alone = parseScore('treble | 4/4 | C5/2 E5/2');
    expect(layoutScore(alone, options)).toEqual(layoutScore(alone, { endBarline: 'final' }));
  });

  it('lässt Pausen auf Wunsch weg, ohne ein anderes Zeichen zu bewegen', () => {
    const score = parseScore(
      'treble | 4/4 | F4/1 & r/1 | r/1 & r/1\nbass | 4/4 | r/1 & C3/1 | r/2 G2/2',
    );
    const isRest = (item: LayoutItem) => item.kind === 'glyph' && item.role === 'rest';
    const { items } = layoutScore(score, options);
    expect(items.some(isRest)).toBe(true);
    expect(layoutScore(score, { ...options, hideRests: true }).items).toEqual(
      items.filter((item) => !isRest(item)),
    );
  });

  it('kommt mit ganztaktigen Pausen zurecht', () => {
    const { items } = layoutScore(
      parseScore('treble | 4/4 | r/1 | C5/1\nbass | 4/4 | C3/4 D3/4 E3/4 F3/4 | r/1'),
      options,
    );
    const bars = items.flatMap((i) =>
      i.kind === 'line' && i.role === 'barline' && i.y1 === 4 ? [i.x1] : [],
    );
    expect(bars.length).toBeGreaterThan(0);
    expect(heads(items, 0)[0]?.x).toBeGreaterThan(bars[0] ?? Infinity);
  });
});
