import type { TextLocale } from '@harmonia/i18n';
import { createRng, midi } from '@harmonia/theory';
import { describe, expect, it } from 'vitest';

import {
  choiceLabel,
  evaluateExercise,
  exerciseDescription,
  exerciseFeedback,
  exerciseHints,
  exercisePrompt,
  expectedAnswer,
  generateExercise,
  hintText,
} from './index.ts';
import type { ExerciseItem, ExerciseSpec, ListeningQuestion } from './index.ts';

const LOCALES: readonly TextLocale[] = ['de', 'en-US', 'en-GB'];
const staff = {
  clefs: ['treble'],
  range: { minMidi: 60, maxMidi: 84 },
  maxAccidentals: 1,
} as const;
const items = (spec: ExerciseSpec, count = 24) =>
  Array.from({ length: count }, (_, i) => generateExercise(spec, createRng(`k7-${String(i)}`)));
const hint = (item: ExerciseItem, level: 1 | 2, locale: TextLocale) =>
  hintText(item, exerciseHints(item, level), locale);
const feedback = (item: ExerciseItem, locale: TextLocale) =>
  exerciseFeedback(item, evaluateExercise(item, expectedAnswer(item)), locale).message;

describe('M5-K7: Befunde der Fachprüfung mit Codex', () => {
  it('A1: Intervallaufgaben nennen die Richtung', () => {
    for (const direction of ['up', 'down'] as const)
      for (const item of items({
        type: 'INTERVAL_BUILD',
        params: { ...staff, intervals: ['P1', 'm3', 'A4', 'P5'], direction },
      })) {
        if (item.type !== 'INTERVAL_BUILD') throw new Error('Intervallaufgabe erwartet');
        const same = midi(item.from) === midi(item.to);
        expect(/aufwärts|abwärts/.exec(exercisePrompt(item, 'de'))?.[0]).toBe(
          same ? undefined : direction === 'up' ? 'aufwärts' : 'abwärts',
        );
        expect(/ascending|descending/.exec(exercisePrompt(item, 'en-US'))?.[0]).toBe(
          same ? undefined : direction === 'up' ? 'ascending' : 'descending',
        );
      }
  });

  it('A2, C1: leitereigene Dreiklänge verlangen enge Lage, Hinweis 2 hat Artikel', () => {
    for (const item of items({
      type: 'CHORD_BUILD',
      params: {
        ...staff,
        types: ['major', 'minor', 'diminished'],
        inversions: [0],
        diatonic: true,
      },
    })) {
      expect(exercisePrompt(item, 'de')).toMatch(/in Grundstellung und enger Lage.*Basston/u);
      expect(exercisePrompt(item, 'en-US')).toMatch(/in root position, close position.*bass note/u);
      expect(hint(item, 2, 'en-US')).toMatch(/you need a \w+ third and a \w+ fifth\./);
      expect(hint(item, 2, 'de')).toMatch(/brauchst du eine \S+ Terz und eine \S+ Quinte\./);
    }
  });

  it('A3: Optionen nennen die Grundstellung nur bei gemischten Umkehrungen', () => {
    const spec = (inversions: readonly (0 | 1 | 2)[]): ExerciseSpec => ({
      type: 'CHORD_IDENTIFY',
      params: { ...staff, types: ['major', 'minor'], inversions, presentation: 'aural' },
    });
    for (const [inversions, mixed] of [
      [[0, 1, 2], true],
      [[0], false],
    ] as const)
      for (const item of items(spec(inversions)))
        for (const choice of item.choices) {
          const named = choiceLabel(item, choice, 'de').endsWith('in Grundstellung');
          const others = item.choices.some((c) => !c.endsWith(':0'));
          expect(named).toBe(mixed && others && choice.endsWith(':0'));
        }
  });

  it('B1: jede Hörfrage hat einen eigenen Hinweis 2', () => {
    const questions: readonly ListeningQuestion[] = [
      'pulse',
      'rhythm-compare',
      'pitch-direction',
      'melody-compare',
      'observation',
      'pulse-subdivision',
      'scale-mode',
      'melodic-memory',
    ];
    for (const locale of LOCALES) {
      const texts = questions.map((question) => {
        const [item] = items({ type: 'LISTENING_CHOICE', params: { question } }, 1);
        if (!item) throw new Error('Aufgabe fehlt');
        return hintText(
          item,
          { level: 2, key: `exercise.listeningHint2_${question}`, values: {} },
          locale,
        );
      });
      expect(new Set(texts).size).toBe(questions.length);
      for (const text of texts) expect(text).not.toMatch(/Notenbild|\bscore\b|\{\{/);
    }
  });

  it('B2: Hinweis 2 zu Stufendreiklängen führt in Dur und Moll zur richtigen Art', () => {
    const names = { major: 'Dur', minor: 'Moll', diminished: 'vermindert' } as const;
    for (const item of items(
      { type: 'CONTEXT_CHOICE', params: { topics: ['diatonic-triad'] } },
      64,
    )) {
      if (item.type !== 'CONTEXT_CHOICE' || item.source.kind !== 'key')
        throw new Error('Tonartquelle erwartet');
      const list = (hint(item, 2, 'de').split(': ')[1] ?? '').replace('.', '').split('–');
      const quality = expectedAnswer(item).slice('triad:'.length) as keyof typeof names;
      expect(list[(item.source.degree ?? 1) - 1]).toBe(names[quality]);
    }
  });

  it('B3: erklärt den Grundton in Grundstellung und Umkehrung verschieden', () => {
    const texts = new Set(
      items({ type: 'CONTEXT_CHOICE', params: { topics: ['chord-root'] } }, 48).map(
        (item) => feedback(item, 'de').split(' Antwort: ')[0],
      ),
    );
    expect(texts.size).toBe(2);
  });

  it('B5: Quellenvergleich erklärt die gefragte Beziehung', () => {
    for (const item of items(
      { type: 'CONTEXT_CHOICE', params: { topics: ['source-comparison'] } },
      48,
    )) {
      if (item.type !== 'CONTEXT_CHOICE' || item.source.kind !== 'document')
        throw new Error('Dokument erwartet');
      const text = feedback(item, 'de');
      if (item.source.relation === 'advertised-performed') expect(text).toContain('Ankündigung');
      else if (item.source.relation === 'work-recording') expect(text).toContain('Aufnahmedatum');
      else
        expect(text).toContain(
          item.source.year === item.source.secondYear ? 'stimmen überein' : 'nicht beide stimmen',
        );
    }
  });

  it('B7: die Prime zählt ihre gemeinsame Position einmal', () => {
    const found = items(
      {
        type: 'INTERVAL_IDENTIFY_VISUAL',
        params: { ...staff, maxAccidentals: 0, intervals: ['P1', 'M2'], question: 'number' },
      },
      24,
    ).map((item) => feedback(item, 'de'));
    expect(found.some((text) => text.includes('sie zählt einmal'))).toBe(true);
    expect(found.some((text) => text.includes('Beide Endpositionen'))).toBe(true);
  });

  it('B8 und B15: Der Weg zur Taste beginnt bei einem erreichbaren C und nicht beim Ziel', () => {
    for (const item of items({
      type: 'KEY_FIND',
      params: { ...staff, range: { minMidi: 57, maxMidi: 84 }, presentation: 'score' },
    })) {
      if (item.type !== 'KEY_FIND') throw new Error('Tastenaufgabe erwartet');
      // Der Zielton kann selbst ein C sein; der Name steht erst in der Lösung.
      expect(hint(item, 1, 'de')).toContain('genau dort, darüber oder darunter');
      expect(hint(item, 2, 'de')).not.toMatch(/Gesucht ist|Suche zuerst [A-H]\./u);
      expect(hint(item, 2, 'de')).toContain(
        item.pitch.alter === 0 ? 'bis zum gelesenen Ton' : 'des gelesenen Stammtons',
      );
    }
    for (const item of items({
      type: 'KEY_FIND',
      params: {
        ...staff,
        range: { minMidi: 60, maxMidi: 71 },
        maxAccidentals: 0,
        presentation: 'name',
      },
    }))
      expect(hint(item, 2, 'de')).toMatch(/^Gesucht ist die weiße Taste [A-H]\. C liegt/u);
  });
  it('B9 und B10: Die Paralleltonart wird von beiden Seiten aus richtig beschrieben', () => {
    const modes = new Set<string>();
    for (const item of items({ type: 'CONTEXT_CHOICE', params: { topics: ['relative-key'] } })) {
      if (item.type !== 'CONTEXT_CHOICE' || item.source.kind !== 'key')
        throw new Error('Tonartquelle erwartet');
      modes.add(item.source.key.mode);
      const minor = item.source.key.mode === 'minor';
      expect(hint(item, 2, 'de')).toContain(minor ? 'Terz höher' : 'Terz tiefer');
      expect(hint(item, 2, 'en-US')).toContain(minor ? 'third higher' : 'third lower');
      expect(feedback(item, 'de')).toContain('Die Vorzeichnung bleibt gleich');
    }
    expect(modes.size).toBe(2);
  });
  it('B11: Hinweis 3 beim Mittippen nennt Zeitpunkte und keine Trefferzahl', () => {
    for (const level of ['pulse', 'quarters', 'triplets'] as const)
      for (const item of items(
        { type: 'RHYTHM_TAP', params: { level, meters: ['2/4', '3/4'] } },
        6,
      ))
        for (const locale of LOCALES) {
          const text = hintText(item, exerciseHints(item, 3), locale);
          expect(text).toMatch(/\d+(, \d+)+ ms/u);
          expect(text).not.toMatch(/±| von \d| of \d/u);
        }
  });
  it('B12: Pausen bekommen keinen Hinweis auf Hals oder Fähnchen', () => {
    for (const topic of ['rests', 'noteValues'] as const)
      for (const item of items({
        type: 'KNOWLEDGE_MC',
        params: { topics: [topic], maxDots: 0, presentation: 'symbol' },
      }))
        expect(/Hals|Fähnchen/u.test(hint(item, 1, 'de'))).toBe(topic === 'noteValues');
  });
  it('B14: Schreibaufgaben erklären das Setzen, nicht das Lesen', () => {
    for (const item of items({ type: 'NOTE_PLACE', params: staff })) {
      if (item.type !== 'NOTE_PLACE') throw new Error('Schreibaufgabe erwartet');
      expect(hint(item, 1, 'de')).toContain('in der verlangten Lage');
      expect(hint(item, 1, 'de').includes('Versetzungszeichen')).toBe(item.pitch.alter !== 0);
    }
  });
  it('B17: Der Auftakthinweis nennt die volle Taktlänge', () => {
    for (const item of items({
      type: 'METER_IDENTIFY',
      params: { meters: ['2/4', '3/4', '4/4'], presentation: 'pickup' },
    })) {
      const top = /(\d)\/4/u.exec(exerciseDescription(item, 'de'))?.[1];
      expect(hint(item, 2, 'de')).toContain(`hier ${String(top)} Viertelwerte`);
    }
  });
  it('B18: Der Quellenhinweis passt zur gezeigten Quellenart', () => {
    const words = {
      recording: 'Aufnahme',
      programme: 'Programm',
      report: 'Bericht',
      broadcast: 'Sendung',
      stream: 'Stream',
    } as const;
    for (const item of items({ type: 'CONTEXT_CHOICE', params: { topics: ['popular-source'] } })) {
      if (item.type !== 'CONTEXT_CHOICE' || item.source.kind !== 'document')
        throw new Error('Dokument erwartet');
      expect(hint(item, 2, 'de')).toContain(words[item.source.medium]);
    }
  });
  it('C5 und C11: Intervall und Notenwert stehen mit Artikel', () => {
    const meter = items({ type: 'METER_IDENTIFY', params: { meters: ['6/8', '2/4'] } });
    for (const item of meter) {
      expect(feedback(item, 'de')).toMatch(/im Wert einer (punktierten )?Viertelnote/u);
      expect(feedback(item, 'en-US')).toMatch(/the value of a (dotted )?quarter note/u);
    }
    for (const item of items({
      type: 'INTERVAL_IDENTIFY_VISUAL',
      params: { ...staff, maxAccidentals: 0, intervals: ['M3', 'P8'], question: 'quality' },
    })) {
      expect(feedback(item, 'de')).toMatch(/ergeben eine (große Terz|reine Oktave)/u);
      expect(feedback(item, 'en-US')).toMatch(/give a (major third|perfect octave)/u);
    }
  });

  it('Gegenprüfung G10: Der Zweierhinweis verrät die Lösung nicht durch die Reihenfolge', () => {
    const specs: readonly ExerciseSpec[] = [
      { type: 'KNOWLEDGE_MC', params: { topics: ['noteValues'] } },
      {
        type: 'CHORD_IDENTIFY',
        params: {
          ...staff,
          types: ['major', 'minor', 'diminished', 'augmented'],
          inversions: [0],
          presentation: 'visual',
        },
      },
    ];
    for (const spec of specs) {
      let first = 0;
      const all = items(spec, 400);
      for (const item of all) {
        if (!('choices' in item)) throw new Error('Auswahlaufgabe erwartet');
        const answer = choiceLabel(item, expectedAnswer(item), 'de');
        const text = hint(item, 2, 'de');
        const pair = item.choices
          .map((choice) => choiceLabel(item, choice, 'de'))
          .filter((label) => text.includes(label))
          .sort((left, right) => text.indexOf(left) - text.indexOf(right));
        expect(pair).toContain(answer);
        expect(text).toBe(hint(item, 2, 'de'));
        if (text.indexOf(answer) === Math.min(...pair.map((label) => text.indexOf(label)))) first++;
      }
      expect(first / all.length).toBeGreaterThan(0.4);
      expect(first / all.length).toBeLessThan(0.6);
    }
  });
  it('Gegenprüfung G7: Der Quellenhinweis wiederholt keine Antwortoption', () => {
    for (const item of items({ type: 'CONTEXT_CHOICE', params: { topics: ['popular-source'] } }))
      expect(hint(item, 2, 'de')).toMatch(/\?|Überlege/u);
  });
  it('Gegenprüfung G9: Das Vorzeichen wird nur bei Bedarf angepasst', () => {
    for (const item of items({
      type: 'INTERVAL_BUILD',
      params: { ...staff, intervals: ['P5', 'M3'], direction: 'up' },
    })) {
      expect(hint(item, 2, 'de')).toContain('falls nötig');
      expect(hint(item, 2, 'en-GB')).toContain('if needed');
    }
  });
});
