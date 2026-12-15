import { describe, expect, it } from 'vitest';

import authored from './authored-content.json' with { type: 'json' };
import levelFour from './messages/level-four-exercise.json' with { type: 'json' };
import { createContentI18n } from './instance.ts';
import type { AppLocale } from './locale.ts';

// M5 N-S (Stufe 4): Lektionstitel nach Inhalt und vier neue Begriffe für Lektion 1.
const content = authored as unknown as Parameters<typeof createContentI18n>[1];
const text = (locale: AppLocale, key: string) =>
  createContentI18n(locale, content).t(key as `content.${string}` as never) as string;
const UNITS = Object.keys(
  (authored as unknown as { de: { levelFour: { units: Record<string, unknown> } } }).de.levelFour
    .units,
);
const GENERIC = new Set([
  'Begriffe verstehen',
  'Beispiele prüfen',
  'Im Zusammenhang anwenden',
  'Understand the terms',
  'Check examples',
  'Apply in context',
]);
const NEW_TERMS = [
  'sonata_secondTheme',
  'analysis_sequence',
  'orchestration_register',
  'tuning_fundamental',
];
const LOCALES = ['de', 'en-US', 'en-GB'] as const;

describe('M5 N-S Stufe 4: Lektionstitel und neue Begriffe', () => {
  it('betrifft 13 Einheiten', () => {
    expect(UNITS).toHaveLength(13);
  });

  it.each(LOCALES)('%s: drei verschiedene inhaltliche Titel je Einheit', (locale) => {
    for (const unit of UNITS) {
      const titles = [1, 2, 3].map((n) =>
        text(locale, `content.levelFour.units.${unit}.lesson${String(n)}`),
      );
      expect(new Set(titles).size, unit).toBe(3);
      for (const title of titles) {
        expect(GENERIC.has(title), `${unit}: ${title}`).toBe(false);
        expect(title).not.toContain('$t(');
      }
    }
  });

  it.each(LOCALES)('%s: jeder neue Begriff hat Namen und eigene Erklärung', (locale) => {
    const messages = (levelFour as Record<string, Record<string, string>>)[locale] ?? {};
    const definitions = Object.entries(messages)
      .filter(([key]) => key.startsWith('knowledgeHistoryDefinition_'))
      .map(([, value]) => value);
    for (const term of NEW_TERMS) {
      const name = messages[`knowledgeHistory_${term}`];
      const definition = messages[`knowledgeHistoryDefinition_${term}`];
      expect(name, term).toBeTruthy();
      expect(definition, term).toBeTruthy();
      expect(definitions.filter((value) => value === definition)).toHaveLength(1);
    }
  });
});
