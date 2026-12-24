import type { LessonSession } from '@harmonia/exercises';
import type { ContentCatalogue } from './catalogue-schema.ts';
import { PASS_PERCENT } from './learning-evidence.ts';
import type { PathLesson, PathUnit } from './learning-path.ts';
import type { LessonDraft, lessonPlan } from './lesson-flow.ts';
import {
  isPracticeLesson,
  practiceSourceLessons,
  REVIEW_LESSON_ID,
  WEAKNESS_LESSON_ID,
} from './lesson-flow.ts';
import { reviewCardKey } from './review.ts';
import type { ReviewCard, ReviewState } from './review.ts';

/**
 * Der nächste sinnvolle Lernschritt (ADR 0094). Alles hier ist aus vorhandenen Nachweisen
 * abgeleitet: keine eigene Speicherung, keine Freischaltung und keine Änderung an der Wertung.
 */

/** Zuerst die Einheit der letzten Lektion zu Ende führen, danach die erste offene im Lernweg. */
export function nextLesson(path: readonly PathUnit[], lastId?: string): PathLesson | undefined {
  const open = (unit: PathUnit | undefined) =>
    unit?.lessons.find((lesson) => lesson.status === 'open');
  const current = path.find((unit) => unit.lessons.some((lesson) => lesson.id === lastId));
  return open(current) ?? path.map(open).find((lesson) => lesson !== undefined);
}

export type SkillStanding = 'secure' | 'growing' | 'practise';
export interface SkillResult {
  /** Fähigkeiten, die genau dieselben Aufgaben geprüft haben, stehen gemeinsam. */
  readonly skillIds: readonly string[];
  readonly correct: number;
  readonly total: number;
  /** Kam in diesem Durchgang nur als Wiederholung vor. */
  readonly repeated: boolean;
  readonly standing: SkillStanding;
}
/** Unter drei Aufgaben ist ein Ergebnis zu dünn für „sitzt“. */
const SECURE_MINIMUM = 3;
/**
 * Ergebnis der Erstversuche je Fähigkeit. Wie bei der Bestehensregel zählen Antworten nach dem
 * Lösungshinweis nicht als richtig; übersprungene Aufgaben sagen nichts über das Können.
 */
export function skillResults(
  plan: Pick<NonNullable<ReturnType<typeof lessonPlan>>, 'exerciseSources' | 'repetitionIndices'>,
  session: LessonSession,
): SkillResult[] {
  const records = new Map<string, number[]>();
  session.initial.records.forEach((record, position) => {
    for (const id of plan.exerciseSources[record.index]?.skillIds ?? [])
      records.set(id, [...(records.get(id) ?? []), position]);
  });
  const groups = new Map<string, { skillIds: string[]; positions: readonly number[] }>();
  for (const [id, positions] of records) {
    const group = groups.get(positions.join());
    if (group) group.skillIds.push(id);
    else groups.set(positions.join(), { skillIds: [id], positions });
  }
  return [...groups.values()].map(({ skillIds, positions }) => {
    const answered = positions.flatMap((position) => session.initial.records[position] ?? []);
    const total = answered.length;
    const correct = answered.filter(
      (record) => record.result.correct && record.hintLevel < 3,
    ).length;
    return {
      skillIds,
      correct,
      total,
      repeated: answered.every((record) => plan.repetitionIndices.includes(record.index)),
      standing:
        total >= SECURE_MINIMUM && correct * 100 >= total * PASS_PERCENT
          ? 'secure'
          : correct * 2 >= total
            ? 'growing'
            : 'practise',
    };
  });
}

/**
 * Fällig aus früheren Tagen. Frisch gelernter Stoff wird technisch nach Minuten fällig; ihn am
 * selben Tag als Auffrischung vorzuschlagen, nähme den Abstand weg, der das Behalten stützt.
 */
export function dueFromEarlierDays(
  catalogue: ContentCatalogue,
  state: ReviewState,
  due: {
    readonly skills: readonly { readonly id: string }[];
    readonly cards: readonly { readonly id: string; readonly contentVersion: number }[];
  },
  startOfDay: number,
): number {
  const earlier = (card: ReviewCard | undefined) =>
    card !== undefined && (card.last_review ?? card.due) < startOfDay;
  return (
    due.skills.filter((skill) => earlier(state.skills[skill.id])).length +
    due.cards.filter((card) => earlier(state.cards[reviewCardKey(card.id, card.contentVersion)]))
      .length
  );
}

/** Ein unlesbarer älterer Übungsplan darf die Startseite nicht verhindern. */
function reachablePractice(planKey: string, reached: ReadonlyMap<string, PathLesson>): boolean {
  try {
    return practiceSourceLessons(planKey).every((id) => reached.has(id));
  } catch {
    return false;
  }
}

export type TodayStep =
  | { readonly kind: 'resume'; readonly lessonId: string }
  | { readonly kind: 'review'; readonly count: number }
  | {
      readonly kind: 'lesson';
      readonly lesson: PathLesson;
      readonly reason: 'first' | 'retry' | 'continue' | 'new';
    }
  | { readonly kind: 'weakness' };
/** Höchstens drei Schritte, in der Reihenfolge, in der sie sinnvoll sind. */
export function todayPlan(input: {
  readonly path: readonly PathUnit[];
  readonly drafts: Readonly<Record<string, LessonDraft>>;
  /** Fällige Themen aus früheren Tagen, siehe `dueFromEarlierDays`. */
  readonly due: number;
  readonly weakness: boolean;
  /** Zuletzt abgeschlossene Kurslektion. */
  readonly lastLessonId?: string | undefined;
}): TodayStep[] {
  const lessons = input.path.flatMap((unit) => unit.lessons);
  const reached = new Map(
    lessons.filter((lesson) => lesson.status !== 'locked').map((lesson) => [lesson.id, lesson]),
  );
  const draft = Object.values(input.drafts)
    .filter(
      (value) =>
        value.finishedAt === null &&
        (value.started || value.introCard > 0) &&
        (isPracticeLesson(value.lessonId)
          ? reachablePractice(value.planKey, reached)
          : reached.get(value.lessonId)?.contentVersion === value.contentVersion),
    )
    .sort((a, b) => b.startedAt - a.startedAt)[0];
  const steps: TodayStep[] = [];
  if (draft) steps.push({ kind: 'resume', lessonId: draft.lessonId });
  if (input.due > 0 && draft?.lessonId !== REVIEW_LESSON_ID)
    steps.push({ kind: 'review', count: input.due });
  const next = nextLesson(input.path, input.lastLessonId);
  if (next && next.id !== draft?.lessonId) {
    const sameUnit = input.path.some(
      (unit) =>
        unit.lessons.some((lesson) => lesson.id === next.id) &&
        unit.lessons.some((lesson) => lesson.id === input.lastLessonId),
    );
    const untouched = lessons.every(
      (lesson) => lesson.status !== 'completed' && lesson.status !== 'tested',
    );
    steps.push({
      kind: 'lesson',
      lesson: next,
      reason:
        next.id === input.lastLessonId
          ? 'retry'
          : sameUnit
            ? 'continue'
            : untouched
              ? 'first'
              : 'new',
    });
  }
  if (input.weakness && draft?.lessonId !== WEAKNESS_LESSON_ID) steps.push({ kind: 'weakness' });
  return steps.slice(0, 3);
}
