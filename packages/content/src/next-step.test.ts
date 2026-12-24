import {
  answerLesson,
  createLessonSession,
  currentItem,
  expectedAnswer,
  nextLessonExercise,
  revealLessonHint,
} from '@harmonia/exercises';
import { describe, expect, it } from 'vitest';
import { catalogue } from './authoring.ts';
import { learningPath } from './learning-path.ts';
import { lessonPlan, REVIEW_LESSON_ID, reviewSkillPlan } from './lesson-flow.ts';
import type { LessonDraft } from './lesson-flow.ts';
import { dueFromEarlierDays, nextLesson, skillResults, todayPlan } from './next-step.ts';
import { newReviewCard, scheduleReview } from './review.ts';

const DAY = 86_400_000;
const passed = (lessonId: string) => {
  const lesson = catalogue.lessons.find((value) => value.id === lessonId);
  if (!lesson) throw new Error('Lektion fehlt');
  return {
    lessonId,
    contentVersion: lesson.contentVersion,
    passed: true,
    eligibleCorrect: 8,
    total: 8,
  };
};
const start = learningPath(catalogue, []);
const unit = start.find((value) => value.status === 'open' && value.lessons.length === 3);
if (!unit) throw new Error('Einheit fehlt');
const [first, second, third] = unit.lessons;
if (!first || !second || !third) throw new Error('Lektionen fehlen');
const draft = (lessonId: string, contentVersion: number): LessonDraft => ({
  schemaVersion: 1,
  id: 'draft',
  lessonId,
  contentVersion,
  planKey: lessonPlan(catalogue, lessonId)?.planKey ?? '[]',
  seed: 1,
  startedAt: 1,
  finishedAt: null,
  timeZone: 'UTC',
  introCard: 1,
  started: false,
  actions: [],
  answer: null,
});

