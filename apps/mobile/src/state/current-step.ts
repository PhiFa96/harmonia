import type { PathUnit } from '@harmonia/content';

export interface CurrentStep {
  readonly unitId: string;
  readonly lessonId: string;
}

/**
 * Wo es im Lernpfad weitergeht: in der angefangenen Einheit, sonst in der ersten offenen. Durch die
 * Einstufung geöffnete Einheiten sind freiwillig und deshalb nie der nächste Schritt.
 */
export function currentStep(path: readonly PathUnit[]): CurrentStep | null {
  const open = path.filter((unit) => unit.lessons.some((lesson) => lesson.status === 'open'));
  const unit = open.find((candidate) => candidate.completed > 0) ?? open[0];
  const lesson = unit?.lessons.find((candidate) => candidate.status === 'open');
  return unit && lesson ? { unitId: unit.id, lessonId: lesson.id } : null;
}
