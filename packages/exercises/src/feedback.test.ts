import { note, singleStaffScore } from '@harmonia/notation';
import { duration, parsePitch } from '@harmonia/theory';
import { describe, expect, it } from 'vitest';
import {
  choiceLabel,
  evaluateExercise,
  exerciseDescription,
  exerciseFeedback,
  exerciseHints,
  exercisePrompt,
  createRng,
  generateExercise,
  generateListening,
  hintText,
  LISTENING_QUESTIONS,
} from './index.ts';
import type { ExerciseClef, IntervalItem, NoteItem } from './types.ts';

function named(pitch: string, clef: ExerciseClef = 'treble'): NoteItem {
  const p = parsePitch(pitch);
  return {
    type: 'NOTE_NAME',
    clef,
    pitch: p,
    choices: ['B:0', 'B:-1', 'C:1', 'D:-1', 'F:-1', 'B:-2', 'C:0'],
    score: singleStaffScore([[note(p, duration('whole'))]], { clef }),
  };
}
function interval(to: string): IntervalItem {
  const from = parsePitch('C4');
  const target = parsePitch(to);
  return {
    type: 'INTERVAL_IDENTIFY_VISUAL',
    from,
    to: target,
    clef: 'treble',
    playback: 'melodic-up',
    choices: ['M3', 'd4', 'P1', 'm2'],
    score: singleStaffScore([[note(from, duration('half')), note(target, duration('half'))]]),
  };
}

