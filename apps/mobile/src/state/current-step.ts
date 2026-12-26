import type { PathUnit } from '@harmonia/content';
import { isPracticeLesson, nextLesson } from '@harmonia/content';
import type { StoredLearningEvent } from '../storage/learning-repository.ts';

/** Zuletzt abgeschlossene Kurslektion; Wiederholungen und Schwächentraining zählen nicht. */
export function lastLessonId(
  rows: readonly Pick<StoredLearningEvent, 'event'>[],
): string | undefined {
  let last: { readonly id: string; readonly at: number } | undefined;
  for (const { event } of rows)
    if (
      event.kind === 'lesson' &&
      !isPracticeLesson(event.lessonId) &&
      (last === undefined || event.finishedAt > last.at)
    )
      last = { id: event.lessonId, at: event.finishedAt };
  return last?.id;
}

export interface CurrentStep {
  readonly unitId: string;
  readonly lessonId: string;
}

/** Wo es im Lernpfad weitergeht: dieselbe Lektion, die „Heute lernen“ vorschlägt (ADR 0094). */
export function currentStep(path: readonly PathUnit[], lastId?: string): CurrentStep | null {
  const next = nextLesson(path, lastId);
  const unit = path.find((candidate) => candidate.lessons.some(({ id }) => id === next?.id));
  return next && unit ? { unitId: unit.id, lessonId: next.id } : null;
}
