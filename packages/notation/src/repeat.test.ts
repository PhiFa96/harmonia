import { describe, expect, it } from 'vitest';
import { createRng, midi } from '@harmonia/theory';
import { formatScore, glyphMetrics, layoutScore, parseScore, scoreTimeline } from './index.ts';

describe('Ein einfacher Wiederholungsabschnitt', () => {
  it('setzt Striche statt zusätzlicher einfacher Taktstriche und bewahrt die Kurzschrift', () => {
    for (const text of [
      'treble | 4/4 | C4/1 |: D4/1 :| E4/1',
      'treble | 4/4 | C4/1 | D4/1 :|',
      'treble | 4/4 |: C4/1 | D4/1 :|',
    ]) {
      const score = parseScore(text);
      expect(formatScore(score)).toBe(text);
      expect(parseScore(formatScore(score))).toEqual(score);
      const bars = layoutScore(score, { endBarline: 'final' }).items.filter(
        (i) => i.kind === 'glyph' && i.role === 'barline',
      );
      expect(bars.map((i) => i.kind === 'glyph' && i.glyph)).toEqual(
        text.includes('|:') ? ['repeatLeft', 'repeatRight'] : ['repeatRight'],
      );
    }
    expect(glyphMetrics('repeatLeft').codepoint).toBe(0xe040);
    expect(glyphMetrics('repeatRight').codepoint).toBe(0xe041);
  });
  it('spielt Dauer, Notenanfänge und Pausen über 64 Seeds in korrekter Reihenfolge', () => {
    for (let seed = 1; seed <= 64; seed++) {
      const rng = createRng(seed);
      const before = rng.pick([0, 1, 2]),
        inside = rng.pick([1, 2, 3]),
        after = rng.pick([0, 1, 2]);
      const bpm = rng.pick([60, 72, 90, 120]);
      const beat = 60 / bpm;
      const bars = Array.from(
        { length: before + inside + after },
        (_, i) =>
          `${i === before && before !== 0 ? ': ' : ''}${i < before ? 'C4' : i < before + inside ? 'E4' : 'G4'}/4 r/4 A4/2${i === before + inside - 1 ? ' :' : ''}`,
      );
      const score = parseScore('treble | 4/4 | ' + bars.join(' | ') + ' |');
      const timeline = scoreTimeline(score, { bpm });
      const order = [
        ...Array<number>(before).fill(60),
        ...Array<number>(inside * 2).fill(64),
        ...Array<number>(after).fill(67),
      ];
      expect(timeline.durationSeconds).toBeCloseTo((before + 2 * inside + after) * 4 * beat);
      expect(timeline.tones.map((t) => midi(t.pitch))).toEqual(
        order.flatMap((first) => [first, 69]),
      );
      order.forEach((_, i) => {
        expect(timeline.tones[2 * i]?.onsetSeconds).toBeCloseTo(4 * i * beat);
        expect(timeline.tones[2 * i]?.durationSeconds).toBeCloseTo(beat);
        expect(timeline.tones[2 * i + 1]?.onsetSeconds).toBeCloseTo((4 * i + 2) * beat);
        expect(timeline.tones[2 * i + 1]?.durationSeconds).toBeCloseTo(2 * beat);
      });
    }
  });
});
