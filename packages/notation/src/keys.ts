// Wann ein Beispiel auf der Klaviatur bleiben muss, obwohl ein anderes Instrument gewählt ist.

import type { Pitch } from '@harmonia/theory';
import { midi } from '@harmonia/theory';

export interface PlannedTone {
  readonly pitch: Pitch;
  readonly onsetSeconds: number;
  readonly durationSeconds: number;
  readonly velocity?: number;
}

/** Streicherproben reichen von C2 bis F6; kürzere Töne als 0,28 s sprechen zu langsam an. */
const RANGE = { lowest: 36, highest: 89, shortest: 0.28 } as const;

/**
 * Rhythmen auf einem Ton, schnelle Folgen und Töne außerhalb des Umfangs klingen immer auf dem
 * Klavier. Die Entscheidung gilt für das ganze Beispiel, damit das Instrument nie mittendrin wechselt.
 */
export function needsKeys(tones: readonly Omit<PlannedTone, 'onsetSeconds'>[]): boolean {
  const heights = new Set(tones.map((tone) => midi(tone.pitch)));
  return (
    (tones.length > 2 && heights.size === 1) ||
    tones.some((tone) => tone.durationSeconds < RANGE.shortest) ||
    [...heights].some((height) => height < RANGE.lowest || height > RANGE.highest)
  );
}
