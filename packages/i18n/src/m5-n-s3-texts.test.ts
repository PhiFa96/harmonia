import { describe, expect, it } from 'vitest';

import authored from './authored-content.json' with { type: 'json' };
import { createContentI18n } from './instance.ts';
import type { AppLocale } from './locale.ts';

// M5 N-S (Stufe 3): Lektionstitel nach Inhalt statt der drei allgemeinen Titel.
const content = authored as unknown as Parameters<typeof createContentI18n>[1];
const text = (locale: AppLocale, key: string) =>
  createContentI18n(locale, content).t(key as `content.${string}` as never) as string;
const UNITS = Object.keys(
  (authored as unknown as { de: { levelThree: { units: Record<string, unknown> } } }).de.levelThree
    .units,
);
const GENERIC = new Set([
  'Begriffe und Beispiele',
  'Zusammenhänge üben',
  'Wissen anwenden',
  'Terms and examples',
  'Practice relationships',
  'Apply the ideas',
]);

describe('M5 N-S Lektionstitel der Stufe 3', () => {
  it('betrifft zwölf Einheiten', () => {
    expect(UNITS).toHaveLength(12);
  });

  it.each(['de', 'en-US', 'en-GB'] as const)(
    '%s: drei verschiedene inhaltliche Titel je Einheit',
    (locale) => {
      for (const unit of UNITS) {
        const titles = [1, 2, 3].map((n) =>
          text(locale, `content.levelThree.units.${unit}.lesson${String(n)}`),
        );
        expect(new Set(titles).size).toBe(3);
        for (const title of titles) {
          expect(GENERIC.has(title)).toBe(false);
          expect(title).not.toContain('$t(');
        }
      }
    },
  );
});
