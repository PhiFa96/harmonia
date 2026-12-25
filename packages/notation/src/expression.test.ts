import { midi, parseTimeSignature } from '@harmonia/theory';
import { describe, expect, it } from 'vitest';

import { expressiveTimeline, metricWeight } from './expression.ts';
import { parseScore } from './shorthand.ts';
import { scoreTimeline } from './timeline.ts';

const velocities = (score: string) =>
  expressiveTimeline(parseScore(score), 90).tones.map((tone) => tone.velocity);

describe('Taktschwere', () => {
  it('4/4: 1 vor 3 vor 2 und 4, dazwischen leicht', () => {
    const time = parseTimeSignature('4/4');
    expect([0, 0.25, 0.5, 0.75, 0.125].map((at) => metricWeight(at, time))).toEqual([
      1, 0.35, 0.6, 0.35, 0,
    ]);
  });
  it('3/4 hat keine zweite Schwere, 6/8 zwei Gruppen', () => {
    expect(metricWeight(0.5, parseTimeSignature('3/4'))).toBe(0.35);
    expect(metricWeight(0.375, parseTimeSignature('6/8'))).toBe(0.6);
    expect(metricWeight(0.25, parseTimeSignature('6/8'))).toBe(0);
  });
});

describe('Vortrag ganzer Beispiele', () => {
  const samples = [
    'treble | 4/4 | C4/4 D4/4 r/4 F4/4 | G4/2 E4/2',
    'treble | 3/4 | G4/4 | C5/2. | B4/4 r/2',
    'treble | 4/4 | (C4 E4 G4)/2 (B3 D4 G4)/2',
  ];
  it('ändert weder Töne noch Zeiten', () => {
    for (const sample of samples) {
      const score = parseScore(sample);
      const plain = scoreTimeline(score, { bpm: 72 });
      const played = expressiveTimeline(score, 72);
      expect(
        played.tones.map(({ pitch, onsetSeconds, durationSeconds }) => ({
          pitch,
          onsetSeconds,
          durationSeconds,
        })),
      ).toEqual(plain.tones);
      expect(played.durationSeconds).toBe(plain.durationSeconds);
      for (const tone of played.tones) {
        expect(tone.velocity).toBeGreaterThanOrEqual(0.48);
        expect(tone.velocity).toBeLessThanOrEqual(0.8);
      }
    }
  });
  it('betont gleiche Töne nach ihrer Stelle im Takt', () => {
    const [one, two, three, four] = velocities('treble | 4/4 | G4/4 G4/4 G4/4 G4/4 | G4/1');
    expect(one).toBeGreaterThan(three ?? 1);
    expect(three).toBeGreaterThan(two ?? 1);
    expect(two).toBeCloseTo(four ?? 0, 9);
  });
  it('der Auftakt ist leichter als die Eins danach', () => {
    const [pickup, one] = velocities('treble | 4/4 | G4/4 | G4/2 G4/2 | G4/1');
    expect(pickup).toBeLessThan(one ?? 0);
  });
  it('eine Synkope trägt ihren Akzent selbst', () => {
    const [, syncopation, after] = velocities('treble | 4/4 | G4/8 G4/4 G4/8 G4/2 | G4/1');
    expect(syncopation).toBeGreaterThan(after ?? 1);
  });
  it('die Oberstimme trägt, Mittelstimmen treten zurück', () => {
    const { tones } = expressiveTimeline(parseScore('treble | 4/4 | (C4 E4 G4)/1'), 90);
    const byHeight = [...tones].sort((a, b) => midi(a.pitch) - midi(b.pitch));
    expect(byHeight[2]?.velocity).toBeGreaterThan(byHeight[0]?.velocity ?? 1);
    expect(byHeight[0]?.velocity).toBeGreaterThan(byHeight[1]?.velocity ?? 1);
  });
});
