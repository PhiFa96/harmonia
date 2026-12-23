import { describe, expect, it } from 'vitest';
import { formatNoteName, midi } from '@harmonia/theory';
import { eventPitches, scoreTimeline } from '@harmonia/notation';
import type { Score } from '@harmonia/notation';
import { createRng } from '@harmonia/theory';
import {
  contextNotationDescription,
  evaluateExercise,
  exerciseHints,
  expectedAnswer,
  generateContext,
  generateExercise,
  generateKeyFind,
  generateListening,
  hintText,
  listeningTimeline,
  visibleTaskKey,
} from './index.ts';
import type { ExerciseItem, ExerciseSpec, ListeningItem } from './index.ts';
import { exerciseFeedback, exercisePrompt } from './feedback.ts';
import { PERIOD_DOSSIERS } from './context.ts';
import { generateRhythm } from './rhythm.ts';

// ADR 0092: größerer Aufgabenvorrat für Lektionen, die sich im Durchgang wiederholten.
const SEEDS = Array.from({ length: 200 }, (_, seed) => seed);
const LOCALES = ['de', 'en-US', 'en-GB'] as const;
function required<T>(value: T | undefined): T {
  if (value === undefined) throw new Error('Testdaten fehlen');
  return value;
}
const events = (score: Score) =>
  required(score.staves[0]).measures.flatMap((measure) => required(measure.voices[0]).events);
const onsets = (score: Score) =>
  scoreTimeline(score, { bpm: 60 }).tones.map((tone) =>
    [tone.onsetSeconds, tone.durationSeconds].join('+'),
  );
const listening = (question: ListeningItem['question']) =>
  SEEDS.map((seed) => generateListening({ question, variety: 'extended' }, createRng(seed)));
