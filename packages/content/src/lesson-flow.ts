import { timeZoneSchema } from './calendar.ts';
export { timeZoneSchema } from './calendar.ts';
import { z } from 'zod';
import { resolveLesson, lessonExerciseSources } from './catalogue.ts';
import type { ContentCatalogue } from './catalogue-schema.ts';
import type { LessonContent } from './schema.ts';
import {
  answerLesson,
  createLessonSession,
  nextLessonExercise,
  revealLessonHint,
  skipLessonAural,
  skipLessonVoice,
  startLessonReview,
  adaptiveOrder,
  candidateProbability,
  ratingBucket,
} from '@harmonia/exercises';
import type { LessonSession, RatingSnapshot } from '@harmonia/exercises';

export const WEAKNESS_LESSON_ID = 'practice.weakness';
export const REVIEW_LESSON_ID = 'practice.review';
export const isPracticeLesson = (id: string) =>
  id === WEAKNESS_LESSON_ID || id === REVIEW_LESSON_ID;

function repetitionSources(catalogue: ContentCatalogue, id: string) {
  const record = catalogue.lessons.find((l) => l.id === id);
  if (!record) return [];
  const prerequisites = new Set<string>();
  const visit = (skillId: string) => {
    for (const prior of catalogue.skills.find((s) => s.id === skillId)?.prerequisites ?? []) {
      if (prerequisites.has(prior)) continue;
      prerequisites.add(prior);
      visit(prior);
    }
  };
  record.skillIds.forEach(visit);
  const siblings = catalogue.lessons.filter((l) => l.unitId === record.unitId);
  // Independent choices must not import another, potentially unopened alternative as repetition.
  const independent =
    catalogue.units.find((unit) => unit.id === record.unitId)?.lessonOrder === 'independent';
  const earlier = independent
    ? []
    : siblings.slice(
        0,
        siblings.findIndex((l) => l.id === id),
      );
  return catalogue.lessons.filter(
    (l) => l.id !== id && (earlier.includes(l) || l.skillIds.every((s) => prerequisites.has(s))),
  );
}

/**
 * Planformate seit ADR 0091. Ihre Durchgänge verteilen die Aufgaben (`spreadTasks`); die früheren
 * Formate `flow:1`, `flow:2`, `weak:1` und `review:1` bleiben mit ihrer alten Ziehung abspielbar.
 */
const FIXED_FLOW = 'flow:3';
const ADAPTIVE_FLOW = 'flow:4';
const LEGACY_FIXED_FLOW = 'flow:1';
export function isAdaptivePlanKey(key: string): boolean {
  return key.startsWith('["flow:2"') || key.startsWith(`["${ADAPTIVE_FLOW}"`);
}
/** Wiederholung ausschließlich aus früheren Lektionen und der Voraussetzungshülle. Feste Altpläne bleiben reproduzierbar. */
function fixedLessonPlan(
  catalogue: ContentCatalogue,
  id: string,
  format: typeof FIXED_FLOW | typeof LEGACY_FIXED_FLOW = FIXED_FLOW,
) {
  const content = resolveLesson(catalogue, id);
  const record = catalogue.lessons.find((l) => l.id === id);
  if (!content || !record) return undefined;
  const origins = lessonExerciseSources(catalogue, id);
  if (!origins) throw new Error('Aufgabenherkunft fehlt');
  const sources = repetitionSources(catalogue, id);
  const count = Math.max(
    0,
    Math.min(
      15 - content.exercises.length,
      sources.length ? 2 + Math.floor(sources.length / 3) : 0,
      5,
    ),
  );
  const repeats = Array.from({ length: count }, (_, i) => {
    const source = sources[sources.length - 1 - (i % sources.length)];
    if (!source) throw new Error('Wiederholungsquelle fehlt');
    const lesson = resolveLesson(catalogue, source.id);
    const index = i % (lesson?.exercises.length ?? 1);
    const spec = lesson?.exercises[index];
    if (!spec) throw new Error('Wiederholungsaufgabe fehlt');
    const origin = lessonExerciseSources(catalogue, source.id)?.[index];
    if (!origin) throw new Error('Wiederholungsherkunft fehlt');
    return { source, index, spec, origin };
  });
  const exercises: LessonContent['exercises'][number][] = [];
  const repetitionIndices: number[] = [];
  const exerciseSources: typeof origins = [];
  let repeat = 0;
  content.exercises.forEach((spec, index) => {
    exercises.push(spec);
    const origin = origins[index];
    if (!origin) throw new Error('Aufgabenherkunft fehlt');
    exerciseSources.push(origin);
    if (
      repeat < repeats.length &&
      index + 1 >= Math.ceil(((repeat + 1) * content.exercises.length) / (count + 1))
    ) {
      const entry = repeats[repeat++];
      if (entry) {
        repetitionIndices.push(exercises.length);
        exercises.push(entry.spec);
        exerciseSources.push(entry.origin);
      }
    }
  });
  // New choir versions include every advertised repetition. Preserve historical plans elsewhere.
  if (content.minimumChoirCorrect)
    for (const entry of repeats.slice(repeat)) {
      repetitionIndices.push(exercises.length);
      exercises.push(entry.spec);
      exerciseSources.push(entry.origin);
    }
  const planKey = JSON.stringify([
    format,
    content.id,
    content.contentVersion,
    repeats.map((r) => [r.source.id, r.source.contentVersion, r.index]),
  ]);
  return {
    ...content,
    ...(format === FIXED_FLOW ? { spreadTasks: true as const } : {}),
    exercises,
    planKey,
    repetitionIndices,
    newCount: content.exercises.length,
    repetitionCount: count,
    exerciseSources,
  };
}

