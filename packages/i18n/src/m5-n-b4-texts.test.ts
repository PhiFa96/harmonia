import { describe, expect, it } from 'vitest';

import authored from './authored-content.json' with { type: 'json' };
import { GLOSSARY } from './glossary.ts';
import { createContentI18n } from './instance.ts';
import type { AppLocale } from './locale.ts';

// M5 N-B4: Texte der überarbeiteten Stufe-4-Karten (A3, B3, B5, B10, B11, B12).
const LOCALES: readonly AppLocale[] = ['de', 'en-US', 'en-GB'];
interface Tree {
  readonly [key: string]: string | Tree;
}
const flat = (tree: Tree, prefix = ''): [string, string][] =>
  Object.entries(tree).flatMap(([key, value]) =>
    typeof value === 'string' ? [[prefix + key, value]] : flat(value, `${prefix}${key}.`),
  );
const content = authored as unknown as Parameters<typeof createContentI18n>[1];
const levelFour = (locale: AppLocale): [string, string][] =>
  flat((authored as unknown as Record<AppLocale, Tree>)[locale]).filter(([key]) =>
    key.startsWith('levelFour.'),
  );

describe('M5 N-B4: Akkolade statt mehrdeutigem „System“ (B11)', () => {
  it('kennt den Begriff im Glossar', () => {
    expect(GLOSSARY.system.de.term).toBe('Akkolade');
    expect(GLOSSARY.system.en.term).toBe('system');
  });
  it('schreibt in Stufe 4 kein freies „System“, weil das Glossar die Fünflinie „Notensystem“ nennt', () => {
    const free = /(?<![A-Za-zÄÖÜäöüß-])System(?:e|s|en)?(?![A-Za-zÄÖÜäöüß-])/u;
    for (const [key, value] of levelFour('de')) expect(value, key).not.toMatch(free);
  });
});

describe('M5 N-B4: Schreibweisen', () => {
  it('en-US ohne britische Formen in den neuen Texten', () => {
    for (const [key, value] of levelFour('en-US'))
      expect(value, key).not.toMatch(
        /\b(upwards|realisation|idealised|neighbouring|labelled|centre)\b/iu,
      );
  });
  it('en-GB mit britischen Formen', () => {
    const gb = Object.fromEntries(levelFour('en-GB'));
    expect(gb['levelFour.units.figuredBass.realisationCaption']).toContain('realisation');
    expect(gb['levelFour.units.tuning.harmonicsBody']).toContain('idealised');
    expect(gb['levelFour.units.appliedHarmony.secondaryBody']).toContain('labelled');
    expect(gb['levelFour.units.appliedHarmony.cadenceBody']).toContain('tonal centre');
  });
});

describe.each(LOCALES)('M5 N-B4 Auflösung (%s)', (locale) => {
  const t = createContentI18n(locale, content).t as unknown as (key: string) => string;
  const text = (key: string) => t(`content.levelFour.units.${key}`);
  it('löst alle Verweise der überarbeiteten Texte auf', () => {
    for (const [key] of levelFour(locale))
      expect(text(key.replace('levelFour.units.', '')), key).not.toMatch(/\$t\(|glossary:/u);
  });
  it('setzt Glossarbegriffe passend ein', () => {
    const systems = text('multivoice.systemsBody');
    const cadence = text('appliedHarmony.cadenceBody');
    const pivot = text('appliedHarmony.pivotBody');
    if (locale === 'de') {
      expect(systems).toContain('Eine Akkolade fasst mehrere Notensysteme zusammen');
      expect(text('multivoice.systemsCaption')).toContain('bilden eine Akkolade');
      expect(cadence).toContain('V–I, ein Ganzschluss');
      expect(pivot).toContain('die Tonikaparallele');
      expect(pivot).toContain('die Subdominantparallele');
    } else {
      expect(systems).toContain('A system joins several staves');
      expect(pivot).toContain('the tonic parallel in German function theory');
      expect(cadence).toContain(locale === 'en-US' ? 'an authentic cadence' : 'a perfect cadence');
      expect(text('multivoice.voicesBody')).toContain(
        locale === 'en-US' ? 'on one staff' : 'on one stave',
      );
    }
  });
});
