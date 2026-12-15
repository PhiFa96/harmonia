import { describe, expect, it } from 'vitest';

import authored from './authored-content.json' with { type: 'json' };
import { createContentI18n } from './instance.ts';
import type { AppLocale } from './locale.ts';

// M5-K6: offene Sprachhinweise aus dem Erstdurchgang der Stufen 1–2
// (docs/quality/m5/k6-pr-beschreibung.md). Geprüft wird der gerenderte Text.
const content = authored as unknown as Parameters<typeof createContentI18n>[1];
const text = (locale: AppLocale, key: string) =>
  createContentI18n(locale, content).t(key as `content.${string}` as never) as string;

describe('M5-K6 Lerntexte', () => {
  it('H1: Karte zu Notenwerten im 4/4-Takt', () => {
    expect(text('en-US', 'content.auralRhythmStart.card8Body')).toContain(
      'Each score shows one complete four-four measure; its events',
    );
    expect(text('en-GB', 'content.auralRhythmStart.card8Body')).toContain(
      'Each score shows one complete four-four bar; its events',
    );
  });

  it('H-1: Einheit statt Stufe', () => {
    expect(text('de', 'content.levelTwoQualitiesBuild.familiesBody')).toContain(
      'In dieser Einheit lernst du',
    );
    for (const locale of ['en-US', 'en-GB'] as const)
      expect(text(locale, 'content.levelTwoQualitiesBuild.familiesBody')).toContain(
        'This unit covers',
      );
  });

  it('H-2 und H-10: Halbtöne der Durtonleiter', () => {
    expect(text('de', 'content.levelTwoMajor.patternBody')).toContain(
      'Die Halbtöne liegen zwischen den Stufen 3–4 und 7–8.',
    );
    expect(text('en-US', 'content.levelTwoMajor.patternBody')).toMatch(
      /2–2–1–2–2–2–1 half steps\. Its half steps lie/u,
    );
    expect(text('en-GB', 'content.levelTwoMajor.patternBody')).toMatch(
      /2–2–1–2–2–2–1 semitones\. Its semitones lie/u,
    );
  });

  it('H-3: en-US schreibt Notennamen in der Vorzeichnungslektion mit Bindestrich', () => {
    for (const key of ['flatsBody', 'fCaption', 'bbCaption', 'gCaption', 'dCaption'])
      expect(text('en-US', `content.signatureReading.${key}`)).not.toMatch(
        /\b[A-G] (?:flat|sharp|natural)\b/u,
      );
  });

  it('H-3: en-US schreibt Notennamen überall mit Bindestrich, Tonleiternamen wie „A natural minor“ nicht', () => {
    const open: string[] = [];
    const walk = (value: unknown, path: string) => {
      if (typeof value === 'string') {
        for (const match of value.matchAll(/\b[A-G] (?:flat|sharp|natural)\b(?! minor)/gu))
          open.push(`${path}: ${match[0]}`);
      } else if (value && typeof value === 'object')
        for (const [key, child] of Object.entries(value)) walk(child, `${path}.${key}`);
    };
    walk(content['en-US'], 'en-US');
    expect(open).toEqual([]);
  });

  it('H-11 und H-13: amerikanische Formen in en-US, britische in en-GB', () => {
    expect(text('en-US', 'content.levelTwoSpelling.naturalCaption')).toContain('canceled F');
    expect(text('en-GB', 'content.levelTwoSpelling.naturalCaption')).toContain('cancelled F');
    for (const key of [
      'levelTwoInversion.invertBody',
      'levelTwoInversion.descendingBody',
      'levelTwoInversion.downCheckBody',
      'levelTwoKeys.fifthsBody',
      'levelTwoKeys.backwardsBody',
    ]) {
      expect(text('en-US', `content.${key}`)).not.toMatch(/\b(?:towards|downwards)\b/u);
      expect(text('en-GB', `content.${key}`)).toMatch(/\b(?:towards|downwards)\b/u);
    }
  });
});
