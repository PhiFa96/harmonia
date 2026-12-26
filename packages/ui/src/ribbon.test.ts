import { describe, expect, it } from 'vitest';

import type { Wave } from './ribbon.ts';
import {
  STAFF_LINES,
  ribbonPoint,
  staffOffset,
  staffPath,
  stringWave,
  swellGap,
} from './ribbon.ts';

const HERO: Wave = { axis: 'x', center: 200, amplitude: 26, length: 480, phase: 0.6 };
const PATH: Wave = { axis: 'y', center: 60, amplitude: 28, length: 208, phase: -Math.PI / 2 };

/** Linienzug aus einem Pfadstück */
function points(path: string): readonly (readonly [number, number])[] {
  return path
    .split('L')
    .map((part) => part.replace('M', '').split(' ').map(Number) as [number, number]);
}

function segments(path: string): readonly (readonly (readonly [number, number])[])[] {
  return path
    .split('M')
    .filter((part) => part !== '')
    .map(points);
}

/** Kleinster Abstand eines Punkts zu einem Linienzug */
function distance(
  [x, y]: readonly [number, number],
  line: readonly (readonly [number, number])[],
): number {
  let best = Infinity;
  for (let i = 1; i < line.length; i++) {
    const [ax, ay] = line[i - 1] ?? [0, 0];
    const [bx, by] = line[i] ?? [0, 0];
    const dx = bx - ax;
    const dy = by - ay;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
    best = Math.min(best, Math.hypot(x - ax - t * dx, y - ay - t * dy));
  }
  return best;
}

describe('Notenband', () => {
  it('ohne Ausschlag ist es eine gerade Notenzeile: fünf Linien im gleichen Abstand', () => {
    const flat: Wave = { ...HERO, amplitude: 0 };
    const lines = segments(staffPath(flat, 0, 100, 10));
    expect(lines).toHaveLength(5);
    expect(lines.map((line) => line[0])).toEqual([
      [0, 220],
      [0, 210],
      [0, 200],
      [0, 190],
      [0, 180],
    ]);
    for (const line of lines) {
      expect(line.at(-1)?.[0]).toBe(100);
    }
  });

  it.each([
    ['waagerecht', HERO, 11],
    ['senkrecht', PATH, 9],
  ] as const)('%s: benachbarte Linien bleiben in Kurven parallel', (_name, wave, gap) => {
    const lines = segments(staffPath(wave, 0, 2 * wave.length, gap));
    for (let i = 1; i < STAFF_LINES.length; i++) {
      const lower = lines[i - 1] ?? [];
      const upper = lines[i] ?? [];
      // Anfang und Ende auslassen: dort fehlt der Nachbarlinie das Gegenstück
      for (const point of upper.slice(4, -4)) {
        expect(distance(point, lower)).toBeGreaterThan(gap * 0.95);
        expect(distance(point, lower)).toBeLessThan(gap * 1.05);
      }
    }
  });

  it('Crescendo: der Linienabstand wächst gleichmäßig und bleibt außerhalb stehen', () => {
    expect([-1, 0, 0.5, 1, 2].map((share) => swellGap(10, [0.5, 1.5], share))).toEqual([
      5, 5, 10, 15, 15,
    ]);
    const flat: Wave = { ...HERO, amplitude: 0 };
    const lines = segments(
      staffPath(flat, 0, 100, 10, (along, line) => {
        return line * (swellGap(10, [0.5, 1.5], along / 100) - 10);
      }),
    );
    expect(lines.map((line) => line[0]?.[1])).toEqual([210, 205, 200, 195, 190]);
    expect(lines.map((line) => line.at(-1)?.[1])).toEqual([230, 215, 200, 185, 170]);
  });

  it.each([
    ['waagerecht', HERO],
    ['senkrecht', PATH],
  ] as const)('%s: die Drehung folgt der Steigung der Linie', (_name, wave) => {
    for (let along = 0; along <= 1000; along += 7) {
      const before = ribbonPoint(wave, along - 0.01);
      const after = ribbonPoint(wave, along + 0.01);
      const heading =
        wave.axis === 'x'
          ? Math.atan2(after.y - before.y, after.x - before.x)
          : -Math.atan2(after.x - before.x, after.y - before.y);
      expect(ribbonPoint(wave, along).angle).toBeCloseTo((heading * 180) / Math.PI, 2);
    }
  });

  it('beim waagerechten Band liegt ein höherer Ton weiter oben, beim senkrechten weiter rechts', () => {
    expect(ribbonPoint(HERO, 100, 20).y).toBeLessThan(ribbonPoint(HERO, 100, 0).y);
    expect(ribbonPoint(PATH, 100, 20).x).toBeGreaterThan(ribbonPoint(PATH, 100, 0).x);
  });
});

describe('Töne auf der Notenzeile', () => {
  it('e¹ liegt auf der untersten Linie, h¹ auf der mittleren, c¹ auf der ersten Hilfslinie', () => {
    expect(staffOffset(0, 10)).toBe(-20);
    expect(staffOffset(4, 10)).toBe(0);
    expect(staffOffset(8, 10)).toBe(20);
    expect(staffOffset(-2, 10)).toBe(-30);
  });
});

describe('schwingende Saite', () => {
  it('ruht vor und nach dem Anschlag', () => {
    expect(stringWave(0, 0, 8, 90)).toBe(0);
    expect(stringWave(0, 1, 8, 90)).toBe(0);
  });

  it('bleibt innerhalb des Ausschlags und wird nach außen und mit der Zeit schwächer', () => {
    for (let progress = 0; progress <= 1; progress += 0.01) {
      for (let distanceToNote = -600; distanceToNote <= 600; distanceToNote += 25) {
        const value = Math.abs(stringWave(distanceToNote, progress, 8, 90));
        expect(value).toBeLessThanOrEqual(8 * (1 - progress) ** 2 + 1e-9);
        expect(value).toBeLessThanOrEqual(
          Math.abs(stringWave(distanceToNote / 2, progress, 8, 90)) + 1e-9,
        );
      }
    }
  });
});
