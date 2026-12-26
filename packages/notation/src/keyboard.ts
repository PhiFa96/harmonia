// Klaviatur-Geometrie und Benennung (P1.18). Die Schreibweise kommt aus der Theorie-Engine.
import type { Pitch } from '@harmonia/theory';
import { fromMidi, intervalBetween, midi, pitchName, spokenPitchName } from '@harmonia/theory';

import type { Score } from './score.ts';
import { scoreTimeline } from './timeline.ts';

export type KeyboardLabels = 'none' | 'de' | 'intl';
export interface KeyboardRange {
  readonly first: number;
  readonly last: number;
}
export interface PianoKey {
  readonly midi: number;
  readonly black: boolean;
  readonly left: number;
  readonly width: number;
}
export interface KeyboardLayout {
  readonly keys: readonly PianoKey[];
  readonly width: number;
  readonly height: number;
  readonly blackHeight: number;
}

export const PIANO_RANGE: KeyboardRange = { first: 21, last: 108 };
export const PRACTICE_RANGE: KeyboardRange = { first: 60, last: 76 };
export const MIDDLE_PIANO_RANGE: KeyboardRange = { first: 48, last: 84 };

/** Eine Liste für Markierungen und Bereichsprüfung, mit originaler Schreibweise für die Ansage. */
export function keyboardExampleTargets(score: Score, range: KeyboardRange) {
  const pitches = scoreTimeline(score, { bpm: 90 }).tones.map(({ pitch }) => pitch);
  const midi = [...new Set(pitches.map(keyboardMidi))];
  return { pitches, midi, outside: midi.filter((key) => key < range.first || key > range.last) };
}

/**
 * Schmalste weiße Taste, auf der ein Tonname noch lesbar ist. Das genügt nur für Bilder; zum Spielen setzt
 * die App je nach Zeigegerät breitere Tasten voraus (ab 80 pt ist auch die schwarze mindestens 48 pt breit).
 */
export const MIN_WHITE_KEY = 26;

/**
 * Alle 88 Tasten; eine schwarze Taste ist 0,6-mal so breit wie eine weiße, aber mindestens `minBlack` pt:
 * Beim Spielen muss sie auch zwischen schmalen weißen Tasten gut zu treffen sein.
 */
export function keyboardLayout(
  range: KeyboardRange,
  whiteWidth = 80,
  minBlack = 0,
): KeyboardLayout {
  if (
    !Number.isInteger(range.first) ||
    !Number.isInteger(range.last) ||
    range.first < PIANO_RANGE.first ||
    range.last > PIANO_RANGE.last ||
    range.first > range.last ||
    !Number.isFinite(whiteWidth) ||
    whiteWidth < MIN_WHITE_KEY
  ) {
    throw new RangeError('Ungültiger Klaviatur-Ausschnitt oder zu schmale Tasten');
  }
  const keys: PianoKey[] = [];
  const blackShare = Math.max(0.6, minBlack / whiteWidth);
  let whites = 0;
  for (let number = range.first; number <= range.last; number++) {
    const black = fromMidi(number).alter !== 0;
    // Auch Ausschnitte, die mit einer schwarzen Taste beginnen, bekommen eine volle Trefferfläche.
    if (black && keys.length === 0) whites = blackShare / 2;
    keys.push({
      midi: number,
      black,
      left: black ? (whites - blackShare / 2) * whiteWidth : whites * whiteWidth,
      width: black ? whiteWidth * blackShare : whiteWidth,
    });
    if (!black) whites++;
  }
  const width = Math.max(...keys.map((key) => key.left + key.width));
  return { keys, width, height: 200, blackHeight: 124 };
}

/** Schwarze Tasten haben im überlappenden Bereich Vorrang. Außerhalb: kein Ton. */
export function keyboardHit(layout: KeyboardLayout, x: number, y: number): PianoKey | undefined {
  if (x < 0 || x >= layout.width || y < 0 || y >= layout.height) return undefined;
  if (y < layout.blackHeight) {
    const black = layout.keys.find((key) => key.black && x >= key.left && x < key.left + key.width);
    if (black) return black;
  }
  return layout.keys.find((key) => !key.black && x >= key.left && x < key.left + key.width);
}

/** Die Übung kann auch enharmonische Schreibweisen vorgeben (z. B. Des statt Cis). */
export function keyboardPitch(number: number, spelling?: Pitch): Pitch {
  return spelling && midi(spelling) === number ? spelling : fromMidi(number);
}

/**
 * Schreibweise einer schwarzen Taste, wenn nur der vorige Ton bekannt ist: einen Halbton aufwärts mit
 * Kreuz, abwärts mit b; sonst so, dass ein reines, großes oder kleines Intervall entsteht (nach c also es,
 * nicht dis). Beim Tritonus entscheidet wieder die Richtung.
 */
export function keyboardSpelling(number: number, previous?: Pitch): Pitch {
  const sharp = fromMidi(number);
  if (sharp.alter === 0 || !previous) return sharp;
  const flat = fromMidi(number, 'flat');
  const distance = number - midi(previous);
  if (distance === 0) return previous;
  const plain = [sharp, flat].filter((pitch) => isPlainInterval(previous, pitch));
  const [only] = plain;
  return only && plain.length === 1 && Math.abs(distance) > 1 ? only : distance > 0 ? sharp : flat;
}

function isPlainInterval(from: Pitch, to: Pitch): boolean {
  try {
    return ['P', 'M', 'm'].includes(intervalBetween(from, to).quality);
  } catch {
    // Mehr als doppelt übermäßig oder vermindert, etwa nach einem Doppelkreuz
    return false;
  }
}

export function keyboardLabel(pitch: Pitch, labels: KeyboardLabels): string {
  if (labels === 'none') return '';
  return pitchName(pitch, { system: labels, octave: labels === 'de' ? 'helmholtz' : 'scientific' });
}

/** Schwarze Tasten werden mit beiden üblichen Namen angesagt, unabhängig von sichtbaren Labels. */
export function keyboardSpokenNames(
  number: number,
  language: 'de' | 'en',
  spelling?: Pitch,
): readonly string[] {
  const sharp = fromMidi(number);
  const names = [spokenPitchName(sharp, language)];
  if (sharp.alter !== 0) names.push(spokenPitchName(fromMidi(number, 'flat'), language));
  if (spelling && midi(spelling) === number) {
    const name = spokenPitchName(spelling, language);
    if (!names.includes(name)) names.unshift(name);
  }
  return names;
}

export function keyboardMidi(pitch: Pitch): number {
  return midi(pitch);
}

/** Physische Web-Tasten: eine chromatische Oktave plus Quinte ab c¹. Nur bei Klaviatur-Fokus. */
export const KEYBOARD_SHORTCUTS: Readonly<Record<string, number>> = {
  KeyA: 60,
  KeyW: 61,
  KeyS: 62,
  KeyE: 63,
  KeyD: 64,
  KeyF: 65,
  KeyT: 66,
  KeyG: 67,
  KeyY: 68,
  KeyH: 69,
  KeyU: 70,
  KeyJ: 71,
  KeyK: 72,
  KeyO: 73,
  KeyL: 74,
  KeyP: 75,
  Semicolon: 76,
};
