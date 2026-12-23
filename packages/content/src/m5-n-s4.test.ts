import { describe, expect, it } from 'vitest';
import { createLessonSession, expectedAnswer, HISTORY_FACTS } from '@harmonia/exercises';
import { catalogue } from './authoring.ts';
import { resolveLesson } from './catalogue.ts';
import { lessonPlan } from './lesson-flow.ts';

/** M5 N-S (Stufe 4): eine Fähigkeit je Lektion mit eigenen Karten, wie in den Stufen 2 und 3. */
const levelFour = new Set(
  catalogue.levels.filter((level) => level.number === 4).map((level) => level.id),
);
// Satzaufgaben und Chor-Trainer hatten schon eine Fähigkeit je Lektion; der Chor bleibt außerhalb.
const units = catalogue.units.filter(
  (unit) => levelFour.has(unit.levelId) && !['satz.l4.writing', 'aural.l4.choir'].includes(unit.id),
);
const lessonsOf = (unitId: string) =>
  catalogue.lessons.filter((lesson) => lesson.unitId === unitId);
const exercisesOf = (lessonId: string) => {
  const lesson = catalogue.lessons.find((entry) => entry.id === lessonId);
  return catalogue.exerciseSets
    .filter((set) => lesson?.exerciseSetIds.includes(set.id))
    .flatMap((set) => set.exercises);
};
/** Begriffe, deren Karte in dieser oder einer früheren Lektion der Einheit eingeführt ist. */
const introducedUpTo = (unitId: string, index: number) =>
  new Set(
    lessonsOf(unitId)
      .slice(0, index + 1)
      .flatMap((lesson) => lesson.introductionCardIds)
      .map((id) => id.slice(id.indexOf('.card-') + '.card-'.length).toLowerCase()),
  );

describe('M5 N-S: Lektionsstruktur der Stufe 4', () => {
  it('betrifft 13 Einheiten', () => {
    expect(units).toHaveLength(13);
  });

  it.each(units.map((unit) => unit.id))('%s: Lektion n übt genau sn', (unitId) => {
    const lessons = lessonsOf(unitId);
    expect(lessons.map((lesson) => lesson.id)).toEqual(
      [1, 2, 3].map((n) => `${unitId}.lesson${String(n)}`),
    );
    for (const [index, lesson] of lessons.entries()) {
      const skill = `${unitId}.s${String(index + 1)}`;
      expect(lesson.skillIds).toEqual([skill]);
      for (const setId of lesson.exerciseSetIds)
        expect(catalogue.exerciseSets.find((set) => set.id === setId)?.skillIds).toEqual([skill]);
      expect(lesson.introductionCardIds.length).toBeGreaterThan(0);
      for (const cardId of lesson.introductionCardIds)
        expect(catalogue.knowledgeCards.find((card) => card.id === cardId)?.skillIds).toEqual([
          skill,
        ]);
    }
    const used = lessons.flatMap((lesson) => lesson.introductionCardIds);
    const cards = catalogue.knowledgeCards
      .filter((card) => card.id.startsWith(`${unitId}.card-`))
      .map((card) => card.id);
    expect([...used].sort()).toEqual([...cards].sort());
    const article = catalogue.knowledgeArticles.find((entry) => entry.id === `${unitId}.article`);
    const headings = new Set(article?.sections.map((section) => section.headingKey));
    for (const card of catalogue.knowledgeCards.filter((entry) => cards.includes(entry.id)))
      expect(headings.has(card.titleKey)).toBe(true);
  });

  it.each(units.map((unit) => unit.id))(
    '%s: Begriffsfragen nur zu eingeführten Begriffen, MATCH erst bei allen',
    (unitId) => {
      for (const [index, lesson] of lessonsOf(unitId).entries()) {
        const introduced = introducedUpTo(unitId, index);
        for (const { spec } of exercisesOf(lesson.id)) {
          if (spec.type === 'KNOWLEDGE_MC' && spec.params.targets)
            for (const kind of spec.params.targets)
              expect(introduced.has(kind.toLowerCase()), `${lesson.id}: ${kind}`).toBe(true);
          if (spec.type === 'MATCH' || (spec.type === 'KNOWLEDGE_MC' && !spec.params.targets))
            for (const topic of spec.params.topics) {
              // In Stufe 4 sind alle Begriffsthemen Themen aus HISTORY_FACTS.
              expect(Object.hasOwn(HISTORY_FACTS, topic), `${lesson.id}: ${topic}`).toBe(true);
              for (const kind of HISTORY_FACTS[topic as keyof typeof HISTORY_FACTS])
                expect(introduced.has(kind.toLowerCase()), `${lesson.id}: ${kind}`).toBe(true);
            }
        }
      }
    },
  );

  it('erzeugt für alle 39 Lektionen einen Mischplan mit allen neuen Aufgaben', () => {
    const lessons = units.flatMap((unit) => lessonsOf(unit.id));
    expect(lessons).toHaveLength(39);
    for (const lesson of lessons) {
      const plan = lessonPlan(catalogue, lesson.id);
      const own = resolveLesson(catalogue, lesson.id);
      expect(plan?.newCount).toBe(own?.exercises.length);
      // N-D4 hebt die Lektionen mit neuen Anwendungsaufgaben auf Version 45.
      // Spätere Pakete (ab N-BG3, Version 46) dürfen einzelne Lektionen weiter anheben.
      expect(plan?.contentVersion).toBe(lesson.contentVersion);
      if (lesson.contentVersion < 46) expect([43, 45]).toContain(lesson.contentVersion);
      for (let seed = 1; seed <= 16; seed++)
        if (plan)
          expect(createLessonSession(plan, seed).initial.items.length).toBe(plan.exercises.length);
    }
  }, 60_000);

  const targeted = units
    .flatMap((unit) => lessonsOf(unit.id))
    .flatMap((lesson) =>
      exercisesOf(lesson.id).flatMap((entry) =>
        entry.spec.type === 'KNOWLEDGE_MC' && entry.spec.params.targets
          ? [[lesson.id, entry.spec.params.targets] as const]
          : [],
      ),
    );

  it.each([...new Set(targeted.map(([id]) => id))])(
    '%s: Begriffsfragen fragen über 64 Seeds nur und alle Zielbegriffe',
    (lessonId) => {
      const lesson = resolveLesson(catalogue, lessonId);
      if (!lesson) throw new Error('Lektion fehlt');
      const allowed = new Set<string>(
        targeted.filter(([id]) => id === lessonId).flatMap(([, targets]) => [...targets]),
      );
      const asked = new Set<string>();
      for (let seed = 1; seed <= 64; seed++)
        for (const item of createLessonSession(lesson, seed).initial.items)
          if (item.type === 'KNOWLEDGE_MC') {
            const kind = expectedAnswer(item).split(':')[1] ?? '';
            expect(allowed.has(kind)).toBe(true);
            asked.add(kind);
          }
      expect(asked).toEqual(allowed);
    },
  );
});
