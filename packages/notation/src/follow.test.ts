import { formatPitch } from '@harmonia/theory';
import { describe, expect, it } from 'vitest';

import { followPlan, singleVoice } from './follow.ts';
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
  it('lehnt Wiederholungen ab', () => {
    expect(() => followPlan(parseScore('treble | 4/4 |: C4/1 :|'), 60)).toThrow(RangeError);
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
