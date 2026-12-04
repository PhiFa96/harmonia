import { describe, expect, it } from 'vitest';
import { catalogue } from './authoring.ts';
import { learningPath } from './learning-path.ts';
import { lessonPlan, restoreLessonDraft } from './lesson-flow.ts';
import {
  placementBankForKey,
  placementFirstLesson,
  placementRecommendations,
  ratingPlacementBank,
} from './placement.ts';
import type { LessonProgress } from './learning-evidence.ts';

const aural = 'aural.l1.pitch-intervals';
const qualities = 'intervals.l1.first-qualities';
const dependencies = [
  'aural.pitch-direction',
  'interval.thirds',
  'interval.perfect-fourth-fifth-octave',
];

describe('M5-K1: Voraussetzungen der ersten Hörintervalle', () => {
  it('verwendet nur die direkten Voraussetzungen und bildet keinen Zyklus', () => {
    const graph = new Map(catalogue.skills.map((skill) => [skill.id, skill.prerequisites]));
    function ancestors(id: string, stack: readonly string[] = []): Set<string> {
      expect(stack).not.toContain(id);
      return new Set(
        (graph.get(id) ?? []).flatMap((parent) => [parent, ...ancestors(parent, [...stack, id])]),
      );
    }
    const skill = 'aural.third-fourth-fifth';
    expect(graph.get(skill)).toEqual(dependencies);
    const reachable = ancestors(skill);
    expect(reachable).toContain('interval.semitone-distance');
    expect(reachable).toContain('interval.generic-size');
    for (const id of dependencies)
      expect(dependencies.some((other) => other !== id && ancestors(other).has(id))).toBe(false);
  });

  it('startet einen aktiven Durchgang mit der überarbeiteten Lektionsquelle neu', () => {
    const lessonId = 'fundament.reading-and-listening.1';
    const oldDraft = {
      schemaVersion: 1,
      id: 'm5-k1-old-draft',
      lessonId,
      contentVersion: 1,
      planKey: JSON.stringify(['flow:1', lessonId, 1, []]),
      seed: 'm5-k1',
      startedAt: 1000,
      finishedAt: null,
      timeZone: 'Europe/Berlin',
      introCard: 0,
      started: true,
      actions: [],
      answer: null,
    };
    expect(() => restoreLessonDraft(catalogue, oldDraft)).toThrow('Lektionsinhalt wurde geändert');
    const plan = lessonPlan(catalogue, lessonId);
    if (!plan) throw new Error('Lektionsquelle fehlt');
    expect(plan.exerciseSources.map((source) => source.contentVersion)).toEqual(Array(10).fill(34));
    const restored = restoreLessonDraft(catalogue, {
      ...oldDraft,
      contentVersion: plan.contentVersion,
      planKey: plan.planKey,
    });
    expect(restored.session?.lesson.contentVersion).toBe(34);
  });

  it('öffnet die Gehörbildung nach den Intervallqualitäten und dann in Lektionsreihenfolge', () => {
    const path = learningPath(catalogue, []);
    expect(path.findIndex((unit) => unit.id === qualities)).toBeLessThan(
      path.findIndex((unit) => unit.id === aural),
    );
    expect(path.find((unit) => unit.id === aural)).toMatchObject({
      status: 'locked',
      prerequisiteUnitIds: [qualities],
    });

    const qualityIndex = path.findIndex((unit) => unit.id === qualities);
    const previous = new Set(path.slice(0, qualityIndex + 1).map((unit) => unit.id));
    const passed: LessonProgress[] = catalogue.lessons
      .filter((lesson) => previous.has(lesson.unitId))
      .map((lesson) => ({
        lessonId: lesson.id,
        contentVersion: lesson.contentVersion,
        passed: true,
        eligibleCorrect: 10,
        total: 10,
      }));
    const filtered = passed.filter((p) => p.lessonId !== `${qualities}.perfect`);
    expect(learningPath(catalogue, filtered).find((unit) => unit.id === aural)?.status).toBe(
      'locked',
    );
    expect(
      learningPath(catalogue, passed)
        .find((unit) => unit.id === aural)
        ?.lessons.map((lesson) => [lesson.id, lesson.status]),
    ).toEqual([
      [`${aural}.direction`, 'open'],
      [`${aural}.melodies`, 'locked'],
      [`${aural}.intervals`, 'locked'],
    ]);
  });

  it('meldet die fehlende Qualitätseinheit bei einer Einstufung für Gehörbildung', () => {
    const bank = ratingPlacementBank(catalogue);
    const estimate = {
      areaId: 'area.aural',
      confirmedTier: 0,
      answered: 3,
      independent: 3,
      correct: 2,
      assisted: 0,
      skipped: 0,
      uncertain: false,
    };
    const recommendations = placementRecommendations(catalogue, bank, [estimate], true);
    const recommendation = recommendations.find((entry) => entry.areaId === estimate.areaId);
    expect(recommendation?.unitId).toBe(aural);
    expect(recommendation?.prerequisiteUnitIds).toContain(qualities);
    const path = learningPath(catalogue, []);
    expect(path.find((unit) => unit.id === aural)?.status).toBe('locked');
    const first = placementFirstLesson(catalogue, recommendations);
    expect(first).not.toBe(recommendation?.lessonId);
    expect(path.flatMap((unit) => unit.lessons).find((lesson) => lesson.id === first)?.status).toBe(
      'open',
    );
    const next = placementRecommendations(
      catalogue,
      bank,
      [{ ...estimate, confirmedTier: 1 }],
      true,
    ).find((entry) => entry.areaId === estimate.areaId);
    expect(next?.prerequisiteUnitIds).toContain(aural);
    expect(next?.testedUnitIds).not.toContain(aural);
    const oldBank = ratingPlacementBank({ ...catalogue, contentVersion: 33 });
    expect(placementBankForKey(catalogue, oldBank.key)).toBeUndefined();
  });
});
