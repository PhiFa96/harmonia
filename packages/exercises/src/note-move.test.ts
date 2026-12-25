import type { TextLocale } from '@harmonia/i18n';
import { parsePitch } from '@harmonia/theory';
import { describe, expect, it } from 'vitest';

import { noteMoveText } from './feedback.ts';

const text = (from: string, to: string, locale: TextLocale = 'de') =>
  noteMoveText(parsePitch(from), parsePitch(to), locale);

describe('Weg von Ton zu Ton beim freien Spielen', () => {
  it.each([
    ['C4', 'E4', 'Große Terz nach oben', 'Up a major third'],
    ['E4', 'C4', 'Große Terz nach unten', 'Down a major third'],
    ['C4', 'G4', 'Reine Quinte nach oben', 'Up a perfect fifth'],
    ['C5', 'C4', 'Reine Oktave nach unten', 'Down an octave'],
    ['C4', 'F#4', 'Übermäßige Quarte nach oben', 'Up an augmented fourth'],
    ['C5', 'Gb4', 'Übermäßige Quarte nach unten', 'Down an augmented fourth'],
    ['C4', 'C6', 'Reine Quintdezime nach oben', 'Up a perfect fifteenth'],
  ])('%s → %s', (from, to, de, en) => {
    expect(text(from, to)).toBe(de);
    expect(text(from, to, 'en-US')).toBe(en);
  });

  it('nennt Halb- und Ganzton unabhängig von der Schreibweise, in Großbritannien „semitone“ und „tone“', () => {
    expect(text('E4', 'F4')).toBe('Ein Halbton nach oben');
    expect(text('C4', 'C#4')).toBe('Ein Halbton nach oben');
    expect(text('D4', 'C4')).toBe('Ein Ganzton nach unten');
    expect(text('E4', 'F4', 'en-US')).toBe('Up a half step');
    expect(text('E4', 'F4', 'en-GB')).toBe('Up a semitone');
    expect(text('C4', 'D4', 'en-GB')).toBe('Up a tone');
  });

  it('unterscheidet denselben Ton von derselben Taste mit anderem Namen', () => {
    expect(text('F#4', 'F#4')).toBe('Derselbe Ton noch einmal');
    expect(text('F#4', 'Gb4')).toBe('Gleicher Klang, anderer Name');
  });

  it('bleibt still, wo es keinen gebräuchlichen Namen gibt', () => {
    expect(text('Cbb4', 'E##4')).toBe('');
  });
});
