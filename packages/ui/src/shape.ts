/** SVG-Pfad eines Rechtecks, wahlweise mit runden Ecken. */
export function roundedRect(
  x: number,
  y: number,
  width: number,
  height: number,
  radius = 0,
): string {
  const r = Math.min(radius, width / 2, height / 2);
  const corner = (dx: number, dy: number) =>
    r === 0 ? '' : `a${String(r)} ${String(r)} 0 0 1 ${String(dx * r)} ${String(dy * r)}`;
  const across = width - 2 * r;
  const down = height - 2 * r;
  return [
    `M${String(x + r)} ${String(y)}h${String(across)}`,
    corner(1, 1),
    `v${String(down)}`,
    corner(-1, 1),
    `h${String(-across)}`,
    corner(-1, -1),
    `v${String(-down)}`,
    corner(1, -1),
    'z',
  ].join('');
}
