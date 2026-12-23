import { describe, expect, it } from 'vitest';
import { createLessonSession, expectedAnswer } from '@harmonia/exercises';
import { catalogue } from './authoring.ts';
import { resolveLesson } from './catalogue.ts';
import { lessonPlan } from './lesson-flow.ts';

/** M5 N-S (Stufe 3): eine Fähigkeit je Lektion mit eigenen Karten, wie in Stufe 2. */
const levelThree = new Set(
  catalogue.levels.filter((level) => level.number === 3).map((level) => level.id),
);
const units = catalogue.units.filter((unit) => levelThree.has(unit.levelId));

describe('M5 N-S: Lektionsstruktur der Stufe 3', () => {
  it('betrifft alle zwölf Einheiten', () => {
    expect(units).toHaveLength(12);
  });

  it.each(units.map((unit) => unit.id))('%s: Lektion n übt genau sn', (unitId) => {
    const lessons = catalogue.lessons.filter((lesson) => lesson.unitId === unitId);
    expect(lessons.map((lesson) => lesson.id)).toEqual(
      [1, 2, 3].map((n) => `${unitId}.lesson${String(n)}`),
    );
    for (const [index, lesson] of lessons.entries()) {
      const skill = `${unitId}.s${String(index + 1)}`;
      expect(lesson.skillIds).toEqual([skill]);
      for (const setId of lesson.exerciseSetIds)
        expect(catalogue.exerciseSets.find((set) => set.id === setId)?.skillIds).toEqual([skill]);
      // Jede Lektion hat eigene Karten zu ihrer Fähigkeit.
      expect(lesson.introductionCardIds.length).toBeGreaterThan(0);
      for (const cardId of lesson.introductionCardIds)
        expect(catalogue.knowledgeCards.find((card) => card.id === cardId)?.skillIds).toEqual([
          skill,
        ]);
    }
    // Jede Karte der Einheit steht in genau einer Lektion.
    const used = lessons.flatMap((lesson) => lesson.introductionCardIds);
    const cards = catalogue.knowledgeCards
      .filter((card) => card.id.startsWith(`${unitId}.card-`))
      .map((card) => card.id);
    expect([...used].sort()).toEqual([...cards].sort());
    // Jede Karte ist auch Abschnitt des Artikels der Einheit.
    const article = catalogue.knowledgeArticles.find((entry) => entry.id === `${unitId}.article`);
    const headings = new Set(article?.sections.map((section) => section.headingKey));
    for (const card of catalogue.knowledgeCards.filter((entry) => cards.includes(entry.id)))
      expect(headings.has(card.titleKey)).toBe(true);
  });

  it('erzeugt für alle 36 Lektionen einen Mischplan mit allen neuen Aufgaben', () => {
    const lessons = catalogue.lessons.filter((lesson) =>
      units.some((unit) => unit.id === lesson.unitId),
    );
    expect(lessons).toHaveLength(36);
    for (const lesson of lessons) {
      const plan = lessonPlan(catalogue, lesson.id);
      const own = resolveLesson(catalogue, lesson.id);
      expect(plan?.newCount).toBe(own?.exercises.length);
      // N-D3 hebt geänderte Lektionen auf 44; unveränderte behalten 42.
      // Spätere Pakete (ab N-BG3, Version 46) dürfen einzelne Lektionen weiter anheben.
      expect(plan?.contentVersion).toBe(lesson.contentVersion);
      if (lesson.contentVersion < 46) expect([42, 44]).toContain(lesson.contentVersion);
      for (let seed = 1; seed <= 16; seed++)
        if (plan)
          expect(createLessonSession(plan, seed).initial.items.length).toBe(plan.exercises.length);
    }
  }, 60_000);

  const targeted = catalogue.lessons.flatMap((lesson) =>
    catalogue.exerciseSets
      .filter((set) => lesson.exerciseSetIds.includes(set.id))
      .flatMap((set) => set.exercises)
      .flatMap((entry) =>
        entry.spec.type === 'KNOWLEDGE_MC' && entry.spec.params.targets
          ? [[lesson.id, entry.spec.params.targets] as const]
          : [],
      ),
  );

  it('setzt Zielbegriffe nur in den Lektionen 1–2 der Stufen 3 und 4 ein', () => {
    expect(targeted.length).toBeGreaterThan(0);
    for (const [lessonId] of targeted) {
      expect(lessonId).toMatch(/\.l[34]\..*\.lesson[12]$/);
    }
  });

  it.each([...new Set(targeted.map(([id]) => id))])(
    '%s: Begriffsfragen fragen über 64 Seeds nur Zielbegriffe',
    (lessonId) => {
      const lesson = resolveLesson(catalogue, lessonId);
      if (!lesson) throw new Error('Lektion fehlt');
      const allowed = new Set<string>(
        targeted
          .filter(([id]) => id === lessonId)
          .flatMap(([, targets]) => targets.map((kind) => kind)),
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
