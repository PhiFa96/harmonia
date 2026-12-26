import { formatPitch, fromMidi, midi, parsePitch } from '@harmonia/theory';
import { describe, expect, it } from 'vitest';
import {
  KEYBOARD_SHORTCUTS,
  MIN_WHITE_KEY,
  PIANO_RANGE,
  PRACTICE_RANGE,
  keyboardHit,
  keyboardLabel,
  keyboardLayout,
  keyboardPitch,
  keyboardSpelling,
  keyboardSpokenNames,
} from './keyboard.ts';

describe('Klaviatur', () => {
  it('enthält alle 88 Tasten A0–C8, mit 52 weißen und 36 schwarzen Tasten', () => {
    const layout = keyboardLayout(PIANO_RANGE);
    expect(layout.keys).toHaveLength(88);
    expect(layout.keys.filter((key) => !key.black)).toHaveLength(52);
    expect(layout.keys.filter((key) => key.black)).toHaveLength(36);
    expect(layout.width).toBe(52 * 80);
    expect(layout.keys.map((key) => key.midi)).toEqual(
      Array.from({ length: 88 }, (_, index) => index + 21),
    );
  });

  it('trifft jede Taste korrekt: schwarz oben, weiß im unteren Bereich', () => {
    for (const width of [MIN_WHITE_KEY, 44, 47.7, 80, 96, 112]) {
      const layout = keyboardLayout(PIANO_RANGE, width);
      for (const key of layout.keys) {
        expect(key.width).toBeCloseTo(key.black ? width * 0.6 : width);
        if (width >= 80) expect(key.width).toBeGreaterThanOrEqual(48);
        const y = key.black ? 30 : 170;
        expect(keyboardHit(layout, key.left + key.width / 2, y)?.midi).toBe(key.midi);
        expect(midi(keyboardPitch(key.midi))).toBe(key.midi);
      }
    }
  });

  it('hält schwarze Tasten auf Wunsch breit genug, mittig über der Fuge und einzeln zu treffen', () => {
    for (const range of [{ first: 57, last: 84 }, PRACTICE_RANGE, { first: 61, last: 63 }]) {
      const { keys, ...layout } = keyboardLayout(range, 32, 24);
      for (const [index, key] of keys.entries()) {
        const next = keys[index + 1];
        if (key.black) {
          expect(key.width).toBeCloseTo(24);
          if (next) expect(key.left + key.width / 2).toBeCloseTo(next.left);
        } else expect(key.width).toBe(32);
        const y = key.black ? 30 : 170;
        expect(keyboardHit({ keys, ...layout }, key.left + key.width / 2, y)).toBe(key);
      }
      // Auch oben bleibt zwischen zwei schwarzen Tasten die weiße sichtbar.
      const blacks = keys.filter(({ black }) => black);
      for (const [index, key] of blacks.entries())
        if (index) expect(key.left).toBeGreaterThan((blacks[index - 1]?.left ?? 0) + 24);
    }
    // Breite Tasten behalten ihre Maße.
    expect(keyboardLayout(PRACTICE_RANGE, 80, 24)).toEqual(keyboardLayout(PRACTICE_RANGE, 80));
  });

  it('schwarze Tasten haben Vorrang vor ihren weißen Nachbarn; keine Taste außerhalb', () => {
    const layout = keyboardLayout(PRACTICE_RANGE);
    expect(keyboardHit(layout, 70, 30)?.midi).toBe(61);
    expect(keyboardHit(layout, 70, 170)?.midi).toBe(60);
    for (const [x, y] of [
      [-1, 30],
      [layout.width, 30],
      [10, -1],
      [10, 200],
    ]) {
      expect(keyboardHit(layout, x ?? 0, y ?? 0)).toBeUndefined();
    }
  });

  it('Ausschnitte können auf schwarzen Tasten anfangen oder enden, ohne sie abzuschneiden', () => {
    for (const range of [
      { first: 61, last: 63 },
      { first: 61, last: 61 },
    ]) {
      const layout = keyboardLayout(range);
      for (const key of layout.keys) {
        expect(key.left).toBeGreaterThanOrEqual(0);
        expect(key.left + key.width).toBeLessThanOrEqual(layout.width);
        expect(keyboardHit(layout, key.left + key.width / 2, 30)?.midi).toBe(key.midi);
      }
    }
  });

  it('weist ungültige Bereiche und zu schmale Tasten zurück', () => {
    for (const range of [
      { first: 20, last: 108 },
      { first: 60, last: 109 },
      { first: 62, last: 60 },
      { first: 60.5, last: 70 },
    ]) {
      expect(() => keyboardLayout(range)).toThrow(RangeError);
    }
    expect(() => keyboardLayout(PRACTICE_RANGE, MIN_WHITE_KEY - 1)).toThrow(RangeError);
    expect(() => keyboardLayout(PRACTICE_RANGE, Number.NaN)).toThrow(RangeError);
  });

  it('H/B und internationale Namen stimmen, auch ohne sichtbare Beschriftung bleibt die Ansage', () => {
    expect(keyboardLabel(fromMidi(71), 'de')).toBe('h¹');
    expect(keyboardLabel(fromMidi(70, 'flat'), 'de')).toBe('b¹');
    expect(keyboardLabel(fromMidi(71), 'intl')).toBe('B4');
    expect(keyboardLabel(fromMidi(70, 'flat'), 'intl')).toBe('B♭4');
    expect(keyboardLabel(fromMidi(61), 'none')).toBe('');
    expect(keyboardSpokenNames(61, 'de')).toEqual(['eingestrichenes cis', 'eingestrichenes des']);
    expect(keyboardSpokenNames(61, 'en')).toEqual(['C sharp 4', 'D flat 4']);
  });

  it('die Übung bestimmt die Schreibweise unabhängig vom sichtbaren Benennungssystem', () => {
    const des = fromMidi(61, 'flat');
    expect(keyboardPitch(61, des)).toEqual(des);
    expect(keyboardPitch(62, des)).toEqual(fromMidi(62));
    const his = { letter: 'B', alter: 1, octave: 3 } as const;
    expect(keyboardPitch(60, his)).toEqual(his);
    expect(keyboardSpokenNames(60, 'de', his)).toEqual(['kleines his', 'eingestrichenes c']);
    expect(Object.values(KEYBOARD_SHORTCUTS)).toEqual(
      Array.from({ length: 17 }, (_, index) => index + 60),
    );
  });
});