const referenceSchema = z.tuple([
  z.string().min(1).max(128),
  z.number().int().positive(),
  z.number().int().min(0).max(199),
]);
type Reference = z.infer<typeof referenceSchema>;
function candidates(catalogue: ContentCatalogue, ids: readonly string[]) {
  return ids.flatMap((id) => {
    const lesson = catalogue.lessons.find((l) => l.id === id);
    if (!lesson) return [];
    return (lessonExerciseSources(catalogue, id) ?? []).map((origin, index) => ({
      ...origin,
      bucketId: ratingBucket(origin.spec, origin.contentVersion),
      ref: [id, lesson.contentVersion, index] as Reference,
    }));
  });
}
function dereference(catalogue: ContentCatalogue, ref: Reference) {
  const lesson = catalogue.lessons.find((l) => l.id === ref[0]);
  const origin = lessonExerciseSources(catalogue, ref[0])?.[ref[2]];
  return lesson?.contentVersion === ref[1] && origin ? origin : undefined;
}
const adaptiveKeySchema = z.tuple([
  z.enum(['flow:2', ADAPTIVE_FLOW]),
  z.string(),
  z.number().int().positive(),
  z.array(z.number().int().min(0).max(199)).max(200),
  z.array(referenceSchema).max(5),
]);
const weaknessKeySchema = z.tuple([
  z.enum(['weak:1', 'weak:2']),
  z.number().int().positive(),
  z.array(referenceSchema).length(10),
]);
const reviewKeySchema = z.tuple([
  z.enum(['review:1', 'review:2']),
  z.number().int().positive(),
  z.array(referenceSchema).min(1).max(10),
]);
export function practiceSourceLessons(key: string): string[] {
  const parsed = z.union([weaknessKeySchema, reviewKeySchema]).parse(JSON.parse(key) as unknown);
  return [...new Set(parsed[2].map((ref) => ref[0]))];
}
export function weaknessSourceLessons(key: string): string[] {
  return [...new Set(weaknessKeySchema.parse(JSON.parse(key) as unknown)[2].map((ref) => ref[0]))];
}
/** Only source references are persisted. Ratings never become evidence or permissions. */
export function lessonPlan(catalogue: ContentCatalogue, id: string, key?: string) {
  if (key === undefined) return fixedLessonPlan(catalogue, id);
  const fixed = fixedLessonPlan(catalogue, id);
  if (key === fixed?.planKey) return fixed;
  if (key.startsWith(`["${LEGACY_FIXED_FLOW}"`)) {
    const legacy = fixedLessonPlan(catalogue, id, LEGACY_FIXED_FLOW);
    return key === legacy?.planKey ? legacy : undefined;
  }
  if (key.length > 4096) return undefined;
  try {
    const input: unknown = JSON.parse(key);
    if (isPracticeLesson(id)) {
      const parsed = (id === REVIEW_LESSON_ID ? reviewKeySchema : weaknessKeySchema).parse(input);
      if (parsed[1] !== catalogue.contentVersion || JSON.stringify(parsed) !== key)
        return undefined;
      const origins = parsed[2].map((ref) => dereference(catalogue, ref));
      const first = resolveLesson(catalogue, parsed[2][0]?.[0] ?? '');
      if (!first || origins.some((source) => !source)) return undefined;
      const exerciseSources = origins.filter((source) => source !== undefined);
      return {
        ...first,
        ...(parsed[0].endsWith(':2') ? { spreadTasks: true as const } : {}),
        id,
        minimumChoirCorrect: undefined,
        contentVersion: catalogue.contentVersion,
        introduction: [],
        exercises: exerciseSources.map((source) => source.spec),
        exerciseSources,
        planKey: key,
        newCount: 0,
        repetitionCount: exerciseSources.length,
        repetitionIndices: Array.from({ length: exerciseSources.length }, (_, i) => i),
      };
    }
    const parsed = adaptiveKeySchema.parse(input);
    if (
      !fixed ||
      parsed[1] !== id ||
      parsed[2] !== fixed.contentVersion ||
      JSON.stringify(parsed) !== key ||
      parsed[3].length !== fixed.newCount ||
      new Set(parsed[3]).size !== fixed.newCount ||
      parsed[3].some((index) => index >= fixed.newCount) ||
      parsed[4].length !== fixed.repetitionCount
    )
      return undefined;
    const allowed = new Set(repetitionSources(catalogue, id).map((l) => l.id));
    if (parsed[4].some((ref) => !allowed.has(ref[0]))) return undefined;
    const original = lessonExerciseSources(catalogue, id);
    const repeats = parsed[4].map((ref) => dereference(catalogue, ref));
    if (!original || repeats.some((source) => !source)) return undefined;
    const exerciseSources: typeof original = [];
    const repetitionIndices: number[] = [];
    let repeat = 0;
    parsed[3].forEach((index, position) => {
      const source = original[index];
      if (!source) throw new Error('Missing authored source');
      exerciseSources.push(source);
      if (
        repeat < repeats.length &&
        position + 1 >= Math.ceil(((repeat + 1) * original.length) / (repeats.length + 1))
      ) {
        const next = repeats[repeat++];
        if (next) {
          repetitionIndices.push(exerciseSources.length);
          exerciseSources.push(next);
        }
      }
    });
    if (fixed.minimumChoirCorrect)
      for (const source of repeats.slice(repeat)) {
        if (!source) throw new Error('Missing repetition source');
        repetitionIndices.push(exerciseSources.length);
        exerciseSources.push(source);
      }
    return {
      ...fixed,
      spreadTasks: parsed[0] === ADAPTIVE_FLOW ? (true as const) : undefined,
      planKey: key,
      exerciseSources,
      repetitionIndices,
      exercises: exerciseSources.map((source) => source.spec),
    };
  } catch {
    return undefined;
  }
}

