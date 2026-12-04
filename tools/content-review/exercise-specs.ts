import type {
  ContentCatalogue,
  ContentRecord,
} from '../../packages/content/src/catalogue-schema.ts';
import {
  createRng,
  generateExercise,
  lessonReviewItem,
} from '../../packages/exercises/src/index.ts';
import type { ExerciseSpec } from '../../packages/exercises/src/index.ts';

export const SAMPLE_SEEDS = Array.from({ length: 64 }, (_, index) => index + 1);

export function authoredSpecs(catalogue: ContentCatalogue, record: ContentRecord) {
  const sets =
    'exerciseSetIds' in record
      ? record.exerciseSetIds.map((id) => {
          const set = catalogue.exerciseSets.find((entry) => entry.id === id);
          if (!set) throw new Error(`${record.id}: Übungssatz ${id} fehlt`);
          return set;
        })
      : 'exercises' in record
        ? [record]
        : [];
  return sets.flatMap((set) =>
    set.exercises.map(({ spec, count }, index) => ({ setId: set.id, index, spec, count })),
  );
}

export function seedItems(spec: ExerciseSpec, seed: number, generate = generateExercise) {
  const initial = generate(spec, createRng(seed));
  try {
    const retry = lessonReviewItem(
      { id: 'm5.fingerprint', contentVersion: 1, exercises: [spec] },
      seed,
      0,
    );
    return { initial, retry };
  } catch (error) {
    if (
      !(error instanceof RangeError) ||
      error.message !== 'Die Parameter müssen mindestens zwei Aufgabenvarianten erlauben'
    )
      throw error;
    return { initial, retry: { unavailable: error.message } };
  }
}
