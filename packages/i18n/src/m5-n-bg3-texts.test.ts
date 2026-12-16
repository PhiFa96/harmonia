import { describe, expect, it } from 'vitest';

import authored from './authored-content.json' with { type: 'json' };
import { GLOSSARY } from './glossary.ts';
import { createContentI18n, createI18n } from './instance.ts';
import type { AppLocale } from './locale.ts';
import levelFour from './messages/level-four-exercise.json' with { type: 'json' };
import levelThree from './messages/level-three-exercise.json' with { type: 'json' };

// M5 N-BG3: Funktionsbegriffe der Stufen 3–4 kommen aus dem Glossar.
const LOCALES: readonly AppLocale[] = ['de', 'en-US', 'en-GB'];
interface Tree {
  readonly [key: string]: string | Tree;
}
const flat = (tree: Tree, prefix = ''): [string, string][] =>
  Object.entries(tree).flatMap(([key, value]) =>
    typeof value === 'string' ? [[prefix + key, value]] : flat(value, `${prefix}${key}.`),
  );
const content = authored as unknown as Parameters<typeof createContentI18n>[1];
const texts = (locale: AppLocale): [string, string][] => [
  ...flat((authored as unknown as Record<AppLocale, Tree>)[locale]).filter(([key]) =>
    /^level(Three|Four)\./u.test(key),
  ),
  ...flat((levelThree as unknown as Record<AppLocale, Tree>)[locale]),
  ...flat((levelFour as unknown as Record<AppLocale, Tree>)[locale]),
];

describe('M5 N-BG3 Glossar', () => {
  it('kennt die Funktionsbegriffe in allen Sprachen', () => {
    expect(GLOSSARY.tonicFunction.de.term).toBe('Tonika');
    expect(GLOSSARY.dominant.de.term).toBe('Dominante');
    expect(GLOSSARY.subdominant.de.term).toBe('Subdominante');
    expect(GLOSSARY.secondaryDominant.en.term).toBe('secondary dominant');
    expect(GLOSSARY.leadingTone.en.term).toBe('leading tone');
    expect(GLOSSARY.leadingTone.enGB.term).toBe('leading note');
    expect(GLOSSARY.tonicization.enGB.term).toBe('tonicisation');
    expect(GLOSSARY.tonicParallel.de.term).toBe('Tonikaparallele');
    expect(GLOSSARY.subdominantParallel.de.term).toBe('Subdominantparallele');
  });
});

describe('M5 N-BG3: Texte der Stufen 3–4 verwenden die Glossarverweise', () => {
  // Eigenständige Wörter, keine Zusammensetzungen wie „Dominantseptakkord“ oder „Haupttonika“.
  const DE =
    /(?<![A-Za-zÄÖÜäöüß-])(Tonika|Dominanten?|Subdominanten?|Zwischendominanten?|Leitt(?:on|ons|öne)|Tonikalisierung|Tonikaparallele|Subdominantparallele)(?![A-Za-zÄÖÜäöüß-])/u;
  // Glossarschlüssel wie „glossary:subdominant_one“ zählen nicht als freies Wort.
  const EN =
    /(?<![A-Za-z:-])(leading (?:tone|note)s?|tonici[sz]ation|secondary dominants?|subdominants?)(?![A-Za-z_-])/iu;
  it('kein deutscher Funktionsbegriff steht als freies Wort im Text', () => {
    for (const [key, value] of texts('de')) expect(value, key).not.toMatch(DE);
  });
  it.each(['en-US', 'en-GB'] as const)(
    'kein englischer Funktionsbegriff als freies Wort (%s)',
    (locale) => {
      for (const [key, value] of texts(locale)) expect(value, key).not.toMatch(EN);
    },
  );
});

describe.each(LOCALES)('M5 N-BG3 Auflösung (%s)', (locale) => {
  const t = createContentI18n(locale, content).t as unknown as (key: string) => string;
  const ex = createI18n(locale).t as unknown as (key: string) => string;
  it('löst die Verweise in Lerntexten und Aufgaben auf', () => {
    const leading = t('content.levelFour.units.voiceLeading.leadingBody');
    const tonicization = t('content.levelThree.units.harmonyModulation.tonicizationBody');
    const hint = ex('exercise.contextHint2_leading-tone-target');
    for (const text of [leading, tonicization, hint]) expect(text).not.toMatch(/\$t\(|glossary:/u);
    if (locale === 'de') {
      expect(leading).toContain('Der Leitton strebt');
      expect(tonicization).toContain('(Tonikalisierung)');
    } else if (locale === 'en-US') {
      expect(leading).toContain('the leading tone often moves to the tonic');
      expect(tonicization).toContain('(tonicization)');
      expect(hint).toContain('A leading tone lies');
    } else {
      expect(leading).toContain('the leading note often moves to the tonic');
      expect(tonicization).toContain('(tonicisation)');
      expect(hint).toContain('A leading note lies');
    }
  });
  it('setzt Titel am Satzanfang groß', () => {
    const title = t('content.levelThree.units.harmonyFunctions.subdominantTitle');
    expect(title).toBe(locale === 'de' ? 'Subdominante' : 'Subdominant');
  });
});
