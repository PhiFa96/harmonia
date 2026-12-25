import { parsePitch } from '@harmonia/theory';
import { describe, expect, it } from 'vitest';

import { needsKeys } from './keys.ts';

describe('Klaviatur statt Streicher', () => {
  const tones = (names: string, durationSeconds = 0.6) =>
    names.split(' ').map((name) => ({ pitch: parsePitch(name), durationSeconds }));
  it.each([
    ['Melodie', tones('C4 D4 E4'), false],
    ['Tonwiederholung aus zwei Tönen', tones('C4 C4'), false],
    ['Rhythmus auf einem Ton', tones('G4 G4 G4'), true],
    ['schnelle Folge', tones('C4 D4 E4', 0.2), true],
    ['zu tief', tones('B1 C3'), true],
    ['zu hoch', tones('F#6 C5'), true],
    ['Grenzen', tones('C2 F6'), false],
  ])('%s', (_, plan, expected) => {
    expect(needsKeys(plan)).toBe(expected);
  });
});
