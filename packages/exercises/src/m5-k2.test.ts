import { describe, expect, it } from 'vitest';
import { midi } from '@harmonia/theory';

import {
  answerLabel,
  createRng,
  exerciseDescription,
  exercisePrompt,
  evaluateExercise,
  exerciseFeedback,
  exerciseHints,
  expectedAnswer,
  feedbackMedia,
  generateExercise,
  hintText,
  ratingBucket,
} from './index.ts';
import type { ExerciseSpec } from './index.ts';

const locales = ['de', 'en-US', 'en-GB'] as const;
const seeds = Array.from({ length: 64 }, (_, i) => i + 1);
const ticks = { whole: 16, half: 8, quarter: 4, eighth: 2, sixteenth: 1 };

describe('K2, geänderte Übungsvorlagen', () => {
  it('N5: verwendet stave, whole-bar rest und britische NOTE_PLACE-Fragen', () => {
    const place = generateExercise({ type: 'NOTE_PLACE', params: {} }, createRng(7));
    const grand = generateExercise(
      { type: 'KEY_FIND', params: { presentation: 'grand-staff' } },
      createRng(8),
    );
    expect(hintText(grand, exerciseHints(grand, 1), 'en-GB')).toContain('stave');
    expect(hintText(grand, exerciseHints(grand, 2), 'en-GB')).toContain('stave');
    expect(exerciseDescription(grand, 'en-GB')).toContain('whole-bar rest');
    expect(exercisePrompt(place, 'en-GB')).toContain('empty stave');
  });

  it('N6: verschiebt nur den Lösungsschlüssel, bei identischen Tönen und Antwort-IDs', () => {
    const clefs = new Set<string>();
    const params = {
      clefs: ['treble'],
      range: { minMidi: 48, maxMidi: 77 },
      presentation: 'octave-name',
      sourceSystem: 'scientific',
    } as const;
    for (const seed of seeds) {
      const old = generateExercise({ type: 'NOTE_NAME', params }, createRng(seed));
      const item = generateExercise(
        { type: 'NOTE_NAME', params: { ...params, feedbackClef: 'register' } },
        createRng(seed),
      );
      if (item.type !== 'NOTE_NAME') throw new Error('Oktavname erwartet');
      expect(expectedAnswer(item)).toBe(expectedAnswer(old));
      expect(item.choices).toEqual(old.choices);
      expect(feedbackMedia(item).audio).toEqual(feedbackMedia(old).audio);
      const staff = feedbackMedia(item).score?.staves[0];
      const clef = midi(item.pitch) < 60 ? 'bass' : 'treble';
      expect(staff?.clef).toBe(clef);
      expect(staff?.measures[0]?.voices[0]?.events[0]).toMatchObject({ pitch: item.pitch });
      clefs.add(clef);
    }
    expect(clefs.size).toBe(2);
  });

  for (const topic of [
    'dotted-duration',
    'tied-duration',
    'crossbar-duration',
    'syncopation',
  ] as const) {
    it(`R3/R5: ${topic} lässt im 4/4-Takt die Mitte anhand exakter Sechzehntel erkennen`, () => {
      const patterns = new Set<string>();
      const pitches = new Set<number>();
      const explanations = new Set<string>();
      for (const seed of seeds) {
        const item = generateExercise(
          {
            type: 'CONTEXT_CHOICE',
            params: { topics: [topic], rhythmNotation: 'visible-beats' },
          },
          createRng(seed),
        );
        if (item.type !== 'CONTEXT_CHOICE' || item.source.kind !== 'score')
          throw new Error('Notenquelle erwartet');
        let syncopated = false;
        for (const staff of item.source.score.staves) {
          expect(staff.timeSignature.numerator).toBe(4);
          expect(staff.timeSignature.denominator).toBe(4);
          for (const measure of staff.measures) {
            let time = 0;
            let tiedFrom: number | undefined;
            const pattern = [];
            for (const event of measure.voices[0]?.events ?? []) {
              const base = ticks[event.duration.value as keyof typeof ticks];
              if (!base || event.duration.dots > 1 || event.duration.tuplet)
                throw new Error('Einfache Sechzehntelteilung erwartet');
              const size = base * (event.duration.dots ? 1.5 : 1);
              const end = time + size;
              const tie = event.kind === 'note' && event.tie;
              pattern.push(`${event.kind}:${String(size)}:${String(tie)}`);
              if (time < 8 && end > 8) {
                if (event.kind === 'rest') expect(size).toBe(16);
                else if (!tie && tiedFrom === undefined) expect(time).toBe(0);
              }
              if (event.kind === 'note') {
                pitches.add(midi(event.pitch));
                const start = tiedFrom ?? time;
                if (start % 4 !== 0 && end > (Math.floor(start / 4) + 1) * 4) syncopated = true;
                tiedFrom = tie ? start : undefined;
              }
              time = end;
            }
            expect(time).toBe(16);
            patterns.add(pattern.join(' '));
          }
        }
        if (topic === 'syncopation') {
          const answer = expectedAnswer(item);
          expect(answer).toBe(syncopated ? 'boolean:yes' : 'boolean:no');
          for (const locale of locales) {
            const explanation = exerciseFeedback(
              item,
              evaluateExercise(item, answer),
              locale,
            ).message;
            expect(explanation).not.toContain('{{');
            expect(explanation).toMatch(
              syncopated ? /[1-4]\+/u : /nicht|Grundschlag|does not|on a beat/u,
            );
            explanations.add(explanation);
          }
        }
      }
      if (topic === 'syncopation') {
        expect(patterns.size).toBe(9);
        expect(pitches.size).toBe(6);
        expect(explanations.size).toBeGreaterThan(6);
      }
    });
  }

  it('R4: ganzzahlige Viertelwerte behalten die ID und werden ohne /1 beschriftet', () => {
    const item = generateExercise(
      {
        type: 'CONTEXT_CHOICE',
        params: { topics: ['triplet-duration'] },
      },
      createRng(3),
    );
    expect(expectedAnswer(item)).toBe('quarters:1/1');
    for (const locale of locales) {
      expect(answerLabel(item, 'quarters:1/1', locale)).toMatch(/^1 ×/u);
      expect(
        exerciseFeedback(item, evaluateExercise(item, 'quarters:1/1'), locale).message,
      ).not.toContain('1/1');
    }
    expect(evaluateExercise(item, 'quarters:1/1').correct).toBe(true);
  });

  it('R7: zwei neue Ablenker, zwei Hinweisoptionen und eigenes Ratingprofil', () => {
    const legacy = { type: 'METER_IDENTIFY', params: { meters: ['3/4', '6/8'] } } as const;
    const revised = {
      ...legacy,
      params: { ...legacy.params, beatDistractors: 'simple-compound' },
    } as const satisfies ExerciseSpec;
    expect(ratingBucket(revised, 35)).not.toBe(ratingBucket(legacy, 35));
    for (const seed of seeds) {
      const before = generateExercise(legacy, createRng(seed));
      const item = generateExercise(revised, createRng(seed));
      expect(before.choices).toHaveLength(2);
      expect(new Set(item.choices)).toEqual(
        new Set([...before.choices, 'beat:6:eighth', 'beat:3:eighth']),
      );
      const answer = expectedAnswer(item);
      expect(answer).toBe(expectedAnswer(before));
      expect(evaluateExercise(item, 'beat:6:eighth')).toMatchObject({
        validAnswer: true,
        correct: false,
      });
      for (const [locale, duration] of [
        ['de', 'Achtel'],
        ['en-US', 'eighth note'],
        ['en-GB', 'quaver'],
      ] as const) {
        const options = item.choices.map((choice) => answerLabel(item, choice, locale));
        expect(new Set(options).size).toBe(4);
        expect(answerLabel(item, 'beat:3:eighth', locale)).toContain(duration);
        const hint = hintText(item, exerciseHints(item, 2), locale);
        expect(hint).toContain(answerLabel(item, answer, locale));
        expect(options.filter((option) => hint.includes(option))).toHaveLength(2);
      }
    }
  });
});
