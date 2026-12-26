// Freie Tonfolge: gespielte Töne ohne Takt nebeneinander, z. B. beim Ausprobieren auf der Klaviatur.
// Dahinter steht immer ein freier Platz für die nächste Note.

import type { Pitch } from '@harmonia/theory';
import { duration, timeSignature } from '@harmonia/theory';

import type { StaffStep } from './input.ts';
import { naturalAtStep, stepOf } from './input.ts';
import type { KeyboardRange } from './keyboard.ts';
import type { Score } from './score.ts';
import { note, rest, singleStaffScore } from './score.ts';

/** So viele Töne bleiben stehen: eine Tonleiter mit ihrer Oktave. Danach fällt der älteste weg. */
export const FREE_LINE_NOTES = 8;

export type FreeLineClef = 'treble' | 'bass';

/** Zwei Oktaven je Schlüssel: die Tasten und die dazugehörenden Stellen im Notensystem */
export const FREE_LINE_RANGES: Readonly<
  Record<
    FreeLineClef,
    {
      readonly keys: KeyboardRange;
      readonly steps: { readonly highest: StaffStep; readonly lowest: StaffStep };
    }
  >
> = {
  treble: { keys: { first: 60, last: 84 }, steps: { highest: -4, lowest: 10 } },
  bass: { keys: { first: 36, last: 60 }, steps: { highest: -2, lowest: 12 } },
};

export interface FreeLine {
  readonly notes: readonly Pitch[];
  /** Nummer des gewählten Tons; −1, solange nichts dasteht */
  readonly at: number;
}

export const EMPTY_LINE: FreeLine = { notes: [], at: -1 };

/** Hängt einen Ton an und wählt ihn. */
export function addNote(line: FreeLine, pitch: Pitch): FreeLine {
  const notes = [...line.notes, pitch].slice(-FREE_LINE_NOTES);
  return { notes, at: notes.length - 1 };
}

/** Wählt den Ton an dieser Stelle; mit `pitch` bekommt er eine neue Tonhöhe. */
export function chooseNote(line: FreeLine, at: number, pitch?: Pitch): FreeLine {
  return {
    notes: pitch ? line.notes.map((old, index) => (index === at ? pitch : old)) : line.notes,
    at,
  };
}

/** Nimmt den gewählten Ton heraus; gewählt ist danach der folgende, am Ende der letzte. */
export function removeNote(line: FreeLine): FreeLine {
  const notes = line.notes.filter((_, index) => index !== line.at);
  return { notes, at: Math.min(line.at, notes.length - 1) };
}

/** Stammton `steps` Stufen höher (oder tiefer), begrenzt auf die beiden Oktaven des Schlüssels */
export function moveNote(pitch: Pitch, steps: number, clef: FreeLineClef): Pitch {
  const { highest, lowest } = FREE_LINE_RANGES[clef].steps;
  const step = Math.min(lowest, Math.max(highest, stepOf(pitch, clef) - steps));
  return { ...naturalAtStep(step, clef), alter: 0 };
}

const QUARTER = duration('quarter');

/** Notenbild dazu, für `LayoutOptions.columns`: jeder Ton in einem eigenen Takt, zuletzt der freie Platz */
export function freeLineScore(notes: readonly Pitch[], clef: FreeLineClef): Score {
  return singleStaffScore([...notes.map((pitch) => [note(pitch, QUARTER)]), [rest(QUARTER)]], {
    clef,
    timeSignature: timeSignature(1, 4),
  });
}
