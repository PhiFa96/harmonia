import { describe, expect, it } from 'vitest';

import authored from './authored-content.json' with { type: 'json' };

// M5 N-L (A13): Die Karte nennt die Umfänge, die das Satzprofil der Stufe 4 prüft
// (packages/exercises/src/voice-leading.ts, satbOptions). Quellen: docs/quality/m5/stufe-3-4/n-l-quellenanhang.md.
const body = (locale: 'de' | 'en-US' | 'en-GB') =>
  authored[locale].levelFour.units.voiceLeading.rangeBody;

describe('M5 N-L: Stimmumfänge', () => {
  it('nennt die geprüften Umfänge in DE', () => {
    for (const range of ['c¹/C4 bis g²/G5', 'g/G3 bis d²/D5', 'c/C3 bis g¹/G4', 'E/E2 bis c¹/C4'])
      expect(body('de')).toContain(range);
    expect(body('de')).toContain('Andere Lehrwerke');
  });

  it('nennt die geprüften Umfänge in en-US und en-GB', () => {
    for (const locale of ['en-US', 'en-GB'] as const) {
      for (const range of ['C4 to G5', 'G3 to D5', 'C3 to G4', 'E2 to C4'])
        expect(body(locale), locale).toContain(range);
      expect(body(locale), locale).toContain('Other textbooks');
    }
  });
});