describe('Schreibweise nach dem vorigen Ton', () => {
  const after = (previous: string, number: number) =>
    formatPitch(keyboardSpelling(number, parsePitch(previous)));

  it.each([
    // Halbtöne: aufwärts Kreuz, abwärts b
    ['C4', 61, 'C#4'],
    ['D4', 61, 'Db4'],
    ['G4', 68, 'G#4'],
    ['A4', 68, 'Ab4'],
    // Kleine Terz, kleine Septime, kleine Sexte statt übermäßiger Intervalle
    ['C4', 63, 'Eb4'],
    ['C4', 70, 'Bb4'],
    ['C4', 68, 'Ab4'],
    // Große Terz und große Sexte mit Kreuz
    ['D4', 66, 'F#4'],
    ['E4', 73, 'C#5'],
    ['A4', 61, 'C#4'],
    // Schwarze Tasten untereinander bleiben in ihrer Familie.
    ['F#4', 70, 'A#4'],
    ['Eb4', 68, 'Ab4'],
    // Tritonus: Richtung entscheidet
    ['C4', 66, 'F#4'],
    ['C5', 66, 'Gb4'],
  ] as const)('%s → Taste %i: %s', (previous, number, expected) => {
    expect(after(previous, number)).toBe(expected);
  });

  it('behält die Schreibweise bei derselben Taste und nimmt am Anfang das Kreuz', () => {
    expect(after('Gb4', 66)).toBe('Gb4');
    expect(formatPitch(keyboardSpelling(66))).toBe('F#4');
    expect(formatPitch(keyboardSpelling(64, parsePitch('Eb4')))).toBe('E4');
  });

  it('trifft von jeder Taste aus jede andere, auch nach doppelten Vorzeichen', () => {
    for (const previous of ['C##4', 'Cbb4', 'B##4', 'Fbb5', 'F#4', 'Db5']) {
      for (let number = 60; number <= 84; number++) {
        expect(midi(keyboardSpelling(number, parsePitch(previous)))).toBe(number);
      }
    }
  });
});
