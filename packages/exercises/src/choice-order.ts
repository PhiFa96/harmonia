import type { Pitch } from '@harmonia/theory';
import { comparePitches, parseNoteName, parsePitch, withOctave } from '@harmonia/theory';

/** Kennungen wie `C4`, `pitch:C#5`, `note:Eb` oder `F:1` (Stammton und Versetzung). */
const NOTE_CHOICE = /^(?:(?:pitch|note):)?([A-G])(?:([#b]{0,2})(\d)?|:(-?[0-2]))$/;

function choicePitch(choice: string): Pitch | undefined {
  const match = NOTE_CHOICE.exec(choice);
  if (!match) return undefined;
  const [, letter = '', accidentals = '', octave, alter] = match;
  const signs =
    alter === undefined
      ? accidentals
      : (alter.startsWith('-') ? 'b' : '#').repeat(Math.abs(Number(alter)));
  // Namen ohne Oktave liegen alle in derselben Oktave.
  return octave === undefined
    ? withOctave(parseNoteName(letter + signs), 4)
    : parsePitch(letter + signs + octave);
}

/**
 * Antworten, die einen Ton nennen, in der Reihenfolge der Klaviatur von links nach rechts. Andere
 * Antworten liefern `undefined`; sie behalten die Reihenfolge der Aufgabe.
 */
export function keyboardOrder(choices: readonly string[]): string[] | undefined {
  const keys = choices.map((choice) => ({ choice, pitch: choicePitch(choice) }));
  const notes = keys.flatMap(({ choice, pitch }) => (pitch ? [{ choice, pitch }] : []));
  if (!notes.length || notes.length < keys.length) return undefined;
  return notes.sort((a, b) => comparePitches(a.pitch, b.pitch)).map(({ choice }) => choice);
}