describe('Engine-Bewertung und Erklärungen', () => {
  it.each([
    ['B4', 'B:0', 'H', 'B'],
    ['Bb3', 'B:-1', 'B', 'B♭'],
    ['Bbb3', 'B:-2', 'Heses', 'B𝄫'],
    ['C#4', 'C:1', 'Cis', 'C♯'],
  ])('%s behält Schreibweise und deutsche H/B-Konvention', (pitch, answer, de, en) => {
    const item = named(pitch);
    expect(choiceLabel(item, answer, 'de')).toBe(de);
    expect(choiceLabel(item, answer, 'en-US')).toBe(en);
    expect(evaluateExercise(item, answer).correct).toBe(true);
    expect(exerciseFeedback(item, evaluateExercise(item, answer), 'de').message).toContain(
      `Die Note heißt ${de}.`,
    );
  });
  it('Cis und Des sind trotz gleichen Klangs verschiedene Notennamen', () => {
    expect(evaluateExercise(named('C#4'), 'D:-1').correct).toBe(false);
  });
  it('C–Fes wird als verminderte Quarte bewertet, nicht als große Terz', () => {
    const item = interval('Fb4');
    expect(evaluateExercise(item, 'd4').correct).toBe(true);
    expect(evaluateExercise(item, 'M3').correct).toBe(false);
    expect(exerciseFeedback(item, evaluateExercise(item, 'M3'), 'de').message).toContain(
      '4 Stammtöne',
    );
    expect(exerciseFeedback(item, evaluateExercise(item, 'M3'), 'de').message).toContain(
      '4 Halbtöne',
    );
    expect(exerciseFeedback(item, evaluateExercise(item, 'M3'), 'de').message).toContain(
      'verminderte Quarte',
    );
  });
  it('US/UK-Fachbegriffe und Singular kommen aus dem Glossar', () => {
    const item = interval('Db4');
    expect(exerciseFeedback(item, evaluateExercise(item, 'm2'), 'en-US').message).toContain(
      '1 half step',
    );
    expect(exerciseFeedback(item, evaluateExercise(item, 'm2'), 'en-GB').message).toContain(
      '1 semitone',
    );
    const unison = interval('C4');
    expect(exerciseFeedback(unison, evaluateExercise(unison, 'P1'), 'de').message).toContain(
      '1 Stammton',
    );
  });
  it('Referenzlinien für Violin- und Bassschlüssel, auch bei der Referenznote', () => {
    for (const [pitch, clef, line] of [
      ['G4', 'treble', 2],
      ['F3', 'bass', 4],
    ] as const) {
      const item = named(pitch, clef);
      const message = hintText(item, exerciseHints(item, 3), 'de');
      expect(message).toContain(`auf Linie ${String(line)} von unten`);
      expect(message).toContain('genau auf dieser Linie');
    }
  });
  it('Ansage beschreibt Lage und Vorzeichen, ohne den Notennamen vorwegzunehmen', () => {
    const item = named('C#4');
    const description = exerciseDescription(item, 'de');
    expect(description).toContain('Violinschlüssel');
    expect(description).toContain('Stammtonschritte');
    expect(description).toContain('Kreuz');
    expect(description).not.toContain('Cis');
  });
  it('alle drei Hinweisstufen und Fragen sind in allen Sprachen vollständig aufgelöst', () => {
    for (const item of [
      named('Bbb3', 'bass'),
      interval('Fb4'),
      { ...interval('E4'), type: 'INTERVAL_IDENTIFY_AURAL' as const },
    ]) {
      for (const locale of ['de', 'en-US', 'en-GB'] as const) {
        expect(exercisePrompt(item, locale)).not.toMatch(/exercise\.|glossary:|\{\{/);
        for (const level of [1, 2, 3] as const) {
          const text = hintText(item, exerciseHints(item, level), locale);
          expect(text.length).toBeGreaterThan(20);
          expect(text).not.toMatch(/exercise\.|glossary:|\{\{/);
        }
      }
    }
  });
});

describe('Hörhinweise', () => {
  it('geben für jede Hörform Hinweis 1 und 2 in allen Sprachen ohne Zahlenplatzhalter aus', () => {
    for (const question of LISTENING_QUESTIONS) {
      const item = generateListening({ question }, createRng(11));
      for (const locale of ['de', 'en-US', 'en-GB'] as const) {
        for (const level of [1, 2] as const) {
          const text = hintText(item, exerciseHints(item, level), locale);
          expect(text, `${question}/${locale}/${String(level)}`).not.toMatch(/NaN|undefined|\{\{/);
          expect(text.length).toBeGreaterThan(20);
          expect(text).not.toMatch(/Klangabstand|pitch distance/);
        }
      }
    }
  });

  it('geben für Gesangs- und Nachspielaufgaben sinnvolle Hinweise ohne Zahlenplatzhalter aus', () => {
    const range = { minMidi: 60, maxMidi: 76 };
    const base = { level: 1, clefs: ['treble'], maxAccidentals: 0, range } as const;
    const specs = [
      { type: 'SING_INTERVAL', params: { ...base, intervals: ['m3', 'M3', 'P4', 'P5'] } },
      { type: 'SIGHT_SING', params: { ...base } },
      { type: 'PLAY_BACK', params: { ...base, intervals: ['M2', 'm3', 'M3', 'P4'] } },
    ] as const;
    for (const spec of specs) {
      const item = generateExercise(spec, createRng(5));
      for (const locale of ['de', 'en-US', 'en-GB'] as const) {
        for (const level of [1, 2] as const) {
          const text = hintText(item, exerciseHints(item, level), locale);
          expect(text, `${spec.type}/${locale}/${String(level)}`).not.toMatch(/NaN|undefined|\{\{/);
          expect(text).not.toMatch(/Klangabstand|pitch distance/);
        }
      }
    }
  });
});

describe('Lokalisierte Notenansage und Zuordnungshinweis', () => {
  it.each([
    ['de', 'Violinschlüssel'],
    ['en-US', 'Treble clef'],
    ['en-GB', 'Treble clef'],
  ] as const)('beginnt die Ansage mit großem Schlüsselnamen in %s', (locale, clef) => {
    expect(exerciseDescription(named('E4'), locale)).toMatch(new RegExp(`^${clef}\\.`));
  });

  it('trennt in allen Sprachfassungen Begriff und vollständige Definition', () => {
    const item = generateExercise(
      { type: 'MATCH', params: { topics: ['rests'], maxDots: 0, count: 4 } },
      createRng(8),
    );
    for (const [locale, expected] of [
      [
        'de',
        'Beginne mit diesem Paar: ganze Pause – Stille für 1/1 × die Dauer einer ganzen Note.',
      ],
      [
        'en-US',
        'Begin with this pair: whole rest – Silence for 1/1 × the duration of a whole note.',
      ],
      [
        'en-GB',
        'Begin with this pair: semibreve rest – Silence for 1/1 × the duration of a semibreve.',
      ],
    ] as const) {
      expect(hintText(item, exerciseHints(item, 2), locale)).toBe(expected);
    }
  });
});

it.each([
  ['de', 'Verminderte Quarte'],
  ['en-US', 'Diminished fourth'],
  ['en-GB', 'Diminished fourth'],
] as const)('rendert die vollständige Intervallbezeichnung in %s', (locale, expected) => {
  expect(choiceLabel(interval('Fb4'), 'd4', locale).toLowerCase()).toBe(expected.toLowerCase());
});

it.each(['de', 'en-US', 'en-GB'] as const)(
  'beschreibt die Positionen der Funktionsanalyse ohne Lösung in %s',
  (locale) => {
    for (const notation of ['roman', 'function'] as const) {
      const item = generateExercise(
        { type: 'FUNCTION_ANALYSIS', params: { degrees: [5], notation, fifths: [0] } },
        createRng(5),
      );
      if (item.type !== 'FUNCTION_ANALYSIS') throw new Error('Missing function analysis');
      const description = exerciseDescription(item, locale);
      const solution = choiceLabel(item, 'degree:5', locale);
      expect(description).toContain(locale === 'de' ? 'untersten Linie' : 'bottom line');
      for (const index of [1, 2, 3])
        expect(description).toContain((locale === 'de' ? 'Ton ' : 'Note ') + String(index));
      expect(description).not.toMatch(new RegExp(`\\b${solution}\\b`));
      expect(description).not.toMatch(/degree:5|\b[GBD]4\b/);
    }
  },
);

it.each([
  ['de', 'Welche Funktion hat dieser Akkord in C-Dur?', 'Welche Stufe hat dieser Akkord in C-Dur?'],
  [
    'en-US',
    'What harmonic function does this chord have in C major?',
    'Which scale degree is this chord in C major?',
  ],
  [
    'en-GB',
    'What harmonic function does this chord have in C major?',
    'Which scale degree is this chord in C major?',
  ],
] as const)(
  'fragt in %s nach der gewählten Analyse und verrät die Lösung nicht',
  (locale, functionPrompt, romanPrompt) => {
    const fifths = [0];
    const degrees = [1, 2, 4, 5, 6] as const;
    const functional = generateExercise(
      { type: 'FUNCTION_ANALYSIS', params: { fifths, degrees, notation: 'function' } },
      createRng(5),
    );
    const roman = generateExercise(
      { type: 'FUNCTION_ANALYSIS', params: { fifths, degrees, notation: 'roman' } },
      createRng(5),
    );
    if (functional.type !== 'FUNCTION_ANALYSIS' || roman.type !== 'FUNCTION_ANALYSIS')
      throw new Error('Missing function analysis');
    expect(functional.chord).toEqual(roman.chord);
    expect(exercisePrompt(functional, locale)).toBe(functionPrompt);
    expect(exercisePrompt(roman, locale)).toBe(romanPrompt);
    expect(functionPrompt).not.toMatch(/\b(?:tonika|tonic|subdominant\w*|dominant\w*)\b/i);
    expect(romanPrompt).not.toMatch(/\b(?:I|II|IV|V|VI)\b/);

    expect(exerciseHints(functional, 1)).toEqual(exerciseHints(roman, 1));
    const hint = exerciseHints(functional, 2);
    expect(hint.key).toBe('exercise.harmonyHint2_FUNCTION_ANALYSIS_function');
    const text = hintText(functional, hint, locale);
    expect(text).toMatch(/subdominant/i);
    expect(text).toMatch(/parallel|relative/i);
    expect(text).not.toMatch(/\b(?:I|II|IV|V|VI|T|S|D|Sp|Tp)\b/i);
    expect(exerciseHints(roman, 2).key).toBe('exercise.harmonyHint2_FUNCTION_ANALYSIS');
  },
);
