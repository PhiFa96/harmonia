import { expect, it } from 'vitest';
import {
  answerLesson,
  createFreePracticeSession,
  createLessonSession,
  expectedAnswer,
  isVoiceItem,
  itemVariantKey,
  nextLessonExercise,
  PRACTICE_SETS,
} from '@harmonia/exercises';
import { catalogue } from './authoring.ts';
import { lessonPlan, placementBank, reviewSkillPlan, weaknessPlan } from './index.ts';

const lessons = [
  ['aural.l1.pitch-intervals.intervals', 12],
  ['aural.l2.melody.foundation', 8],
  ['aural.l2.melody.apply', 12],
] as const;
const voiceTypes = ['SIGHT_SING', 'SING_INTERVAL', 'PLAY_BACK', 'CHOIR_PART'];

it.each(lessons)(
  '%s enthält in 64 festen Plänen eindeutige Aufgaben und andere Fehlervarianten',
  (id, length) => {
    const plan = lessonPlan(catalogue, id);
    if (!plan) throw new Error('Lektion fehlt');
    expect(plan.contentVersion).toBe(37);
    expect(plan.newCount).toBe(length);
    for (let seed = 1; seed <= 64; seed++) {
      let lesson = createLessonSession(plan, seed);
      expect(new Set(lesson.initial.items.map(itemVariantKey)).size).toBe(plan.exercises.length);
      for (const item of lesson.initial.items) {
        expect(isVoiceItem(item)).toBe(false);
        const wrong = item.choices.find((id) => id !== expectedAnswer(item));
        if (!wrong) throw new Error('Auswahlaufgabe fehlt');
        lesson = nextLessonExercise(answerLesson(lesson, wrong));
      }
      const retry = lesson.review?.items ?? [];
      expect(retry).toHaveLength(plan.exercises.length);
      retry.forEach((item, index) => {
        const first = lesson.initial.items[index];
        if (!first) throw new Error('Erstaufgabe fehlt');
        expect(itemVariantKey(item)).not.toBe(itemVariantKey(first));
      });
    }
  },
);

it('Einstufung, freie Sätze, gezieltes Üben und FSRS verwenden in Stufen 1–2 keine Mikrofonaufgaben', () => {
  const levelIds = new Set(
    catalogue.levels.filter((level) => level.number <= 2).map((level) => level.id),
  );
  const unitIds = new Set(
    catalogue.units.filter((unit) => levelIds.has(unit.levelId)).map((unit) => unit.id),
  );
  const reached = catalogue.lessons.filter((lesson) => unitIds.has(lesson.unitId));
  const ids = reached.map((lesson) => lesson.id);
  const skills = [...new Set(reached.flatMap((lesson) => lesson.skillIds))];
  const check = (entries: readonly { readonly type: string }[]) => {
    expect(entries.length).toBeGreaterThan(0);
    expect(entries.some((entry) => voiceTypes.includes(entry.type))).toBe(false);
  };
  for (const lesson of reached) {
    const plan = lessonPlan(catalogue, lesson.id);
    if (!plan) throw new Error('Lektionsplan fehlt');
    check(plan.exercises);
  }
  check(
    placementBank(catalogue).areas.flatMap((area) =>
      area.checkpoints.flatMap((checkpoint) => checkpoint.specs),
    ),
  );
  for (const seed of Array.from({ length: 64 }, (_, index) => index + 1))
    for (const set of PRACTICE_SETS) check(createFreePracticeSession(set, seed).items);
  for (const id of skills) {
    const plan = reviewSkillPlan(catalogue, [id], ids);
    const weakness = weaknessPlan(
      catalogue,
      {
        skills: {
          [id]: { rating: 1000, deviation: 200, volatility: 0.06, attempts: 2, updatedAt: 0 },
        },
        buckets: {},
      },
      ids,
      0,
    );
    if (!plan || !weakness) throw new Error('Übungsquelle fehlt für ' + id);
    check(plan.exercises);
    check(weakness.exercises);
  }
  // Rechnet alle Stufe-1/2-Pläne, 64 Seeds je freiem Satz und jede Fähigkeit durch:
  // lokal etwa 2 s, auf GitHub-Runnern 2,3–5,1 s. Die Standardgrenze von 5 s reicht dort nicht.
}, 30_000);
