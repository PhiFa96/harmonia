import { describe, expect, it } from 'vitest';
import authored from './authored-content.json' with { type: 'json' };
import { createI18n } from './instance.ts';

// M5 Erstdurchgang nach N5: kein „a A minor triad“ und ii–V–I in den englischen Jazztexten.
const ENGLISH = ['en-US', 'en-GB'] as const;

type Translate = (key: string, values?: Record<string, string>) => string;

function instance(locale: (typeof ENGLISH)[number]) {
  const i18n = createI18n(locale);
  i18n.addResourceBundle(locale, 'translation', { content: authored[locale] }, true, true);
  return { t: i18n.t.bind(i18n) as unknown as Translate };
}

describe('M5 Erstdurchgang nach N5', () => {
  it('setzt vor den Akkordnamen der Verdopplungsaufgabe keinen falschen Artikel', () => {
    for (const locale of ENGLISH) {
      const text = instance(locale).t('exercise.contextExplain_chord-doubling', {
        chord: 'A minor triad',
        tone: 'A',
        role: 'the root',
      });
      expect(text).toContain('the A minor triad');
      expect(text).not.toMatch(/\ba A\b/);
    }
  });

  it('schreibt die II. Stufe in englischen Jazztexten klein', () => {
    for (const locale of ENGLISH) {
      const i18n = instance(locale);
      for (const key of [
        'exercise.contextQuestion_two-five-one',
        'exercise.contextHint1_two-five-one',
        'exercise.contextHint2_two-five-one',
        'exercise.contextHint2_guide-tone',
        'content.levelThree.units.jazzPopHarmony.twoFiveOneTitle',
        'content.levelFour.units.jazzVoicings.guideTonesBody',
      ]) {
        const text = i18n.t(key, { key: 'C major' });
        expect(text, key).not.toBe(key);
        expect(text, key).not.toMatch(/\bII\b/);
      }
    }
  });
});