/** Spielraum um den Zielbereich 0,70–0,85, in dem der Abstand zur letzten Übung entscheidet. */
const ROTATION_RANGE = { min: 0.6, max: 0.95 } as const;
/**
 * Ohne Rotation gewinnt stets dieselbe Quelle, die dem Zielwert am nächsten liegt. Unter den
 * passenden Quellen kommt deshalb zuerst, was am längsten nicht geübt wurde. Aufgabenprofile, die
 * die Lektion selbst übt, stehen hinten. Bei Gleichstand bleibt die adaptive Reihenfolge.
 */
function rotateSuitable<T extends { bucketId: string; skillIds: readonly string[] }>(
  ordered: readonly T[],
  snapshot: RatingSnapshot,
  at: number,
  ownBuckets: ReadonlySet<string>,
): T[] {
  const rank = (candidate: T) => {
    if (ownBuckets.has(candidate.bucketId)) return 2;
    const p = candidateProbability(snapshot, candidate, at);
    return p !== null && p >= ROTATION_RANGE.min && p <= ROTATION_RANGE.max ? 0 : 1;
  };
  return ordered
    .map((candidate, index) => ({
      candidate,
      index,
      rank: rank(candidate),
      practisedAt: Object.hasOwn(snapshot.buckets, candidate.bucketId)
        ? (snapshot.buckets[candidate.bucketId]?.updatedAt ?? 0)
        : 0,
    }))
    .sort(
      (a, b) =>
        a.rank - b.rank || (a.rank === 0 ? a.practisedAt - b.practisedAt : 0) || a.index - b.index,
    )
    .map(({ candidate }) => candidate);
}

