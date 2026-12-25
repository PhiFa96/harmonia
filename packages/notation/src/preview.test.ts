import { parsePitch } from '@harmonia/theory';
import { describe, expect, it } from 'vitest';

import { setPitch } from './input.ts';
import { layoutScore } from './layout.ts';
import { editableSlot, previewNote, sameEvent } from './preview.ts';
import { parseScore } from './shorthand.ts';
import { svgScene } from './svg.ts';

const pitch = parsePitch('G4');
const hit = (measure: number, event?: number) => ({
  step: 6,
  pitch,
  measure,
  ...(event === undefined ? {} : { event: { measure, event } }),
});

describe('sameEvent', () => {
  it('beachtet System und Stimme, nicht den Ton im Akkord', () => {
    expect(sameEvent({ measure: 0, event: 1 }, { measure: 0, event: 1, staff: 0, voice: 0 })).toBe(
      true,
    );
    expect(sameEvent({ measure: 0, event: 1, note: 0 }, { measure: 0, event: 1, note: 2 })).toBe(
      true,
    );
    expect(sameEvent({ measure: 0, event: 1 }, { measure: 0, event: 1, voice: 1 })).toBe(false);
    expect(sameEvent({ measure: 0, event: 1 }, { measure: 1, event: 1 })).toBe(false);
  });
});

describe('editableSlot', () => {
  const first = { measure: 0, event: 0 },
    second = { measure: 0, event: 1 };

  it('nimmt das getroffene Ereignis, wenn es bearbeitet werden darf', () => {
    expect(editableSlot(hit(0, 1), [first, second])).toBe(second);
  });

  it('nimmt daneben den einzigen Platz im Takt', () => {
    expect(editableSlot(hit(0), [second])).toBe(second);
    // Die vorgegebene Note ist gesperrt; gemeint ist der freie Platz daneben.
    expect(editableSlot(hit(0, 0), [second])).toBe(second);
  });

  it('rät nicht zwischen mehreren Plätzen und nicht in einem anderen Takt', () => {
    expect(editableSlot(hit(0), [first, second])).toBeUndefined();
    expect(editableSlot(hit(1), [first])).toBeUndefined();
    expect(editableSlot(hit(0, 0), undefined)).toBeUndefined();
  });
});

describe('previewNote', () => {
  const score = parseScore('treble | 4/4 | C5/2 r/2');
  const slot = { measure: 0, event: 1 };
  const preview = (name: string, text = score) => previewNote(text, slot, parsePitch(name));

  it('zeichnet nur die Note, die an diesem Platz entstünde: Kopf und Hals', () => {
    const elements = preview('G4');
    expect(elements.map(({ kind }) => kind)).toEqual(['text', 'line']);
    expect(elements.every((element) => element.ref && sameEvent(element.ref, slot))).toBe(true);
  });

  it('enthält Vorzeichen und jede Hilfslinie', () => {
    const plain = preview('G4').length;
    expect(preview('G#4')).toHaveLength(plain + 1);
    expect(preview('C4')).toHaveLength(plain + 1);
    expect(preview('A3')).toHaveLength(plain + 2);
    expect(preview('C6')).toHaveLength(plain + 2);
  });

  it('lässt die Hilfslinien der anderen Noten weg', () => {
    const plain = preview('G4').length;
    expect(preview('G4', parseScore('treble | 4/4 | A3/2 r/2'))).toHaveLength(plain);
  });

  it('steht genau dort, wo die gesetzte Note stehen wird', () => {
    const placed = svgScene(layoutScore(setPitch(score, slot, parsePitch('A3'))));
    for (const element of preview('A3')) expect(placed.elements).toContainEqual(element);
  });
});
