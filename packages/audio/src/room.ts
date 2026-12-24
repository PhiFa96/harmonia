// Kleiner Raum um die Instrumente: Faltung mit einer selbst berechneten Raumantwort (keine Aufnahme).

import type { AudioBufferLike, AudioContextLike, AudioNodeLike } from './context.ts';

const SECONDS = 0.9;
/** Nachhallzeit (Abfall um 60 dB) in Sekunden: Kammermusikzimmer, kein Saal. */
const DECAY = 0.75;
/** Anteil des Raums. Pausen und Trennungen müssen hörbar bleiben. */
export const ROOM_LEVEL = 0.16;
/** Frühe Reflexionen: Zeit in ms, Pegel, Seite (−1 links, 1 rechts). */
const REFLECTIONS = [
  [11, 0.5, -0.6],
  [17, 0.42, 0.7],
  [23, 0.34, -0.3],
  [31, 0.27, 0.4],
  [41, 0.2, -0.8],
  [53, 0.15, 0.6],
] as const;

/** Reproduzierbares Rauschen (xorshift32), damit der Raum auf jedem Gerät gleich klingt. */
function noise(seed: number): () => number {
  let state = seed;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 0x80000000 - 1;
  };
}

/** Raumantwort eines Kanals mit Energie 1; `side` ist −1 für links und 1 für rechts. */
export function roomImpulse(sampleRate: number, side: -1 | 1): Float32Array {
  const data = new Float32Array(Math.round(SECONDS * sampleRate));
  const random = noise(side < 0 ? 0x1f2e3d4c : 0x5a6b7c8d);
  // Höhen verklingen im Raum zuerst: Der Tiefpass wird mit der Zeit dunkler.
  let low = 0;
  const start = Math.round(0.014 * sampleRate);
  for (let i = start; i < data.length; i++) {
    const t = i / sampleRate;
    const cutoff = 1800 + 4200 * Math.exp(-6 * t);
    low += (1 - Math.exp((-2 * Math.PI * cutoff) / sampleRate)) * (random() - low);
    const build = Math.min(1, (i - start) / (0.03 * sampleRate));
    const end = Math.min(1, (data.length - i) / (0.1 * sampleRate));
    data[i] = low * 0.14 * build * end * 10 ** ((-3 * t) / DECAY);
  }
  for (const [ms, level, pan] of REFLECTIONS) {
    const at = Math.round((ms / 1000) * sampleRate);
    data[at] = (data[at] ?? 0) + level * 0.35 * (1 + side * pan);
  }
  const energy = Math.sqrt(data.reduce((sum, x) => sum + x * x, 0));
  return data.map((x) => x / energy);
}

/**
 * Hängt den Raum vor `output` und liefert den Eingang für die Töne. Der direkte Klang läuft
 * unverändert und ohne zusätzliche Verzögerung. Fehlt die Faltung, bleibt es beim direkten Klang.
 */
export function connectRoom(ctx: AudioContextLike, output: AudioNodeLike): AudioNodeLike {
  if (!ctx.createConvolver || !ctx.createBuffer) return output;
  const impulse: AudioBufferLike = ctx.createBuffer(
    2,
    Math.round(SECONDS * ctx.sampleRate),
    ctx.sampleRate,
  );
  impulse.getChannelData(0).set(roomImpulse(ctx.sampleRate, -1));
  impulse.getChannelData(1).set(roomImpulse(ctx.sampleRate, 1));
  const convolver = ctx.createConvolver();
  // Vor dem Puffer setzen: Der Browser liest den Schalter beim Zuweisen.
  convolver.normalize = false;
  convolver.buffer = impulse;
  const input = ctx.createGain();
  const send = ctx.createGain();
  send.gain.value = ROOM_LEVEL;
  input.connect(output);
  input.connect(send);
  send.connect(convolver);
  convolver.connect(output);
  return input;
}
