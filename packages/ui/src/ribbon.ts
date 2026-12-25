// Notenband: fünf parallele Linien, die einer sanften Welle folgen. Das Leitmotiv von Harmonia
// (docs/plan/design-richtung.md): Bühne der Einrichtung, Lernpfad und Premium zeichnen es mit denselben
// Funktionen. Reine Geometrie ohne React; als Worklets nutzbar, damit die Linien im UI-Thread schwingen.

export interface Wave {
  /** Laufrichtung des Bands: `x` waagerecht wie eine Notenzeile, `y` senkrecht wie der Lernpfad. */
  readonly axis: 'x' | 'y';
  /** Mittellage quer zur Laufrichtung (pt) */
  readonly center: number;
  /** Ausschlag der Welle (pt) */
  readonly amplitude: number;
  /** Länge einer ganzen Welle in Laufrichtung (pt) */
  readonly length: number;
  /** Verschiebung der Welle im Bogenmaß */
  readonly phase: number;
}

export interface RibbonPoint {
  readonly x: number;
  readonly y: number;
  /** Drehung gegen die ungewellte Lage in Grad (Uhrzeigersinn) */
  readonly angle: number;
}

/** Abstände der fünf Linien von der Mittellinie in Linienabständen, von unten (links) nach oben (rechts). */
export const STAFF_LINES = [-2, -1, 0, 1, 2] as const;

/** Schrittweite der gezeichneten Linienzüge (pt); klein genug, dass keine Ecken sichtbar sind. */
const STEP = 8;

/**
 * Punkt auf dem Band. `along` läuft in Laufrichtung, `offset` steht senkrecht zur Linie: beim
 * waagerechten Band nach oben, beim senkrechten nach rechts. So bleiben die Linien auch in Kurven parallel.
 */
export function ribbonPoint(wave: Wave, along: number, offset = 0): RibbonPoint {
  'worklet';
  const turn = (2 * Math.PI) / wave.length;
  const angle = along * turn + wave.phase;
  const middle = wave.center + wave.amplitude * Math.sin(angle);
  const slope = wave.amplitude * turn * Math.cos(angle);
  const norm = Math.hypot(1, slope);
  const tilt = (Math.atan(slope) * 180) / Math.PI;
  return wave.axis === 'x'
    ? { x: along + (offset * slope) / norm, y: middle - offset / norm, angle: tilt }
    : { x: middle + offset / norm, y: along - (offset * slope) / norm, angle: -tilt };
}

/** Auslenkung einer Linie an einer Stelle (pt), z. B. eine schwingende Saite. */
export type Displacement = (along: number, line: number) => number;

/** Linien des Bands zwischen zwei Stellen als ein SVG-Pfad. Standard: alle fünf */
export function staffPath(
  wave: Wave,
  from: number,
  to: number,
  gap: number,
  displace?: Displacement,
  lines: readonly number[] = STAFF_LINES,
): string {
  'worklet';
  const steps = Math.max(1, Math.ceil((to - from) / STEP));
  let path = '';
  for (const line of lines) {
    for (let i = 0; i <= steps; i++) {
      const along = from + ((to - from) * i) / steps;
      const shift = displace ? displace(along, line) : 0;
      const point = ribbonPoint(wave, along, line * gap + shift);
      path += `${i === 0 ? 'M' : 'L'}${point.x.toFixed(1)} ${point.y.toFixed(1)}`;
    }
  }
  return path;
}

/** Crescendo: Faktor für den Linienabstand am Anfang und am Ende des Bands. */
export type Swell = readonly [from: number, to: number];

/** Linienabstand an einer Stelle zwischen 0 (Anfang) und 1 (Ende), wenn sich das Band auffächert (pt) */
export function swellGap(gap: number, [from, to]: Swell, share: number): number {
  'worklet';
  return gap * (from + (to - from) * Math.min(1, Math.max(0, share)));
}

/**
 * Abstand eines Tons von der Mittellinie im Violinschlüssel (pt): ein diatonischer Schritt ist ein halber
 * Linienabstand. `position` zählt Schritte über der untersten Linie (e¹ = 0, h¹ = 4, c¹ = −2).
 */
export function staffOffset(position: number, gap: number): number {
  'worklet';
  return ((position - 4) * gap) / 2;
}

/**
 * Nachschwingen einer angeschlagenen Saite: am Anschlag am stärksten, nach außen und mit der Zeit
 * schwächer. `progress` läuft von 0 bis 1; bei 0 und 1 ist die Linie in Ruhe.
 */
export function stringWave(
  distance: number,
  progress: number,
  amplitude: number,
  reach: number,
): number {
  'worklet';
  if (progress <= 0 || progress >= 1) return 0;
  const spread = Math.exp(-((distance / reach) ** 2));
  const decay = (1 - progress) ** 2;
  return amplitude * spread * decay * Math.sin(progress * Math.PI * 12);
}
