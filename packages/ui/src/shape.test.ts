import { describe, expect, it } from 'vitest';

import { roundedRect } from './shape.ts';

/** Endpunkte der relativen Befehle aufsummieren: Der Umriss muss sich schließen. */
function corners(path: string): (readonly [number, number])[] {
  let x = 0;
  let y = 0;
  const points: (readonly [number, number])[] = [];
  for (const [, command = '', rest = ''] of path.matchAll(/([Mhva])([^Mhvaz]*)/g)) {
    const values = rest.trim().split(/\s+/).map(Number);
    if (command === 'M') [x, y] = [values[0] ?? NaN, values[1] ?? NaN];
    else if (command === 'h') x += values[0] ?? NaN;
    else if (command === 'v') y += values[0] ?? NaN;
    else {
      x += values[5] ?? NaN;
      y += values[6] ?? NaN;
    }
    points.push([x, y]);
  }
  return points;
}

describe('roundedRect', () => {
  it('umläuft das Rechteck und endet am Anfang', () => {
    expect(corners(roundedRect(2, 3, 10, 6))).toEqual([
      [2, 3],
      [12, 3],
      [12, 9],
      [2, 9],
      [2, 3],
    ]);
    const rounded = corners(roundedRect(0, 0, 20, 10, 4));
    expect(rounded.at(-1)).toEqual(rounded[0]);
    expect(Math.max(...rounded.map(([x]) => x))).toBe(20);
    expect(Math.max(...rounded.map(([, y]) => y))).toBe(10);
  });

  it('begrenzt den Radius auf die halbe kürzere Seite', () => {
    expect(roundedRect(0, 0, 20, 10, 99)).toBe(roundedRect(0, 0, 20, 10, 5));
  });
});
