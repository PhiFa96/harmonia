import { describe, expect, it } from 'vitest';
import {
  answerLesson,
  createLessonSession,
  expectedAnswer,
  evaluateExercise,
  lessonReviewItem,
  nextLessonExercise,
  visibleTaskKey,
} from '@harmonia/exercises';
import type { LessonSession, RatingSnapshot } from '@harmonia/exercises';
import { publicCatalogue, lessonExerciseSources } from './catalogue.ts';
import { catalogue } from './authoring.ts';
import { lessonEvent, validateLearningEvent } from './learning-evidence.ts';
import { localLearningRatings } from './local-ratings.ts';
import { adaptiveLessonPlan, isAdaptivePlanKey, lessonPlan } from './lesson-flow.ts';

const published = publicCatalogue(catalogue);
const SEEDS = Array.from({ length: 8 }, (_, index) => `vielfalt-${String(index)}`);
function required<T>(value: T | undefined | null): T {
  if (value === undefined || value === null) throw new Error('Testdaten fehlen');
  return value;
}
const keys = (session: LessonSession) => session.initial.items.map(visibleTaskKey);
const repeated = (values: readonly string[]) => values.length - new Set(values).size;
/** Bisheriger Plan mit alter Ziehung, wie er in gespeicherten Durchgängen steht. */
const legacyPlan = (id: string) =>
  required(
    lessonPlan(
      published,
      id,
      required(lessonPlan(published, id)).planKey.replace('"flow:3"', '"flow:1"'),
    ),
  );
function complete(session: LessonSession) {
  let state = session;
  while (state.phase === 'initial')
    state = nextLessonExercise(
      answerLesson(state, expectedAnswer(required(state.initial.items[state.initial.index]))),
    );
  return state;
}

describe('verschiedene Aufgaben je Durchgang', () => {
  it('halbiert die Wiederholungen des ausgelieferten Katalogs mindestens', () => {
    let before = 0;
    let after = 0;
    for (const lesson of published.lessons)
      for (const seed of SEEDS) {
        before += repeated(keys(createLessonSession(legacyPlan(lesson.id), seed)));
        after += repeated(
          keys(createLessonSession(required(lessonPlan(published, lesson.id)), seed)),
        );
      }
    expect(after).toBeLessThan(before / 2);
  }, 60_000);
  it('zeigt bei vier möglichen Noten jede genau zweimal und nie direkt hintereinander', () => {
    const plan = required(lessonPlan(published, 'notation.l1.staff.anchor'));
    for (const seed of SEEDS) {
      const shown = keys(createLessonSession(plan, seed));
      expect(shown).toHaveLength(8);
      expect(new Set(shown).size).toBe(4);
      for (const key of shown) expect(shown.filter((other) => other === key)).toHaveLength(2);
      shown.forEach((key, index) => {
        expect(shown.slice(Math.max(0, index - 2), index)).not.toContain(key);
      });
    }
  });
  it('stellt nach Fehlern neue Aufgaben, die der Server einzeln nachrechnen kann', () => {
    const plan = required(lessonPlan(published, 'intervals.l2.qualities-build.practice'));
    let state = createLessonSession(plan, 'fehlerrunde');
    const first = new Set(keys(state));
    while (state.phase === 'initial') {
      const item = required(state.initial.items[state.initial.index]);
      const wrong = [...item.choices, 'C4', 'D4'].find((answer) => {
        const result = evaluateExercise(item, answer);
        return result.validAnswer && !result.correct;
      });
      // Jede dritte Aufgabe bleibt richtig, damit die Runde Lücken hat.
      const answer = state.initial.index % 3 && wrong ? wrong : expectedAnswer(item);
      state = nextLessonExercise(answerLesson(state, answer));
    }
    const review = required(state.review).items;
    expect(review.length).toBeGreaterThan(5);
    expect(repeated(review.map(visibleTaskKey))).toBe(0);
    review.forEach((item, position) => {
      expect(first.has(visibleTaskKey(item))).toBe(false);
      expect(
        lessonReviewItem(plan, 'fehlerrunde', required(state.reviewOrigins[position])),
      ).toEqual(item);
    });
  });
  it('spielt ältere Durchgänge mit ihrer damaligen Aufgabenfolge ab', () => {
    for (const id of ['notation.l1.staff.anchor', 'scales.l2.major.practice']) {
      const legacy = legacyPlan(id);
      const bare = { id, contentVersion: legacy.contentVersion, exercises: legacy.exercises };
      expect(legacy.spreadTasks).toBeUndefined();
      const session = createLessonSession(legacy, 'alt');
      expect(session.initial.items).toEqual(createLessonSession(bare, 'alt').initial.items);
      const event = lessonEvent('alt', complete(session), 1, 2, 'UTC');
      expect(validateLearningEvent(published, event).lesson?.passed).toBe(true);
    }
  });
});

describe('Wiederholungen aus früheren Lektionen', () => {
  it('wechselt die Quellen, statt in jeder Lektion dieselbe zu wählen', () => {
    let snapshot: RatingSnapshot = { skills: {}, buckets: {} };
    let at = 1_000_000_000_000;
    const uses = new Map<string, number>();
    let adaptive = 0;
    for (const lesson of published.lessons) {
      at += 6 * 3_600_000;
      const plan = required(adaptiveLessonPlan(published, lesson.id, snapshot, at));
      if (isAdaptivePlanKey(plan.planKey)) {
        adaptive++;
        const refs = (JSON.parse(plan.planKey) as [string, string, number, number[], unknown[]])[4];
        for (const ref of new Set(refs.map((entry) => JSON.stringify(entry))))
          uses.set(ref, (uses.get(ref) ?? 0) + 1);
      }
      expect(lessonExerciseSources(published, lesson.id)).toBeDefined();
      const event = lessonEvent(
        `weg:${lesson.id}`,
        complete(createLessonSession(plan, lesson.id)),
        at,
        at + 1000,
        'UTC',
      );
      snapshot = localLearningRatings(published, [event], snapshot);
    }
    expect(adaptive).toBeGreaterThan(60);
    // Vor ADR 0091 kam eine einzige Quelle in mehr als jeder dritten Lektion vor.
    expect(Math.max(...uses.values())).toBeLessThan(adaptive / 3);
  }, 60_000);
});
