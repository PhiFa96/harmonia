import { describe, expect, it } from 'vitest';
import { createLessonSession, itemVariantKey } from '@harmonia/exercises';
import { catalogue } from './authoring.ts';
import { resolveLesson } from './catalogue.ts';
import { microphoneExercise } from './release-scope.ts';

/** M5 N-M (ADR 0089): Die Stufen 3–4 haben außer der Chor-Einheit keine Mikrofonaufgaben mehr. */
const CHANGED = ['aural.l3.dictation.lesson3', 'aural.l4.preparation.lesson3'] as const;

function levelOf(unitId: string) {
  const unit = catalogue.units.find((entry) => entry.id === unitId);
  return catalogue.levels.find((entry) => entry.id === unit?.levelId)?.number;
}

describe('M5 N-M: Mikrofonaufgaben in den Stufen 3–4', () => {
  it('kommen nur noch in der Chor-Einheit vor', () => {
    const found = catalogue.lessons.flatMap((lesson) => {
      const level = levelOf(lesson.unitId);
      if (level !== 3 && level !== 4) return [];
      return catalogue.exerciseSets
        .filter((set) => lesson.exerciseSetIds.includes(set.id))
        .flatMap((set) => set.exercises)
        .filter((entry) => microphoneExercise(entry.spec.type))
        .map(() => lesson.unitId);
    });
    expect(found.length).toBeGreaterThan(0);
    expect(new Set(found)).toEqual(new Set(['aural.l4.choir']));
  });

  it.each(CHANGED)('%s: zwölf Aufgaben, ohne Doppelte über 64 Seeds', (id) => {
    const lesson = resolveLesson(catalogue, id);
    if (!lesson) throw new Error('Lektion fehlt');
    expect(lesson.distinctTasks).toBe(true);
    expect(lesson.exercises).toHaveLength(12);
    for (let seed = 1; seed <= 64; seed++) {
      const items = createLessonSession(lesson, seed).initial.items;
      expect(items.some((item) => microphoneExercise(item.type))).toBe(false);
      expect(new Set(items.map(itemVariantKey)).size).toBe(items.length);
    }
  });
});
