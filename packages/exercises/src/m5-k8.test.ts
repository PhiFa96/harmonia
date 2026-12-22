import { scoreTimeline, validateScore } from '@harmonia/notation';
import { chord, chordPitches, createRng, midi } from '@harmonia/theory';
import type { SeventhType, TriadType } from '@harmonia/theory';
import { describe, expect, it } from 'vitest';

import {
  asksAuralInversion,
  chordReferencePitch,
  evaluateExercise,
  exerciseFeedback,
  expectedAnswer,
  feedbackMedia,
  generateChord,
} from './index.ts';
import type { ChordIdentifyParams, ChordItem } from './index.ts';

const triads: ChordIdentifyParams = {
  types: ['major', 'minor'],
  inversions: [0, 1, 2],
  presentation: 'aural',
  clefs: ['treble'],
  range: { minMidi: 60, maxMidi: 84 },
  maxAccidentals: 1,
};
const items = (params: ChordIdentifyParams, count = 400) =>
  Array.from({ length: count }, (_, i) =>
    generateChord(params, createRng(`k8-${String(i)}`), 'CHORD_IDENTIFY'),
  );
const parts = (id: string) => {
  const [, , quality = '', inversion = ''] = id.split(':');
  return { quality, inversion: Number(inversion) };
};
const unique = <T>(values: readonly T[]) => [...new Set(values)];

/** Phillips Aufgabe vom 22.12.2026: f¹ · b¹ · d² mit dem Grundton b¹ davor. */
function reported(): ChordItem {
  const found = items({ ...triads, roots: ['Bb'] }, 200).find(
    (item) => item.pitches.map(midi).join(' ') === '65 70 74',
  );
  if (!found) throw new Error('Gemeldete Aufgabe wird nicht erzeugt');
  return found;
}

describe('M5-K8: Umkehrungen beim Hören', () => {
  it('bietet zur gemeldeten Aufgabe auch B-Dur in Grundstellung an', () => {
    const item = reported();
    expect(item.choices).toEqual([
      'chord:Bb:major:0',
      'chord:Bb:minor:0',
      'chord:Bb:major:1',
      'chord:Bb:minor:1',
      'chord:Bb:major:2',
      'chord:Bb:minor:2',
    ]);
    expect(expectedAnswer(item)).toBe('chord:Bb:major:2');
    expect(evaluateExercise(item, 'chord:Bb:major:0').correct).toBe(false);
    expect(midi(chordReferencePitch(item))).toBe(70);
  });

  it.each<[string, readonly (TriadType | SeventhType)[], number]>([
    ['zwei Dreiklangarten', ['major', 'minor'], 3],
    ['vier Dreiklangarten', ['major', 'minor', 'diminished', 'augmented'], 3],
    ['Septakkorde', ['major7', 'dominant7', 'minor7', 'halfDiminished7'], 4],
  ])(
    'zeigt bei %s die gehörte und eine zweite Art in jeder Umkehrung',
    (_, types, inversionCount) => {
      const roots = ['C', 'D', 'G', 'A'];
      const inversions = ([0, 1, 2, 3] as const).slice(0, inversionCount);
      const partners = new Map<string, Set<string>>();
      for (const item of items({
        types: [...types],
        roots,
        inversions,
        presentation: 'aural',
        clefs: ['treble'],
      })) {
        const heard = item.chord.type;
        const choices = item.choices.map(parts);
        const qualities = unique(choices.map((choice) => choice.quality));
        expect(qualities).toHaveLength(2);
        expect(qualities).toContain(heard);
        expect(unique(item.choices)).toHaveLength(2 * inversionCount);
        for (const quality of qualities)
          expect(
            choices
              .filter((choice) => choice.quality === quality)
              .map((choice) => choice.inversion),
          ).toEqual(inversions);
        // Die Reihenfolge folgt den Parametern und verrät nicht, welche Art erklingt.
        expect(qualities).toEqual(types.filter((quality) => qualities.includes(quality)));
        expect(item.choices.filter((choice) => evaluateExercise(item, choice).correct)).toEqual([
          expectedAnswer(item),
        ]);
        const set = partners.get(heard) ?? new Set<string>();
        qualities.filter((quality) => quality !== heard).forEach((quality) => set.add(quality));
        partners.set(heard, set);
      }
      for (const type of types)
        expect([...(partners.get(type) ?? [])].sort()).toEqual(
          types.filter((other) => other !== type).sort(),
        );
    },
  );

  it('spielt nach der Wertung Grundton, Akkord, Basston allein und noch einmal den Akkord', () => {
    for (const item of items(triads, 120)) {
      const { replay, audio, score } = feedbackMedia(item);
      if (!replay) throw new Error('Klang nach der Wertung fehlt');
      expect(audio).toBeUndefined();
      expect(score).toBeUndefined();
      expect(validateScore(replay)).toEqual([]);
      const groups = new Map<number, number[]>();
      for (const tone of scoreTimeline(replay, { bpm: 90 }).tones)
        groups.set(tone.onsetSeconds, [...(groups.get(tone.onsetSeconds) ?? []), midi(tone.pitch)]);
      const heard = [...groups.entries()]
        .sort(([a], [b]) => a - b)
        .map(([, tones]) => tones.sort((a, b) => a - b));
      // Unabhängig vom Aufgabenbild aus der Akkord-ID gerechnet.
      const { quality, inversion } = parts(expectedAnswer(item));
      const expected = chordPitches(chord(item.chord.root, quality as TriadType, inversion), {
        octave: item.bass.octave,
      }).map(midi);
      expect(heard).toEqual([
        [midi(chordReferencePitch(item))],
        expected,
        [Math.min(...expected)],
        expected,
      ]);
    }
  });

  it('kündigt den einzelnen Basston nur dort an, wo er zu hören ist', () => {
    const item = reported();
    const text = (value: ChordItem, locale: 'de' | 'en-US' | 'en-GB') =>
      exerciseFeedback(value, evaluateExercise(value, expectedAnswer(value)), locale).message;
    expect(text(item, 'de')).toMatch(/Akkord sein Basston allein, dann noch einmal der Akkord\.$/u);
    expect(text(item, 'en-US')).toMatch(/its bass note alone, then by the chord once more\.$/u);
    expect(text(item, 'en-GB')).toMatch(/its bass note alone, then by the chord once more\.$/u);
    const [rootOnly] = items({ ...triads, inversions: [0] }, 1);
    const [visual] = items({ ...triads, presentation: 'visual' }, 1);
    for (const other of [rootOnly, visual]) {
      if (!other) throw new Error('Vergleichsaufgabe fehlt');
      expect(asksAuralInversion(other)).toBe(false);
      expect(feedbackMedia(other).replay).toBeUndefined();
      expect(text(other, 'de')).not.toContain('noch einmal der Akkord');
      expect(other.choices.length).toBeLessThanOrEqual(4);
    }
  });
});
