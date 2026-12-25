// Vorschau bei der Eingabe mit der Maus: welcher Platz gemeint ist und welche Zeichen dort stünden.

import type { Pitch, StaffHit } from './input.ts';
import { setPitch } from './input.ts';
import type { EventRef, LayoutOptions } from './layout.ts';
import { layoutScore } from './layout.ts';
import type { Score } from './score.ts';
import type { SvgElement, SvgOptions } from './svg.ts';
import { svgScene } from './svg.ts';

/** Dasselbe Ereignis, unabhängig vom Ton im Akkord. */
export function sameEvent(a: EventRef, b: EventRef): boolean {
  return (
    a.measure === b.measure &&
    a.event === b.event &&
    (a.staff ?? 0) === (b.staff ?? 0) &&
    (a.voice ?? 0) === (b.voice ?? 0)
  );
}

/** Eingabeplatz zu einem Treffer: das getroffene Ereignis, sonst der einzige Platz in diesem Takt. */
export function editableSlot(
  hit: StaffHit,
  editable: readonly EventRef[] | undefined,
): EventRef | undefined {
  const direct = editable?.find((ref) => hit.event !== undefined && sameEvent(ref, hit.event));
  if (direct) return direct;
  const [only, ...others] = (editable ?? []).filter((ref) => ref.measure === hit.measure);
  return others.length ? undefined : only;
}

/** Alle Zeichen der Note (Kopf, Vorzeichen, Hals, Hilfslinien), die an diesem Platz entstünde. */
export function previewNote(
  score: Score,
  ref: EventRef,
  pitch: Pitch,
  scene: SvgOptions = {},
  options: LayoutOptions = {},
): readonly SvgElement[] {
  const layout = layoutScore(setPitch(score, ref, pitch), options);
  const own = layout.items.filter(
    (item) => 'ref' in item && item.ref !== undefined && sameEvent(item.ref, ref),
  );
  // Hilfslinien tragen keinen Bezug auf die Note; sie gehören zu dem Kopf, den sie kreuzen.
  const heads = own.flatMap((item) =>
    item.kind === 'glyph' && item.role === 'notehead' ? [item.x] : [],
  );
  const ledgerLines = layout.items.filter(
    (item) =>
      item.kind === 'line' &&
      item.role === 'ledgerLine' &&
      heads.some((x) => item.x1 <= x && x <= item.x2),
  );
  return svgScene({ ...layout, items: [...ledgerLines, ...own] }, scene).elements;
}
