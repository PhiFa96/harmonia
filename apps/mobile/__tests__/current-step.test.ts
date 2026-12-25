import type { PathUnit } from '@harmonia/content';
import { WEAKNESS_LESSON_ID, learningPath, nextLesson } from '@harmonia/content';
import { catalogue } from '@harmonia/content/catalogue';

import { currentStep, lastLessonId } from '@/state/current-step';
import type { StoredLearningEvent } from '@/storage/learning-repository';

const lesson = (lessonId: string, finishedAt: number) =>
  ({ event: { kind: 'lesson', lessonId, finishedAt } }) as unknown as StoredLearningEvent;

describe('Aktueller Lernschritt', () => {
  it('die zuletzt beendete Lektion zählt, nicht die Reihenfolge der Einträge', () => {
    expect(lastLessonId([lesson('b', 200), lesson('a', 100)])).toBe('b');
    expect(lastLessonId([])).toBeUndefined();
  });

  it('Schwächentraining und andere Ereignisse zählen nicht als Lektion', () => {
    const other = { event: { kind: 'review', finishedAt: 900 } } as unknown as StoredLearningEvent;
    expect(lastLessonId([lesson('a', 100), lesson(WEAKNESS_LESSON_ID, 300), other])).toBe('a');
  });

  it('zeigt dieselbe Lektion wie „Heute lernen“ und die Einheit, in der sie steht', () => {
    const path = learningPath(catalogue, []);
    const step = currentStep(path);
    expect(step?.lessonId).toBe(nextLesson(path)?.id);
    const unit = path.find((candidate) => candidate.id === step?.unitId);
    expect(unit?.lessons.some(({ id }) => id === step?.lessonId)).toBe(true);
  });

  it('ohne offene Lektion gibt es keinen nächsten Schritt', () => {
    const path = learningPath(catalogue, []).map((unit): PathUnit => ({
      ...unit,
      lessons: unit.lessons.map((entry) => ({ ...entry, status: 'completed' })),
    }));
    expect(currentStep(path)).toBeNull();
  });
});
