// Die C-Dur-Tonleiter als Weg durch die Einrichtung: acht Töne, acht Schritte. Bühne und
// Fortschrittsanzeige verwenden dieselben Lagen im Violinschlüssel.

import type { Pitch } from '@harmonia/notation';

export const SCALE: readonly Pitch[] = [
  { letter: 'C', alter: 0, octave: 4 },
  { letter: 'D', alter: 0, octave: 4 },
  { letter: 'E', alter: 0, octave: 4 },
  { letter: 'F', alter: 0, octave: 4 },
  { letter: 'G', alter: 0, octave: 4 },
  { letter: 'A', alter: 0, octave: 4 },
  { letter: 'B', alter: 0, octave: 4 },
  { letter: 'C', alter: 0, octave: 5 },
];

/** Lage in Schritten über der untersten Linie (e¹ = 0); c¹ liegt auf der ersten Hilfslinie. */
export function scalePosition(index: number): number {
  return index - 2;
}

/** Ab der Mittellinie zeigt der Hals nach unten. */
export function stemUp(index: number): boolean {
  return scalePosition(index) < 4;
}

/** G-Schlüssel (SMuFL U+E050); sein Ursprung liegt auf der g¹-Linie, zwei Schritte über e¹. */
export const G_CLEF = '\uE050';
export const G_CLEF_POSITION = 2;
/** F-Schlüssel (SMuFL U+E062); sein Ursprung liegt auf der f-Linie, sechs Schritte über G. */
export const F_CLEF = '\uE062';
export const F_CLEF_POSITION = 6;
/** Kreuz (SMuFL U+E262) */
export const SHARP = '\uE262';
