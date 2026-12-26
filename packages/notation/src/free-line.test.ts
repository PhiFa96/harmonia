import { formatPitch, midi, parsePitch } from '@harmonia/theory';
import { describe, expect, it } from 'vitest';

import type { FreeLine } from './free-line.ts';
import {
  EMPTY_LINE,
  FREE_LINE_NOTES,
  FREE_LINE_RANGES,
  addNote,
  chooseNote,
  freeLineScore,
  moveNote,
  removeNote,
} from './free-line.ts';
import { hitTest, measureAt, naturalAtStep, stepOf } from './input.ts';
import { eventBounds, layoutScore, staffY } from './layout.ts';
import { validateScore } from './score.ts';
import { svgScene } from './svg.ts';
import { scoreTimeline } from './timeline.ts';

const line = (...notes: string[]): FreeLine =>
  notes.reduce((current, text) => addNote(current, parsePitch(text)), EMPTY_LINE);
const names = ({ notes }: FreeLine) => notes.map((pitch) => formatPitch(pitch));
const columns = { count: FREE_LINE_NOTES + 1, width: 45 } as const;
const layoutOf = (value: FreeLine, clef: 'treble' | 'bass' = 'treble') =>
  layoutScore(freeLineScore(value.notes, clef), { columns });

describe('Freie Tonfolge', () => {
  it('hängt Töne an, wählt den letzten und lässt ab dem neunten den ältesten weg', () => {
    const scale = line('C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5');
    expect(scale.at).toBe(7);
    const next = addNote(scale, parsePitch('D5'));
    expect(names(next)).toEqual(['D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5', 'D5']);
    expect(next.at).toBe(7);
  });

  it('wählt, ändert und entfernt einen einzelnen Ton', () => {
    const three = line('C4', 'E4', 'G4');
    expect(chooseNote(three, 0)).toEqual({ ...three, at: 0 });
    const minor = chooseNote(three, 1, parsePitch('Eb4'));
    expect(names(minor)).toEqual(['C4', 'Eb4', 'G4']);
    const without = removeNote(minor);
    expect(names(without)).toEqual(['C4', 'G4']);
    expect(without.at).toBe(1);
    expect(removeNote(removeNote(without))).toEqual(EMPTY_LINE);
  });

  it('verschiebt auf Stammtöne und bleibt in den zwei Oktaven des Schlüssels', () => {
    expect(formatPitch(moveNote(parsePitch('F#4'), 1, 'treble'))).toBe('G4');
    expect(formatPitch(moveNote(parsePitch('C4'), -1, 'treble'))).toBe('C4');
    expect(formatPitch(moveNote(parsePitch('B5'), 5, 'treble'))).toBe('C6');
    expect(formatPitch(moveNote(parsePitch('C2'), -3, 'bass'))).toBe('C2');
    expect(formatPitch(moveNote(parsePitch('B3'), 9, 'bass'))).toBe('C4');
  });

  it.each(['treble', 'bass'] as const)('Tasten und Notenstellen passen zusammen: %s', (clef) => {
    const { keys, steps } = FREE_LINE_RANGES[clef];
    const at = (step: number) => midi({ ...naturalAtStep(step, clef), alter: 0 });
    expect([at(steps.lowest), at(steps.highest)]).toEqual([keys.first, keys.last]);
  });

  it('klingt lückenlos: ein Viertel nach dem anderen, danach der leere Platz', () => {
    const score = freeLineScore(line('C4', 'E4', 'G4').notes, 'treble');
    expect(validateScore(score)).toEqual([]);
    const { tones, durationSeconds } = scoreTimeline(score, { bpm: 60 });
    expect(tones.map((tone) => tone.onsetSeconds)).toEqual([0, 1, 2]);
    expect(durationSeconds).toBe(4);
  });
});

