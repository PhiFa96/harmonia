// Eigene Klangzeichen der App: weicher Schlägelklang, vollständig berechnet (keine Aufnahme).

import type { AudioContextLike, AudioNodeLike } from './context.ts';
import type { Voice } from './voice.ts';
import { scheduleTone } from './voice.ts';

export type Chime = 'correct' | 'incorrect' | 'complete';

/** Einsatz in Sekunden, MIDI-Nummer, Lautstärke, Klingdauer. */
type Stroke = readonly [at: number, midi: number, level: number, seconds: number];

/**
 * Richtig: aufsteigende Quarte zum Grundton (g²–c³). Falsch: ein leiser, tiefer Ton ohne
 * Fehler-Signal. Lektion geschafft: IV–V–I in C-Dur mit gebrochenem Schlussakkord.
 */
export const CHIMES: Readonly<Record<Chime, readonly Stroke[]>> = {
  correct: [
    [0, 79, 0.2, 0.35],
    [0.09, 84, 0.24, 0.6],
  ],
  incorrect: [[0, 55, 0.2, 0.3]],
  complete: [
    [0, 65, 0.11, 0.6],
    [0, 69, 0.1, 0.6],
    [0, 72, 0.13, 0.6],
    [0.22, 67, 0.11, 0.6],
    [0.22, 71, 0.1, 0.6],
    [0.22, 74, 0.13, 0.6],
    [0.44, 60, 0.13, 1.8],
    [0.52, 67, 0.11, 1.7],
    [0.6, 72, 0.13, 1.6],
    [0.68, 76, 0.14, 1.6],
    [0.76, 84, 0.14, 1.6],
  ],
};

/** Teiltöne eines Marimbastabs: Grundton und zwei Oktaven darüber, kurz verklingend. */
const PARTIALS = [
  { ratio: 1, level: 1, length: 1 },
  { ratio: 4, level: 0.22, length: 0.3 },
] as const;

/** Plant ein Klangzeichen; der Aufrufer stoppt die Stimmen bei Bedarf selbst. */
export function scheduleChime(
  ctx: AudioContextLike,
  output: AudioNodeLike,
  chime: Chime,
  when: number,
  referenceHz = 440,
): Voice[] {
  return CHIMES[chime].flatMap(([at, midi, level, seconds]) =>
    PARTIALS.map((partial) =>
      scheduleTone(ctx, output, referenceHz * 2 ** ((midi - 69) / 12) * partial.ratio, when + at, {
        duration: seconds * partial.length,
        peak: level * partial.level,
        wave: 'sine',
        attack: 0.004,
      }),
    ),
  );
}