function expectTexts(item: ExerciseItem) {
  for (const locale of LOCALES) {
    const answer = expectedAnswer(item);
    const texts = [
      exercisePrompt(item, locale),
      exerciseFeedback(item, evaluateExercise(item, answer), locale).message,
      ...([1, 2, 3] as const).map((level) => hintText(item, exerciseHints(item, level), locale)),
    ];
    for (const text of texts) expect(text).not.toMatch(/exercise\.|glossary:|\{\{|undefined/u);
  }
}

describe('größerer Aufgabenvorrat', () => {
  it.each([
    ['pulse', 9],
    ['pulse-subdivision', 18],
    ['rhythm-completion', 16],
    ['rhythm-choice', 14],
  ] as const)('%s bietet %i verschiedene Klangquellen', (question, count) => {
    const items = listening(question);
    expect(new Set(items.map(visibleTaskKey)).size).toBe(count);
    items.slice(0, 40).forEach(expectTexts);
    expect(() =>
      generateListening({ question: 'scale-mode', variety: 'extended' }, createRng(1)),
    ).toThrow(RangeError);
  });
  it('zählt Pulsgruppen und Unterteilungen bis zum nächsten höheren Ton', () => {
    for (const question of ['pulse', 'pulse-subdivision'] as const)
      for (const item of listening(question)) {
        const { tones } = listeningTimeline(item);
        const heights = tones.map((tone) => midi(tone.pitch));
        const top = Math.max(...heights);
        const size = heights.indexOf(top, 1);
        expect(expectedAnswer(item)).toBe(
          `listening:${question === 'pulse' ? 'pulse' : 'subdivision'}:${String(size)}`,
        );
        expect(heights.every((height, i) => (height === top) === (i % size === 0))).toBe(true);
        // Gleiche Abstände; bei Unterteilungen bleibt der Grundschlag das Tempomaß.
        const step = 60 / item.bpm / (question === 'pulse' ? 1 : size);
        tones.forEach((tone, i) => {
          expect(tone.onsetSeconds).toBeCloseTo(i * step, 9);
        });
      }
  });
  it('hat bei Rhythmusauswahl und Ergänzung genau eine passende Antwort in einem vollen Takt', () => {
    for (const item of listening('rhythm-choice')) {
      const clip = onsets(required(item.clips[0]));
      const matches = required(item.candidates).flatMap((candidate, i) =>
        onsets(candidate).join() === clip.join() ? [`listening:option:${String(i + 1)}`] : [],
      );
      expect(matches).toEqual([expectedAnswer(item)]);
      for (const candidate of required(item.candidates)) {
        expect(scoreTimeline(candidate, { bpm: 60 }).durationSeconds).toBe(4);
        expect(events(candidate).length).toBeLessThanOrEqual(6);
        expect(required(events(candidate)[0]).kind).toBe('note');
      }
    }
    for (const item of listening('rhythm-completion')) {
      const matches = required(item.candidates).flatMap((candidate, i) => {
        const joined = [
          ...onsets(required(item.promptScore)),
          ...scoreTimeline(candidate, { bpm: 60 }).tones.map((tone) =>
            [tone.onsetSeconds + 3, tone.durationSeconds].join('+'),
          ),
        ];
        return joined.join() === onsets(required(item.clips[0])).join()
          ? [`listening:option:${String(i + 1)}`]
          : [];
      });
      expect(matches).toEqual([expectedAnswer(item)]);
    }
  });
  it('ordnet Lehrdossiers nur nach Jahren fern der Grenzen und mit Merkmalen ihrer Epoche', () => {
    const limits = [500, 1400, 1600, 1750, 1820, 1900, 2026];
    const names = ['medieval', 'renaissance', 'baroque', 'classical', 'romantic', 'since1900'];
    const seen = new Set<string>();
    for (const seed of Array.from({ length: 600 }, (_, i) => i)) {
      const item = generateContext(
        { topics: ['period-context'], features: 'varied' },
        createRng(seed),
      );
      const { source } = item;
      if (source.kind !== 'document') throw new Error('Lehrdossier erwartet');
      const period = limits.findLastIndex((limit) => limit <= source.year);
      expect(expectedAnswer(item)).toBe(`period:${required(names[period])}`);
      expect(source.year - required(limits[period])).toBeGreaterThanOrEqual(25);
      expect(required(limits[period + 1]) - source.year).toBeGreaterThanOrEqual(25);
      expect(required(PERIOD_DOSSIERS[period]).features).toContain(source.feature);
      if (!seen.has(visibleTaskKey(item))) expectTexts(item);
      seen.add(visibleTaskKey(item));
    }
    expect(seen.size).toBe(54);
    for (const params of [
      { topics: ['period-context'], years: [1150, 1250] },
      { topics: ['jazz-source'], features: 'varied' },
    ] as const)
      expect(() => generateContext(params, createRng(1))).toThrow(RangeError);
  });
  it('liest den gemeinten Ton aus der Vorzeichnung, ohne ihn in der Beschreibung zu nennen', () => {
    const signs: Record<string, readonly string[]> = {
      '-2': ['Bb', 'Eb'],
      '-1': ['Bb'],
      '0': [],
      '1': ['F#'],
      '2': ['F#', 'C#'],
    };
    const seen = new Set<string>();
    let affected = 0;
    for (const seed of SEEDS) {
      const item = generateContext({ topics: ['signature-note'] }, createRng(seed));
      if (item.source.kind !== 'score') throw new Error('Notenquelle erwartet');
      const staff = required(item.source.score.staves[0]);
      const pitch = required(eventPitches(required(events(item.source.score)[0]))[0]);
      const altered = required(signs[String(staff.keySignature.fifths)]);
      const name = altered.find((sign) => sign.startsWith(pitch.letter)) ?? pitch.letter;
      if (name !== pitch.letter) affected++;
      expect(formatNoteName(pitch)).toBe(name);
      expect(expectedAnswer(item)).toBe(`pitch:${name}${String(pitch.octave)}`);
      expect(item.choices).toHaveLength(3);
      expect(midi({ ...pitch, alter: 0 })).toBeGreaterThanOrEqual(64);
      const description = contextNotationDescription(item, 'en-US');
      expect(description).toMatch(/key signature/iu);
      expect(description).toContain('visible accidental: none');
      if (!seen.has(visibleTaskKey(item))) expectTexts(item);
      seen.add(visibleTaskKey(item));
    }
    expect(seen.size).toBeGreaterThan(30);
    // Wer die Vorzeichnung übersieht, soll nicht meist richtig liegen.
    expect(affected / SEEDS.length).toBeGreaterThan(0.5);
    expect(affected / SEEDS.length).toBeLessThan(0.7);
  });
  it('bleibt im großen System je Schlüssel bei höchstens zwei Hilfslinien', () => {
    const range = { minMidi: 52, maxMidi: 69 };
    const items = SEEDS.map((seed) =>
      generateKeyFind(
        { presentation: 'grand-staff', clefs: ['treble', 'bass'], range },
        createRng(seed),
      ),
    );
    expect(new Set(items.map((item) => midi(item.pitch))).size).toBe(11);
    for (const item of items) {
      const height = midi(item.pitch);
      expect(item.clef === 'treble' ? height >= 57 : height <= 64).toBe(true);
      expect(expectedAnswer(item)).toBe(`key:${String(height)}`);
      expect(item.keyboardRange).toEqual({ first: 52, last: 69 });
    }
  });
  it('lässt Aufgaben ohne die neuen Angaben unverändert', () => {
    const specs: ExerciseSpec[] = [
      { type: 'LISTENING_CHOICE', params: { question: 'pulse' } },
      { type: 'LISTENING_CHOICE', params: { question: 'rhythm-choice' } },
      { type: 'CONTEXT_CHOICE', params: { topics: ['period-context'] } },
    ];
    expect(
      specs.map(
        (spec) =>
          new Set(SEEDS.map((seed) => visibleTaskKey(generateExercise(spec, createRng(seed)))))
            .size,
      ),
    ).toEqual([3, 6, 6]);
    expect(
      generateRhythm({ meters: ['3/4'], level: 'pulse' }, createRng(1), 'RHYTHM_TAP').presentation,
    ).toBe('pulse');
  });
});