/** Freeze the selection at start: offline replay never depends on later global ratings. */
export function adaptiveLessonPlan(
  catalogue: ContentCatalogue,
  id: string,
  snapshot: RatingSnapshot,
  at: number,
) {
  const fixed = fixedLessonPlan(catalogue, id);
  if (!fixed || !Object.keys(snapshot.skills).length) return fixed;
  const authored = candidates(catalogue, [id]);
  const ordered = adaptiveOrder(authored, snapshot, at);
  const pool = rotateSuitable(
    adaptiveOrder(
      candidates(
        catalogue,
        repetitionSources(catalogue, id).map((l) => l.id),
      ),
      snapshot,
      at,
    ),
    snapshot,
    at,
    new Set(authored.map((source) => source.bucketId)),
  );
  // Beim Erststart sind die eigenen Fähigkeiten meist neu, die Wiederholungen stammen aber aus
  // bewertetem Stoff: Es genügt, wenn irgendeine eigene Aufgabe oder eine Wiederholungsaufgabe
  // bekannte Fähigkeiten hat. Unbekannte Pflichtaufgaben behalten ihre Reihenfolge (stabile Sortierung).
  if (![...authored, ...pool].some((source) => candidateProbability(snapshot, source, at) !== null))
    return fixed;
  // Distinct profiles before duplicate source positions; a lesson must not become five copies of one question.
  const profiles = new Set<string>();
  const diverse = pool.filter((candidate) => {
    if (profiles.has(candidate.bucketId)) return false;
    profiles.add(candidate.bucketId);
    return true;
  });
  const repeats = Array.from(
    { length: fixed.repetitionCount },
    (_, i) => (diverse[i % diverse.length] ?? pool[i % pool.length])?.ref,
  );
  if (repeats.some((ref) => !ref)) return fixed;
  return lessonPlan(
    catalogue,
    id,
    JSON.stringify([
      ADAPTIVE_FLOW,
      id,
      fixed.contentVersion,
      ordered.map((c) => c.ref[2]),
      repeats,
    ]),
  );
}

export function weakestSkills(snapshot: RatingSnapshot, eligible: ReadonlySet<string>) {
  return Object.entries(snapshot.skills)
    .filter(([id, state]) => eligible.has(id) && state.attempts >= 2)
    .sort((a, b) => a[1].rating - b[1].rating || a[0].localeCompare(b[0]))
    .slice(0, 3)
    .map(([id]) => id);
}
/** Caller limits the pool to reached lessons. This mode grants no course progress or XP. */
export function weaknessPlan(
  catalogue: ContentCatalogue,
  snapshot: RatingSnapshot,
  lessonIds: readonly string[],
  at: number,
) {
  const pool = candidates(catalogue, lessonIds);
  const skills = weakestSkills(snapshot, new Set(pool.flatMap((c) => c.skillIds)));
  if (!skills.length) return undefined;
  const groups = skills.map((id) =>
    adaptiveOrder(
      pool.filter((c) => c.skillIds.includes(id)),
      snapshot,
      at,
    ),
  );
  const used = new Set<string>();
  const usedBuckets = new Set<string>();
  const refs = Array.from({ length: 10 }, (_, i) => {
    const group = groups[i % groups.length] ?? [];
    const unused = group.filter((c) => !used.has(JSON.stringify(c.ref)));
    const candidate = unused.find((c) => !usedBuckets.has(c.bucketId)) ?? unused[0] ?? group[0];
    if (!candidate) throw new Error('Missing weakness source');
    used.add(JSON.stringify(candidate.ref));
    usedBuckets.add(candidate.bucketId);
    return candidate.ref;
  });
  return lessonPlan(
    catalogue,
    WEAKNESS_LESSON_ID,
    JSON.stringify(['weak:2', catalogue.contentVersion, refs]),
  );
}

