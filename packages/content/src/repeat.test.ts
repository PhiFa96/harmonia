import { expect, it } from 'vitest';
import {
  createRng,
  evaluateExercise,
  expectedAnswer,
  generateKnowledge,
  generateMatch,
  knowledgeFactId,
  lessonReviewItem,
  ratingBucket,
} from '@harmonia/exercises';
import { exampleSchema, exerciseSpecSchema } from './schema.ts';
import { catalogue } from './authoring.ts';

it('beschränkt Wiederholungen auf einen Abschnitt, ein System und eine Stimme', () => {
  for (const score of [
    'treble | 4/4 |: C4/1',
    'treble | 4/4 | C4/1 :| D4/1 :|',
    'treble | 4/4 |: C4/1 |: D4/1 :|',
    'treble | 4/4 |: C4/1 & G4/1 :|',
    'treble | 4/4 | C4/1 :|\nbass | 4/4 | C3/1',
    'treble | 4/4 |: C4/1 | [1 D4/1 :|',
  ]) {
    expect(
      exampleSchema.safeParse({ score, captionKey: 'content.valuesStart.repeatCaption' }).success,
      score,
    ).toBe(false);
  }
});
it('bewertet den gezeichneten Taktstrich und erhält eigene Ratingprofile und Wiederholungen', () => {
  const set = catalogue.exerciseSets.find((s) => s.id === 'rhythm.l1.values.fill.exercises');
  const spec = set?.exercises[0]?.spec;
  if (spec?.type !== 'KNOWLEDGE_MC') throw Error('Aufgabe fehlt');
  const legacy = { type: 'KNOWLEDGE_MC', params: { topics: ['barlines'] } } as const;
  expect(ratingBucket(spec, 36)).not.toBe(ratingBucket(legacy, 36));
  const seen = new Set<string>();
  for (let seed = 1; seed <= 64; seed++) {
    const item = generateKnowledge(spec.params, createRng(seed));
    const retry = lessonReviewItem(
      { id: 'rhythm.l1.values.fill.exercises', contentVersion: 36, exercises: [spec] },
      seed,
      0,
    );
    expect(expectedAnswer(item)).not.toBe(expectedAnswer(retry));
    expect([...generateKnowledge(legacy.params, createRng(seed)).choices].sort()).toEqual([
      'barlines:final',
      'barlines:single',
    ]);
    const glyph = item.barlineGlyph;
    if (!glyph) throw Error('Gezeichnetes Zeichen fehlt');
    const kind = {
      barlineSingle: 'single',
      barlineFinal: 'final',
      repeatLeft: 'repeatStart',
      repeatRight: 'repeatEnd',
    }[glyph];
    const answer = 'barlines:' + kind;
    expect(
      evaluateExercise({ ...item, fact: { topic: 'barlines', kind: 'final' } }, answer).correct,
    ).toBe(true);
    expect(item.choices).toHaveLength(4);
    seen.add(answer);
    const match = generateMatch(
      { topics: ['barlines'], includeRepeats: true, count: 3 },
      createRng(seed),
    );
    expect(new Set(match.facts.map(knowledgeFactId)).size).toBe(3);
  }
  expect(seen.size).toBe(4);
  expect(
    exerciseSpecSchema.safeParse({
      type: 'MATCH',
      params: { includeRepeats: true, topics: ['tempo'] },
    }).success,
  ).toBe(false);
});
