// Klangeinstellungen je Instrument, gemeinsam für App und Klangprüfung (tools/content-review).

import type { SamplerOptions } from '@harmonia/audio';

export const PIANO_SOUND: SamplerOptions = { velocityTone: true };

/** Bogen: weicher Einsatz, Ausschwingen der Saiten, gemessen gleich laut wie das Klavier (LUFS). */
export const STRINGS_SOUND: SamplerOptions = { attack: 0.045, release: 0.32, gain: 1.6 };

/** Der unbetonte Schlag der Engine (1000 Hz) spielt die Aufnahme unverändert, der betonte höher. */
export const WOODBLOCK_SOUND: {
  readonly midi: number;
  readonly cents: number;
  readonly sound: SamplerOptions;
} = { midi: 83, cents: 21.3, sound: { release: 0.18 } };
