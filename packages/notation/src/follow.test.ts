import { formatPitch } from '@harmonia/theory';
import { describe, expect, it } from 'vitest';

import { followPlan, followSteps, singleVoice, soundingPitches } from './follow.ts';
import { parseScore } from './shorthand.ts';
import { scoreTimeline } from './timeline.ts';

const DUO = 'treble | 3/4 | D5/4 | G4/2 A4/4 | B4/2.\nbass | 3/4 | r/4 | G3/4 B3/4 D4/4 | G3/2.';

describe('Mitlesen', () => {
  it('kennt jeden Einsatz einmal, Auftakt und Taktanfänge eingeschlossen', () => {
    const plan = followPlan(parseScore(DUO), 60);
    expect(plan.steps.map((step) => step.atSeconds)).toEqual([0, 1, 2, 3, 4]);
    expect(plan.steps.map((step) => step.measure)).toEqual([0, 1, 1, 1, 2]);
    expect(plan.measureSeconds).toEqual([0, 1, 4, 7]);
  });
  it('läuft von links nach rechts und trifft jeden klingenden Einsatz', () => {
    const score = parseScore(DUO);
    const plan = followPlan(score, 72);
    plan.steps.slice(1).forEach((step, index) => {
      expect(step.x1).toBeGreaterThan(plan.steps[index]?.x1 ?? Infinity);
    });
    const starts = plan.steps.map((step) => step.atSeconds);
    for (const tone of scoreTimeline(score, { bpm: 72 }).tones)
      expect(starts.some((at) => Math.abs(at - tone.onsetSeconds) < 1e-9)).toBe(true);
  });
  it('lehnt Wiederholungen ab, wenn Takte eine feste Zeit brauchen', () => {
    expect(() => followPlan(parseScore('treble | 4/4 |: C4/1 :|'), 60)).toThrow(RangeError);
  });
  it('führt in einer Wiederholung zweimal durch dieselben Takte', () => {
    const steps = followSteps(parseScore('treble | 4/4 | C4/2 E4/2 |: G4/4 r/4 E4/2 :|'), 60);
    expect(steps.map((step) => step.atSeconds)).toEqual([0, 2, 4, 5, 6, 8, 9, 10]);
    expect(steps.map((step) => step.measure)).toEqual([0, 0, 1, 1, 1, 1, 1, 1]);
    expect(steps.slice(5).map((step) => step.x1)).toEqual(steps.slice(2, 5).map((step) => step.x1));
  });
  it('bleibt bei der Note, wenn daneben eine ganztaktige Pause beginnt', () => {
    const score = parseScore('treble | 4/4 | E4/4 r/4 r/2\nbass | 4/4 | r/1');
    const alone = followSteps(parseScore('treble | 4/4 | E4/4 r/4 r/2'), 60);
    const [first] = followSteps(score, 60);
    expect(first && first.x2 - first.x1).toBeCloseTo((alone[0]?.x2 ?? 0) - (alone[0]?.x1 ?? 0), 6);
    // Beginnen nur Pausen, steht der Zeiger bei ihnen.
    expect(followSteps(parseScore('treble | 4/4 | r/1'), 60)).toHaveLength(1);
  });
  it('kennt die klingenden Töne samt gehaltenen, nicht aber die schon verklungenen', () => {
    const score = parseScore('treble | 4/4 | E5/4 D5/4 C5/4 r/4\nbass | 4/4 | C3/2 G3/2');
    const names = (at: number) => soundingPitches(score, 60, at).map((pitch) => formatPitch(pitch));
    expect(names(0)).toEqual(['E5', 'C3']);
    expect(names(1)).toEqual(['D5', 'C3']);
    expect(names(2)).toEqual(['C5', 'G3']);
    expect(names(3)).toEqual(['G3']);
    expect(names(4)).toEqual([]);
  });
});

describe('Einzelne Stimme', () => {
  const score = parseScore('treble | 4/4 | C5/2 B4/2 & E4/1\nbass | 4/4 | C3/1');
  it('behält Schlüssel, Takte und nur die gewählten Töne', () => {
    const alto = singleVoice(score, 0, 1);
    expect(alto.staves[0]?.clef).toBe('treble');
    expect(scoreTimeline(alto, { bpm: 60 }).tones.map((tone) => formatPitch(tone.pitch))).toEqual([
      'E4',
    ]);
  });
  it('meldet fehlende Systeme und Stimmen', () => {
    expect(() => singleVoice(score, 2, 0)).toThrow(RangeError);
    expect(() => singleVoice(score, 1, 1)).toThrow(RangeError);
  });
});