describe('Spalten der freien Tonfolge', () => {
  it('stehen fest: Ein weiterer Ton oder ein Vorzeichen verschiebt die anderen nicht', () => {
    const heads = (value: FreeLine) =>
      layoutOf(value).items.flatMap((item) =>
        item.kind === 'glyph' && item.role === 'notehead' ? [item.x] : [],
      );
    const three = heads(line('C4', 'E4', 'G4'));
    expect(heads(line('C4', 'Eb4', 'G4', 'B4')).slice(0, 3)).toEqual(three);
    expect((three[1] ?? 0) - (three[0] ?? 0)).toBeCloseTo((three[2] ?? 0) - (three[1] ?? 0), 2);
  });

  it('füllen die Breite ohne Taktstriche und lassen den freien Platz leer', () => {
    const layout = layoutOf(line('C4', 'F#4', 'F#4'));
    expect(layout.width).toBe(columns.width);
    expect(layout.items.some((item) => item.kind === 'line' && item.role === 'barline')).toBe(
      false,
    );
    expect(layout.items.some((item) => item.kind === 'glyph' && item.role === 'rest')).toBe(false);
    // Ohne Taktstriche gilt ein Vorzeichen nur für seine Note, es steht deshalb jedes Mal da.
    expect(
      layout.items.filter((item) => item.kind === 'glyph' && item.role === 'accidental'),
    ).toHaveLength(2);
    expect(eventBounds(layout)).toHaveLength(4);
  });

  it('setzt auf Wunsch Taktstriche an die Spaltengrenzen, ohne die Noten zu verschieben', () => {
    const { notes } = line('C4', 'E4', 'G4');
    const plain = layoutOf(line('C4', 'E4', 'G4'));
    const barred = layoutScore(freeLineScore(notes, 'treble'), {
      columns: { ...columns, barlines: true },
    });
    expect(eventBounds(barred)).toEqual(eventBounds(plain));
    const bars = barred.items.flatMap((item) =>
      item.kind === 'line' && item.role === 'barline' ? [item.x1] : [],
    );
    expect(bars).toHaveLength(columns.count);
    for (const [index, slot] of eventBounds(plain).slice(1).entries())
      expect(Math.abs((bars[index] ?? 0) - slot.x1)).toBeLessThan(0.2);
  });

  it('ein Antippen trifft genau die Spalte unter dem Finger, auch auf dem freien Platz', () => {
    const value = line('C4', 'E4', 'G4');
    const score = freeLineScore(value.notes, 'treble');
    const layout = layoutOf(value);
    const slots = eventBounds(layout);
    for (const slot of slots) {
      for (const x of [slot.x1 + 0.01, (slot.x1 + slot.x2) / 2, slot.x2 - 0.01]) {
        const hit = hitTest(layout, score, x, staffY(parsePitch('A4'), 'treble'));
        expect(hit.event).toEqual({ measure: slot.measure, event: 0 });
        expect(formatPitch(hit.pitch)).toBe('A4');
      }
    }
    // Rechts vom freien Platz ist weiter der freie Platz gemeint.
    expect(measureAt(layout, columns.width)).toBe(3);
    expect(stepOf(parsePitch('A4'), 'treble')).toBe(5);
  });

  it('zeichnet jede Note auf ihre Linie', () => {
    const layout = layoutOf(line('C2', 'G2', 'C4'), 'bass');
    const scene = svgScene(layout, { scale: 10 });
    expect(scene.width).toBe((columns.width + 2) * 10);
    expect(
      layout.items.flatMap((item) =>
        item.kind === 'glyph' && item.role === 'notehead' ? [item.y] : [],
      ),
    ).toEqual([6, 4, -1]);
  });

  it('lehnt mehrere Ereignisse je Takt und zu viele Töne ab', () => {
    expect(() =>
      layoutScore(freeLineScore(line('C4', 'D4', 'E4').notes, 'treble'), {
        columns: { count: 3, width: 40 },
      }),
    ).toThrow(RangeError);
  });
});
