import { describe, expect, it } from 'vitest';
import { createLessonSession, expectedAnswer } from '@harmonia/exercises';
import { catalogue } from './authoring.ts';
import { EXAM_TEMPLATES } from './exam-templates.ts';
import { lessonPlan } from './lesson-flow.ts';

/** M5 N-D4 (Stufe 4): Anwendungsaufgaben statt reiner Begriffsfragen. */
const levelFour = new Set(
  catalogue.levels.filter((level) => level.number === 4).map((level) => level.id),
);
const units = new Set(
  catalogue.units.filter((unit) => levelFour.has(unit.levelId)).map((unit) => unit.id),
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
  'notation.l4.multivoice.lesson1': 'simultaneous-note',
  'chords.l4.extensions.lesson1': 'chord-extension',
  'harmony.l4.applied.lesson1': 'secondary-dominant',
  'harmony.l4.applied.lesson2': 'common-chord',
  'satz.l4.voice-leading.lesson1': 'common-tone',
  'forms.l4.sonata.lesson1': 'sonata-key-plan',
  'forms.l4.sonata.lesson2': 'sonata-section',
  'analysis.l4.score.lesson1': 'motif-relation',
  'analysis.l4.score.lesson2': 'period-ending',
  'acoustics.l4.tuning.lesson1': 'partial-interval',
  'acoustics.l4.tuning.lesson2': 'tuning-frequency',
};

describe('M5 N-D4: Aufgabendeckung der Stufe 4', () => {
  it.each(Object.entries(APPLICATION))('%s enthält die Anwendungsquelle %s', (lessonId, topic) => {
    expect(topics(lessonId)).toContain(topic);
  });

  it('Phrasen und Harmonik verbinden enthält auch Kadenzaufgaben', () => {
    expect(specs('analysis.l4.score.lesson2').map((entry) => entry.spec.type)).toContain(
      'CADENCE_IDENTIFY',
    );
  });

  it('keine Lektion stellt mehr als sechs Begriffsfragen mit nur zwei Zielen', () => {
    // Tonumfang und Register: Ohne Instrumentenklang gibt es noch keine Anwendungsform; das Ziel
    // ist auf „erklären“ abgeschwächt, die Lektion bleibt offen für N-B/G.
    const open = new Set(['instruments.l4.orchestration.lesson1']);
    for (const lesson of lessons.filter((value) => !open.has(value.id))) {
      const twoTargets = specs(lesson.id)
        .filter(
          (entry) => entry.spec.type === 'KNOWLEDGE_MC' && entry.spec.params.targets?.length === 2,
        )
        .reduce((sum, entry) => sum + entry.count, 0);
      expect(twoTargets, lesson.id).toBeLessThanOrEqual(6);
    }
  });

  it('Prüfungsvorlagen behalten die Aufgabenart ihrer Verweise', () => {
    // Die neuen Quellen stehen hinter den bisherigen Einträgen bzw. die Zwischendominanten vor
    // der Stufenanalyse, damit `sourceIndex` weiter auf dieselbe Aufgabenart zeigt.
    const expected: Readonly<Record<string, string>> = {
      'notation.l4.multivoice.lesson1:0': 'KNOWLEDGE_MC',
      'harmony.l4.applied.lesson1:4': 'FUNCTION_ANALYSIS',
      'forms.l4.sonata.lesson1:0': 'KNOWLEDGE_MC',
      'analysis.l4.score.lesson1:0': 'KNOWLEDGE_MC',
    };
    for (const template of EXAM_TEMPLATES)
      for (const question of template.questions) {
        const type = expected[`${question.lessonId}:${String(question.sourceIndex)}`];
        if (!type) continue;
        const flat = specs(question.lessonId).flatMap((entry) =>
          Array.from({ length: entry.count }, () => entry.spec.type),
        );
        expect(flat[question.sourceIndex], question.lessonId).toBe(type);
      }
  });

  it(
    'erzeugt für alle Lektionen der Stufe 4 über 16 Seeds gültige Durchgänge mit wertbaren Antworten',
    { timeout: 60_000 },
    () => {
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

  it('hebt genau die geänderten Lektionen auf Version 45', () => {
    // Spätere Pakete (ab N-BG3, Version 46) dürfen einzelne Lektionen weiter anheben.
    for (const lesson of lessons)
      if (lesson.contentVersion >= 46) continue;
      else if (lesson.id in APPLICATION) expect(lesson.contentVersion, lesson.id).toBe(45);
      else expect(lesson.contentVersion, lesson.id).toBeLessThan(45);
    expect(catalogue.contentVersion).toBeGreaterThanOrEqual(45);
  });

  it('schwächt die vier Ziele ohne Anwendungsform auf Version 45 ab', () => {
    for (const id of [
      'forms.l4.sonata.s3',
      'analysis.l4.score.s3',
      'instruments.l4.orchestration.s1',
      'instruments.l4.orchestration.s2',
    ])
      expect(catalogue.skills.find((skill) => skill.id === id)?.contentVersion, id).toBe(45);
  });
});