describe('nächste Lektion', () => {
  it('beginnt vorn, bleibt in der Einheit und geht danach im Lernweg weiter', () => {
    expect(nextLesson(start)?.status).toBe('open');
    expect(nextLesson(start)?.id).toBe(start.flatMap((u) => u.lessons)[0]?.id);
    const one = learningPath(catalogue, [passed(first.id)]);
    expect(nextLesson(one, first.id)?.id).toBe(second.id);
    const all = learningPath(
      catalogue,
      [first, second, third].map((l) => passed(l.id)),
    );
    const next = nextLesson(all, third.id);
    expect(next?.status).toBe('open');
    expect(unit.lessons.some((lesson) => lesson.id === next?.id)).toBe(false);
  });
  it('führt über den ganzen Kurs nie in eine gesperrte Lektion und endet erst am Schluss', () => {
    const done: ReturnType<typeof passed>[] = [];
    let last: string | undefined;
    for (let guard = 0; guard <= catalogue.lessons.length; guard++) {
      const next = nextLesson(learningPath(catalogue, done), last);
      if (!next) break;
      expect(done.some((entry) => entry.lessonId === next.id)).toBe(false);
      done.push(passed(next.id));
      last = next.id;
    }
    expect(done).toHaveLength(catalogue.lessons.length);
  });
});
describe('Tagesplan', () => {
  const plan = (input: Partial<Parameters<typeof todayPlan>[0]> = {}) =>
    todayPlan({ path: start, drafts: {}, due: 0, weakness: false, ...input });
  it('zeigt am Anfang genau einen Schritt', () => {
    expect(plan()).toEqual([expect.objectContaining({ kind: 'lesson', reason: 'first' })]);
  });
  it('ordnet Angefangenes vor Auffrischen vor Neuem und begrenzt auf drei', () => {
    const path = learningPath(catalogue, [passed(first.id)]);
    expect(
      plan({
        path,
        due: 4,
        weakness: true,
        lastLessonId: first.id,
        drafts: { [first.id]: draft(first.id, first.contentVersion) },
      }).map((step) => step.kind),
    ).toEqual(['resume', 'review', 'lesson']);
    expect(plan({ path, lastLessonId: first.id })[0]).toMatchObject({
      reason: 'continue',
      lesson: { id: second.id },
    });
  });
  it('bietet eine nicht bestandene Lektion erneut an', () => {
    expect(plan({ lastLessonId: first.id })[0]).toMatchObject({
      reason: 'retry',
      lesson: { id: first.id },
    });
  });
  it('nennt dieselbe Lektion nicht doppelt und übergeht gesperrte oder veraltete Entwürfe', () => {
    const next = nextLesson(start);
    if (!next) throw new Error('Fixture');
    expect(plan({ drafts: { a: draft(next.id, next.contentVersion) } })).toEqual([
      { kind: 'resume', lessonId: next.id },
    ]);
    expect(plan({ drafts: { a: draft(next.id, next.contentVersion - 1) } })[0]?.kind).toBe(
      'lesson',
    );
    expect(plan({ drafts: { a: draft(third.id, third.contentVersion) } })[0]?.kind).toBe('lesson');
  });
  it('fragt die Wiederholung nicht doppelt ab, wenn sie schon angefangen ist', () => {
    const source = nextLesson(start);
    const skillIds = catalogue.lessons.find((lesson) => lesson.id === source?.id)?.skillIds;
    const planKey = reviewSkillPlan(catalogue, skillIds ?? [], [source?.id ?? ''])?.planKey;
    if (!planKey) throw new Error('Plan fehlt');
    const review = { ...draft(REVIEW_LESSON_ID, catalogue.contentVersion), planKey };
    expect(plan({ due: 3, drafts: { a: review } })[0]).toEqual({
      kind: 'resume',
      lessonId: REVIEW_LESSON_ID,
    });
    expect(plan({ drafts: { a: { ...review, planKey: '["alt"]' } } })[0]?.kind).toBe('lesson');
    expect(plan({ due: 3, drafts: { a: review } }).filter((s) => s.kind === 'review')).toEqual([]);
  });
});
describe('Auffrischen erst nach einem Abstand', () => {
  it('zählt Fälliges von gestern, aber nichts von heute', () => {
    const today = 20 * DAY;
    const skill = catalogue.skills[0],
      card = catalogue.knowledgeCards[0];
    if (!skill || !card) throw new Error('Fixture');
    const state = (at: number) => ({
      skills: { [skill.id]: scheduleReview(undefined, 3, at) },
      cards: { [`${card.id}@${String(card.contentVersion)}`]: newReviewCard(at) },
    });
    const due = { skills: [skill], cards: [card] };
    expect(dueFromEarlierDays(catalogue, state(today + 1000), due, today)).toBe(0);
    expect(dueFromEarlierDays(catalogue, state(today - 1000), due, today)).toBe(2);
  });
});
describe('Ergebnis je Fähigkeit', () => {
  it('trennt Neues von Wiederholtem und zählt Lösungshinweise nicht als gekonnt', () => {
    const content = lessonPlan(catalogue, 'chords.l2.inversions.practice');
    if (!content) throw new Error('Plan fehlt');
    let session = createLessonSession(content, 'mastery');
    for (let index = 0; index < content.exercises.length; index++) {
      const item = currentItem(session.initial);
      if (!item) throw new Error('Aufgabe fehlt');
      if (index === 0) for (let n = 0; n < 3; n++) session = revealLessonHint(session);
      session = nextLessonExercise(answerLesson(session, expectedAnswer(item)));
    }
    const results = skillResults(content, session);
    expect(results.some((value) => !value.repeated && value.standing === 'secure')).toBe(true);
    expect(results.some((value) => value.repeated)).toBe(true);
    expect(results.reduce((sum, value) => sum + value.total - value.correct, 0)).toBe(
      content.exerciseSources[0]?.skillIds.length,
    );
    for (const value of results.filter((entry) => entry.total < 3))
      expect(value.standing).not.toBe('secure');
  });
});