export function reviewSkillPlan(
  catalogue: ContentCatalogue,
  skillIds: readonly string[],
  lessonIds: readonly string[],
) {
  const pool = candidates(catalogue, lessonIds);
  const due = [...new Set(skillIds)].slice(0, 10);
  const dueSet = new Set(due);
  const used = new Set<string>();
  // Je fälliger Fähigkeit eine noch nicht gewählte Quelle, die möglichst wenige andere,
  // nicht fällige Fähigkeiten mitübt (deren Wiederholungszustand ändert sich mit).
  // Ist jede passende Quelle schon gewählt, ist die Fähigkeit bereits abgedeckt.
  const refs = due.flatMap((id) => {
    const candidate = pool
      .filter((c) => c.skillIds.includes(id) && !used.has(JSON.stringify(c.ref)))
      .map((c, index) => ({
        c,
        index,
        outside: new Set(c.skillIds.filter((other) => !dueSet.has(other))).size,
      }))
      .sort((a, b) => a.outside - b.outside || a.index - b.index)[0]?.c;
    if (!candidate) return [];
    used.add(JSON.stringify(candidate.ref));
    return [candidate.ref];
  });
  return refs.length
    ? lessonPlan(
        catalogue,
        REVIEW_LESSON_ID,
        JSON.stringify(['review:2', catalogue.contentVersion, refs]),
      )
    : undefined;
}

export const lessonActionSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('answer'), answer: z.string().min(1).max(4096) }).strict(),
  ...(['hint', 'next', 'skip', 'skipVoice', 'review'] as const).map((type) =>
    z.object({ type: z.literal(type) }).strict(),
  ),
]);
export type LessonAction = z.infer<typeof lessonActionSchema>;
const time = z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER);
export const lessonDraftSchema = z
  .object({
    schemaVersion: z.literal(1),
    id: z.string().min(1).max(256),
    lessonId: z.string().min(1).max(128),
    contentVersion: z.number().int().positive(),
    planKey: z.string().min(1).max(4096),
    releaseScope: z.enum(['kern-v1', 'full-v1']).optional(),
    selectionGroup: z.enum(['control', 'adaptive']).optional(),
    selectionExperiment: z.literal('p302-beta-v1').optional(),
    seed: z.union([z.string().min(1).max(128), time]),
    startedAt: time,
    finishedAt: time.nullable(),
    timeZone: timeZoneSchema,
    introCard: z.number().int().min(0).max(199),
    started: z.boolean(),
    actions: z.array(lessonActionSchema).max(1600),
    answer: z.string().max(4096).nullable(),
  })
  .strict();
export type LessonDraft = z.infer<typeof lessonDraftSchema>;
export function applyLessonAction(session: LessonSession, action: LessonAction): LessonSession {
  switch (action.type) {
    case 'answer':
      return answerLesson(session, action.answer);
    case 'hint':
      return revealLessonHint(session);
    case 'next':
      return nextLessonExercise(session);
    case 'skip':
      return skipLessonAural(session);
    case 'skipVoice':
      return skipLessonVoice(session);
    case 'review':
      return startLessonReview(session);
  }
}
/** Nur beim Laden nachrechnen; laufende Audio-/Rhythmusobjekte bleiben identisch. */
export function restoreLessonDraft(catalogue: ContentCatalogue, input: unknown) {
  const draft = lessonDraftSchema.parse(input);
  const plan = lessonPlan(catalogue, draft.lessonId, draft.planKey);
  if (plan?.contentVersion !== draft.contentVersion || plan.planKey !== draft.planKey)
    throw new Error('Lektionsinhalt wurde geändert');
  if (
    draft.introCard >= Math.max(1, plan.introduction.length) ||
    (!draft.started && draft.actions.length)
  )
    throw new Error('Ungültige Einführung');
  let session = createLessonSession(plan, draft.seed);
  for (const action of draft.actions) {
    const next = applyLessonAction(session, action);
    if (next === session) throw new Error('Ungültiger Lektionsübergang');
    session = next;
  }
  if (
    (session.phase === 'complete') !== (draft.finishedAt !== null) ||
    (draft.finishedAt !== null && draft.finishedAt < draft.startedAt)
  )
    throw new Error('Ungültiger Abschluss');
  return { draft, session: draft.started ? session : null, plan };
}
