import { describe, expect, it } from 'vitest';
import { parseScore } from '@harmonia/notation';
import { createRng, parsePitch } from '@harmonia/theory';
import {
  choiceLabel,
  evaluateExercise,
  exerciseFeedback,
  exerciseHints,
  exercisePrompt,
  expectedAnswer,
  generateExercise,
  hintText,
  type ExerciseItem,
  type OrderTopic,
} from './index.ts';

const locales = ['de', 'en-US', 'en-GB'] as const;
const english = ['en-US', 'en-GB'] as const;

describe('M5-K1: aufgelöste Aufgaben- und Feedbacktexte', () => {
  it.each([
    ['C4', 'E4', 'a major third'],
    ['C4', 'E♭4', 'a minor third'],
    ['C4', 'F4', 'a perfect fourth'],
    ['C4', 'F♯4', 'an augmented fourth'],
    ['C4', 'F♯♯4', 'a doubly augmented fourth'],
    ['C4', 'G♭4', 'a diminished fifth'],
    ['C4', 'G♭♭4', 'a doubly diminished fifth'],
    ['C4', 'C4', 'a perfect unison'],
    ['C4', 'C5', 'an octave'],
  ])('verwendet für %s–%s den Artikel in „%s“', (from, to, label) => {
    const source = generateExercise(
      { type: 'INTERVAL_IDENTIFY_VISUAL', params: { intervals: ['M3'] } },
      createRng(1),
    );
    const item = { ...source, from: parsePitch(from), to: parsePitch(to) };
    for (const locale of english)
      expect(hintText(item, exerciseHints(item, 3), locale)).toContain(`The interval is ${label}.`);
  });

  it.each([
    ['1/4 | C4/4', '1 Notenanfang', '1 gleichmäßigen Grundschlag', '1 note onset', '1 steady beat'],
    [
      '1/4 | C4/8 C4/8',
      '2 Notenanfänge',
      '1 gleichmäßigen Grundschlag',
      '2 note onsets',
      '1 steady beat',
    ],
    [
      '3/4 | C4/2.',
      '1 Notenanfang',
      '3 gleichmäßige Grundschläge',
      '1 note onset',
      '3 steady beats',
    ],
    [
      '3/4 | C4/4 C4/4 C4/4',
      '3 Notenanfänge',
      '3 gleichmäßige Grundschläge',
      '3 note onsets',
      '3 steady beats',
    ],
  ])(
    'beugt Notenanfänge und Grundschläge unabhängig in %s',
    (music, deOnsets, deBeats, enOnsets, enBeats) => {
      const source = generateExercise(
        { type: 'RHYTHM_TAP', params: { meters: ['3/4'] } },
        createRng(1),
      );
      const item = { ...source, score: parseScore(`treble | ${music}`) };
      for (const locale of locales) {
        const hint = hintText(item, exerciseHints(item, 2), locale);
        expect(hint).toContain(`${locale === 'de' ? deOnsets : enOnsets}.`);
        expect(hint).toContain(
          `${locale === 'de' ? deBeats : enBeats} ${locale === 'de' ? 'im Wert' : 'with the value'}`,
        );
      }
    },
  );

  it.each(['noteValues', 'pitches', 'periods'] as const)(
    'setzt die Sortierrichtung für %s als Wendung ein',
    (topic: OrderTopic) => {
      for (const direction of ['ascending', 'descending'] as const) {
        const item = generateExercise(
          { type: 'ORDER', params: { topics: [topic], direction } },
          createRng(1),
        );
        for (const locale of locales) {
          const question = exercisePrompt(item, locale);
          const explanation = exerciseFeedback(
            item,
            evaluateExercise(item, expectedAnswer(item)),
            locale,
          ).message;
          const hint3 = hintText(item, exerciseHints(item, 3), locale);
          const lead =
            locale === 'de'
              ? 'Bringe alle Angaben in die Reihenfolge'
              : 'Put all the items in order';
          const explanationLead =
            locale === 'de' ? 'Die richtige Reihenfolge' : 'The correct order';
          expect(question).toMatch(new RegExp(`^${lead} (?:von|from) [^.]+\\. \\p{Lu}`, 'u'));
          expect(explanation).toMatch(new RegExp(`^${explanationLead} (?:von|from) [^.:]+: `, 'u'));
          expect(hint3).toBe(explanation);
          expect(question + hint3).not.toMatch(/[.!?]{2}/u);
        }
      }
    },
  );

  it('zitiert die beiden hörbaren Aussagen in beiden Quellenvarianten sprachgerecht', () => {
    const spec = { type: 'LISTENING_CHOICE', params: { question: 'observation' } } as const;
    const sampledAnswers = new Set<string>();
    for (let seed = 0; seed < 32; seed++) {
      const item = generateExercise(spec, createRng(seed));
      const answer = expectedAnswer(item);
      sampledAnswers.add(answer);
      for (const locale of locales) {
        const quotes = { de: ['„', '“'], 'en-US': ['“', '”'], 'en-GB': ['‘', '’'] } as const;
        const [open, close] = quotes[locale];
        const question = exercisePrompt(item, locale);
        const quote = `${open}${choiceLabel(item, answer, locale)}${close}`;
        const hint3 = hintText(item, exerciseHints(item, 3), locale);
        expect(question).toMatch(/^\p{Lu}[^?]+\?/u);
        expect(question + hint3).not.toMatch(/[.!?]{2}/u);
        expect(hint3).toContain(`${locale === 'de' ? 'Die Aussage' : 'The statement'} ${quote} `);
        expect(new Set(item.choices.map((choice) => choiceLabel(item, choice, locale))).size).toBe(
          4,
        );
        for (const choice of item.choices)
          expect(exerciseFeedback(item, evaluateExercise(item, choice), locale).message).toBe(
            hint3,
          );
      }
    }
    expect(sampledAnswers).toEqual(new Set(['listening:one-at-a-time', 'listening:together']));
  });

  it('schreibt englische Bewegungsoptionen wie Richtungsoptionen groß', () => {
    const item: ExerciseItem = generateExercise(
      {
        type: 'INTERVAL_IDENTIFY_VISUAL',
        params: { question: 'motion', intervals: ['P1', 'M2', 'M3'] },
      },
      createRng(1),
    );
    for (const locale of english)
      expect(item.choices.map((choice) => choiceLabel(item, choice, locale)).sort()).toEqual([
        'Leap',
        'Repeated note',
        'Step',
      ]);
  });
});
