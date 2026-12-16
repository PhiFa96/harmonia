import { describe, expect, it } from 'vitest';
import { createLessonSession, expectedAnswer } from '@harmonia/exercises';
import { catalogue } from './authoring.ts';
import { lessonPlan } from './lesson-flow.ts';

/** M5 N-D3 (Stufe 3): Anwendungsaufgaben statt reiner Begriffsfragen, Septakkorde in Grundstellung. */
const levelThree = new Set(
  catalogue.levels.filter((level) => level.number === 3).map((level) => level.id),
);
const units = new Set(
  catalogue.units.filter((unit) => levelThree.has(unit.levelId)).map((unit) => unit.id),
);
const lessons = catalogue.lessons.filter((lesson) => units.has(lesson.unitId));
const specs = (lessonId: string) =>
  (catalogue.lessons.find((lesson) => lesson.id === lessonId)?.exerciseSetIds ?? []).flatMap(
    (id) => catalogue.exerciseSets.find((set) => set.id === id)?.exercises ?? [],
  );
const topics = (lessonId: string) =>
  specs(lessonId).flatMap((entry) =>
    entry.spec.type === 'CONTEXT_CHOICE' ? entry.spec.params.topics : [],
  );

const APPLICATION: Readonly<Record<string, string>> = {
  'scales.l3.modes.lesson1': 'mode-identify',
  'scales.l3.modes.lesson2': 'mode-identify',
  'scales.l3.modes.lesson3': 'mode-identify',
  'harmony.l3.modulation.lesson1': 'common-chord',
  'harmony.l3.modulation.lesson2': 'common-chord',
  'harmony.l3.modulation.lesson3': 'leading-tone-target',
  'forms.l3.phrases.lesson1': 'motif-relation',
  'forms.l3.phrases.lesson2': 'motif-relation',
  'forms.l3.phrases.lesson3': 'period-ending',
  'forms.l3.designs.lesson1': 'form-return',
  'history.l3.methods.lesson1': 'edition-evidence',
  'jazzpop.l3.harmony.lesson1': 'lead-sheet-symbol',
};

describe('M5 N-D3: Aufgabendeckung der Stufe 3', () => {
  it.each(Object.entries(APPLICATION))('%s enthält die Anwendungsquelle %s', (lessonId, topic) => {
    expect(topics(lessonId)).toContain(topic);
  });

  it('keine Lektion stellt mehr als sechs Begriffsfragen mit nur zwei Zielen', () => {
    // Ohne Instrumentenklang bzw. ohne Vorgriff auf die B-Transposition (Lektion 2) gibt es
    // für diese beiden Lektionen noch keine Anwendungsform; sie bleiben offen für N-B/G.
    const open = new Set(['instruments.l3.families.lesson1', 'instruments.l3.scores.lesson1']);
    for (const lesson of lessons.filter((value) => !open.has(value.id))) {
      const twoTargets = specs(lesson.id)
        .filter(
          (entry) => entry.spec.type === 'KNOWLEDGE_MC' && entry.spec.params.targets?.length === 2,
        )
        .reduce((sum, entry) => sum + entry.count, 0);
      expect(twoTargets, lesson.id).toBeLessThanOrEqual(6);
    }
  });

  it('G-04: Septakkorde der Stufe 3 erscheinen nur in Grundstellung', () => {
    for (const lesson of lessons)
      for (const { spec } of specs(lesson.id))
        if (
          (spec.type === 'CHORD_IDENTIFY' || spec.type === 'CHORD_BUILD') &&
          spec.params.types.some((type) => type.endsWith('7'))
        )
          expect(spec.params.inversions, lesson.id).toEqual([0]);
  });

  it('Modusfragen bieten in Lektion 1 nur die eingeführten Modi an', () => {
    for (let seed = 1; seed <= 32; seed++) {
      const plan = lessonPlan(catalogue, 'scales.l3.modes.lesson1');
      if (!plan) throw new Error('Plan fehlt');
      for (const item of createLessonSession(plan, seed).initial.items)
        if (item.type === 'CONTEXT_CHOICE' && item.topic === 'mode-identify')
          expect([...item.choices].sort()).toEqual(['mode:aeolian', 'mode:ionian']);
    }
  });

  it(
    'erzeugt für alle 36 Lektionen über 16 Seeds gültige Durchgänge mit wertbaren Antworten',
    { timeout: 60_000 },
    () => {
      expect(lessons).toHaveLength(36);
      for (const lesson of lessons) {
        const plan = lessonPlan(catalogue, lesson.id);
        if (!plan) throw new Error(lesson.id);
        expect(plan.contentVersion).toBe(lesson.contentVersion);
        for (let seed = 1; seed <= 16; seed++)
          for (const item of createLessonSession(plan, seed).initial.items)
            expect(expectedAnswer(item).length).toBeGreaterThan(0);
      }
    },
  );

  it('hebt genau die geänderten Lektionen auf Version 44', () => {
    const changed = new Set([
      ...Object.keys(APPLICATION),
      'chords.l3.sevenths.lesson1',
      'chords.l3.sevenths.lesson2',
      'chords.l3.sevenths.lesson3',
      'jazzpop.l3.harmony.lesson2',
      'jazzpop.l3.harmony.lesson3',
      'scales.l3.modes.lesson2',
      'scales.l3.modes.lesson3',
    ]);
    // Spätere Pakete (ab N-BG3, Version 46) dürfen einzelne Lektionen weiter anheben.
    for (const lesson of lessons)
      if (lesson.contentVersion < 46)
        expect(lesson.contentVersion, lesson.id).toBe(changed.has(lesson.id) ? 44 : 42);
  });
});
