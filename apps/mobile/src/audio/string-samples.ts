// Generiert von tools/prepare-instruments.mjs – nicht von Hand ändern.
// Streicher: VSCO 2 Community Edition (Cello Section, Violin Section), Versilian Studios, CC0 1.0.
// Bearbeitet: Auswahl, Einschwingen gekürzt, auf 5 s gekürzt und ausgeblendet, gleicher Pegel, MP3.

import C2 from '../../assets/sounds/strings/C2.mp3';
import E2 from '../../assets/sounds/strings/E2.mp3';
import G2 from '../../assets/sounds/strings/G2.mp3';
import B2 from '../../assets/sounds/strings/B2.mp3';
import D3 from '../../assets/sounds/strings/D3.mp3';
import F3 from '../../assets/sounds/strings/F3.mp3';
import G3 from '../../assets/sounds/strings/G3.mp3';
import A3 from '../../assets/sounds/strings/A3.mp3';
import B3 from '../../assets/sounds/strings/B3.mp3';
import D4 from '../../assets/sounds/strings/D4.mp3';
import Fs4 from '../../assets/sounds/strings/Fs4.mp3';
import A4 from '../../assets/sounds/strings/A4.mp3';
import C5 from '../../assets/sounds/strings/C5.mp3';
import E5 from '../../assets/sounds/strings/E5.mp3';
import G5 from '../../assets/sounds/strings/G5.mp3';
import B5 from '../../assets/sounds/strings/B5.mp3';
import D6 from '../../assets/sounds/strings/D6.mp3';

/** MIDI-Nummer, Asset und mittlere Stimmung über das Vibrato in Cent (a¹ = 440 Hz). */
export const STRING_SAMPLES: readonly {
  readonly midi: number;
  readonly asset: number;
  readonly cents: number;
}[] = [
  { midi: 36, asset: C2, cents: -0.6 },
  { midi: 40, asset: E2, cents: -3 },
  { midi: 43, asset: G2, cents: -0.5 },
  { midi: 47, asset: B2, cents: 0.2 },
  { midi: 50, asset: D3, cents: 2.2 },
  { midi: 53, asset: F3, cents: 0.4 },
  { midi: 55, asset: G3, cents: 0.1 },
  { midi: 57, asset: A3, cents: -0.3 },
  { midi: 59, asset: B3, cents: 1 },
  { midi: 62, asset: D4, cents: 0 },
  { midi: 66, asset: Fs4, cents: -0.5 },
  { midi: 69, asset: A4, cents: -0.5 },
  { midi: 72, asset: C5, cents: -1 },
  { midi: 76, asset: E5, cents: -0.1 },
  { midi: 79, asset: G5, cents: 1.6 },
  { midi: 83, asset: B5, cents: -0.2 },
  { midi: 86, asset: D6, cents: 2.7 },
];
