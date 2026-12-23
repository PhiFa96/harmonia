import { expectedAnswer } from './evaluate.ts';
import { contextAnswer, contextVariantKey } from './context.ts';
import { inputTarget } from './pitch-input.ts';
import { octaveNamePitch } from './octave-names.ts';
import { listeningVariantKey, listeningAnswer } from './listening.ts';
import { createRng, keyFifths, midi } from '@harmonia/theory';
import { isKeySignatureItem, isScaleItem } from './tonality.ts';
import { chordReferencePitch, chordTargets, isChordItem } from './chords.ts';
import { isRhythmItem, pickupAnswer, rhythmMeter } from './rhythm.ts';
import { knowledgeFactId, orderValueId } from './knowledge.ts';
import { generateExercise } from './generate.ts';
import { cadenceAnswer, functionAnswer } from './harmony-exercises.ts';
import {
  answerSession,
  createSession,
  currentItem,
  nextExercise,
  revealHint,
  sessionSummary,
  skipAuralExercises,
  skipVoiceExercise,
} from './session.ts';
import type { ExerciseSession } from './session.ts';
import type { ExerciseItem, ExerciseSpec } from './types.ts';
import { isIntervalReadingItem, intervalReadingAnswer } from './interval-reading.ts';

export interface LessonDefinition {
  readonly id: string;
  readonly contentVersion: number;
  readonly exercises: readonly ExerciseSpec[];
  /** Versionierter Mischplan; alte Durchgänge behalten ihren ursprünglichen Aufgabensatz. */
  readonly planKey?: string;
  /** Optional authored completion rule; mixed/review tasks cannot satisfy it. */
  readonly minimumChoirCorrect?: 1 | undefined;
  readonly distinctTasks?: true | undefined;
  /** Ab `flow:3`: gleiche Aufgaben vermeiden, unvermeidbare Wiederholungen verteilen (ADR 0091). */
  readonly spreadTasks?: true | undefined;
  readonly repetitionIndices?: readonly number[];
}
export interface LessonSession {
  readonly lesson: LessonDefinition;
  readonly seed: string | number;
  readonly phase: 'initial' | 'review-intro' | 'review' | 'complete';
  readonly initial: ExerciseSession;
  readonly review?: ExerciseSession;
  /** Wiederholungsindex → ursprünglicher Aufgabenindex. */
  readonly reviewOrigins: readonly number[];
}
/** Züge je Aufgabe. Kleine Aufgabenvorräte sind damit praktisch vollständig ausgeschöpft. */
const SPREAD_DRAWS = 48;
/** Genügt, wenn die Aufgabe schon neu ist, und für jede Aufgabe der Wiederholungsrunde. */
const SHORT_DRAWS = 12;
/** So viele andere Aufgaben liegen mindestens zwischen zwei gleichen, sofern der Vorrat reicht. */
const SPREAD_GAP = 2;
/**
 * Was Lernende als dieselbe Aufgabe sehen. Anders als `itemVariantKey` unterscheidet der Schlüssel
 * auch verschiedene Notenbilder mit gleicher Antwort (zwei verschiedene Sprünge, zwei Auftakte).
 */
export function visibleTaskKey(item: ExerciseItem): string {
  if (
    isIntervalReadingItem(item) ||
    item.type === 'METER_IDENTIFY' ||
    (item.type === 'KEY_FIND' && item.presentation === 'step')
  )
    return JSON.stringify([
      item.type,
      'question' in item ? item.question : item.presentation,
      item.score,
    ]);
  if (item.type === 'NOTE_NAME')
    return JSON.stringify([item.question, item.presentation, itemVariantKey(item)]);
  return itemVariantKey(item);
}
/**
 * Zieht je Aufgabe mehrere Kandidaten und nimmt den ersten neuen. Reicht der Vorrat nicht, kommt
 * zuerst die am seltensten gezeigte Aufgabe und nicht eine der beiden letzten. Drei gleiche
 * Antworten in Folge werden nur als letztes Kriterium vermieden, damit Antworten nicht vorhersagbar
 * werden.
 */
function spreadItems(lesson: LessonDefinition, seed: string | number): ExerciseItem[] {
  const rng = createRng(seed);
  const seen: string[] = [];
  const answers: string[] = [];
  // `distinctTasks` sagt lauter verschiedene Aufgaben zu (ADR 0088) und sucht dafür länger.
  const full = lesson.distinctTasks ? 256 : SPREAD_DRAWS;
  // Vorlagen, für die sich keine neue Aufgabe mehr fand. Dort genügt die halbe Suche.
  const exhausted = new Set<string>();
  return lesson.exercises.map((spec) => {
    const specKey = JSON.stringify(spec);
    const draws = exhausted.has(specKey) ? full / 2 : full;
    let best: { item: ExerciseItem; key: string; answer: string; penalty: number } | undefined;
    for (let draw = 0; draw < draws && best?.penalty !== 0; draw++) {
      if (best && best.penalty < 10 && draw >= SHORT_DRAWS) break;
      const item = generateExercise(spec, rng);
      const key = visibleTaskKey(item);
      const answer = expectedAnswer(item);
      const run = answers.length >= 2 && answers.slice(-2).every((previous) => previous === answer);
      const penalty =
        seen.filter((previous) => previous === key).length * 100 +
        (seen.slice(-SPREAD_GAP).includes(key) ? 10 : 0) +
        (run ? 1 : 0);
      if (!best || penalty < best.penalty) best = { item, key, answer, penalty };
    }
    if (!best) throw new RangeError('Aufgabe fehlt');
    if (best.penalty >= 100) exhausted.add(specKey);
    seen.push(best.key);
    answers.push(best.answer);
    return best.item;
  });
}
export function createLessonSession(
  lesson: LessonDefinition,
  seed: string | number,
): LessonSession {
  if (lesson.spreadTasks)
    return {
      lesson,
      seed,
      phase: 'initial',
      reviewOrigins: [],
      initial: createSession(spreadItems(lesson, seed)),
    };
  const rng = createRng(seed);
  const variants = new Set<string>();
  const items = lesson.exercises.map((spec) => {
    if (!lesson.distinctTasks) return generateExercise(spec, rng);
    for (let attempt = 0; attempt < 256; attempt++) {
      const item = generateExercise(spec, rng);
      const variant = itemVariantKey(item);
      if (variants.has(variant)) continue;
      variants.add(variant);
      return item;
    }
    throw new RangeError('Der Lektionsplan bietet zu wenige verschiedene Aufgaben');
  });
  return {
    lesson,
    seed,
    phase: 'initial',
    reviewOrigins: [],
    initial: createSession(items),
  };
}
export function activeLessonSession(lesson: LessonSession): ExerciseSession | undefined {
  if (lesson.phase === 'initial') return lesson.initial;
  if (lesson.phase === 'review') return lesson.review;
  return undefined;
}
function updateActive(lesson: LessonSession, session: ExerciseSession): LessonSession {
  if (activeLessonSession(lesson) === session) return lesson;
  if (lesson.phase === 'initial') return { ...lesson, initial: session };
  if (lesson.phase === 'review') return { ...lesson, review: session };
  return lesson;
}
export function answerLesson(lesson: LessonSession, answer: string): LessonSession {
  const session = activeLessonSession(lesson);
  return session ? updateActive(lesson, answerSession(session, answer)) : lesson;
}
export function revealLessonHint(lesson: LessonSession): LessonSession {
  const session = activeLessonSession(lesson);
  return session ? updateActive(lesson, revealHint(session)) : lesson;
}
/** Das Musikbeispiel muss sich ändern; bloßes Mischen der Antworten ist keine neue Variante. */
export function itemVariantKey(item: ExerciseItem): string {
  if (item.type === 'CHOIR_PART')
    return JSON.stringify(
      item.params.fifths === undefined && item.params.edition !== 2
        ? [item.type, item.params, item.bpm]
        : [item.type, item.params.voice, item.parts[item.params.voice].map(midi)],
    );
  if (item.type === 'VOICE_LEADING') return JSON.stringify([item.type, item.params, item.fifths]);
  if (item.type === 'SIGHT_SING' || item.type === 'SING_INTERVAL' || item.type === 'PLAY_BACK')
    return JSON.stringify([item.type, item.pitches.map(midi)]);
  if (item.type === 'CONTEXT_CHOICE') return contextVariantKey(item);
  if (item.type === 'LISTENING_CHOICE') return listeningVariantKey(item);
  if (isIntervalReadingItem(item))
    return JSON.stringify([item.type, item.question, intervalReadingAnswer(item)]);
  if (item.type === 'KNOWLEDGE_MC')
    return JSON.stringify([item.type, expectedAnswer(item), ...(item.gap ? [item.gap] : [])]);
  if (item.type === 'MATCH')
    return JSON.stringify([item.type, item.facts.map(knowledgeFactId).sort()]);
  if (item.type === 'ORDER')
    return JSON.stringify([
      item.type,
      item.topic,
      item.direction,
      item.values.map(orderValueId).sort(),
    ]);
  if (item.type === 'METER_IDENTIFY')
    return JSON.stringify([
      item.type,
      item.presentation === 'pickup' ? pickupAnswer(item) : rhythmMeter(item),
    ]);
  if (isRhythmItem(item))
    return JSON.stringify([
      item.type,
      rhythmMeter(item),
      item.score.staves[0]?.measures[0]?.voices[0]?.events.map((event) => [
        event.kind,
        event.duration,
      ]),
    ]);
  if (isChordItem(item))
    return JSON.stringify(
      item.presentation === 'aural'
        ? [
            item.type,
            item.presentation,
            midi(chordReferencePitch(item)),
            chordTargets(item)
              .map(midi)
              .sort((a, b) => a - b),
          ]
        : [item.type, item.presentation, chordTargets(item)],
    );
  if (isScaleItem(item))
    return JSON.stringify([item.type, item.tonic, item.scaleType, item.direction]);
  if (isKeySignatureItem(item))
    return JSON.stringify([item.type, keyFifths(item.key), item.key.mode]);
  if (item.type === 'CADENCE_IDENTIFY' || item.type === 'FUNCTION_ANALYSIS' || 'durations' in item)
    return JSON.stringify([item.type, item.score]);
  if (item.type === 'KEY_FIND') return JSON.stringify([item.type, midi(inputTarget(item))]);
  if (item.type === 'NOTE_NAME' && item.presentation === 'octave-name')
    return JSON.stringify([item.type, octaveNamePitch(item)]);
  return JSON.stringify(
    'pitch' in item
      ? [item.type, item.clef, item.pitch]
      : [item.type, item.clef, item.from, item.to, item.playback],
  );
}
/** Kadenz- und Stufenaufgaben wechseln die Antwort, sofern die Parameter mehrere zulassen. */
function harmonyAnswerMustChange(spec: ExerciseSpec, item: ExerciseItem): boolean {
  if (spec.type === 'CADENCE_IDENTIFY' && item.type === 'CADENCE_IDENTIFY')
    return (spec.params.types?.length ?? 2) > 1;
  if (spec.type === 'FUNCTION_ANALYSIS' && item.type === 'FUNCTION_ANALYSIS')
    return new Set(spec.params.degrees ?? [1, 2, 4, 5, 6]).size > 1;
  return false;
}
function harmonyAnswer(item: ExerciseItem): string | undefined {
  if (item.type === 'CADENCE_IDENTIFY') return cadenceAnswer(item);
  if (item.type === 'FUNCTION_ANALYSIS') return functionAnswer(item);
  return undefined;
}
function newVariant(
  lesson: LessonSession,
  index: number,
  avoid: ReadonlySet<string> = new Set(),
): ExerciseItem {
  const spec = lesson.lesson.exercises[index];
  const original = lesson.initial.items[index];
  if (!spec || !original) throw new RangeError('Wiederholungsaufgabe fehlt');
  const rng = createRng(`${String(lesson.seed)}:review:${String(index)}`);
  let known: ExerciseItem | undefined;
  for (let attempt = 0; attempt < 256; attempt++) {
    // A fixed initial key must still permit a different musical review task.
    // Keep legacy specs on their original generation path for seed replay.
    let variantSpec = spec;
    if (
      spec.type === 'VOICE_LEADING' &&
      spec.params.fifths !== undefined &&
      original.type === 'VOICE_LEADING'
    )
      variantSpec = {
        ...spec,
        params: {
          ...spec.params,
          fifths: rng.pick(([-1, 0, 1] as const).filter((key) => key !== original.fifths)),
        },
      };
    else if (
      spec.type === 'CHOIR_PART' &&
      spec.params.edition === 2 &&
      original.type === 'CHOIR_PART'
    )
      variantSpec = {
        ...spec,
        params: {
          ...spec.params,
          piece: original.params.piece === 'home' ? 'arch' : 'home',
          fifths: rng.pick(
            ([-2, 0, 2] as const).filter((key) => key !== (original.params.fifths ?? 0)),
          ),
        },
      };
    else if (
      spec.type === 'CHOIR_PART' &&
      spec.params.fifths !== undefined &&
      original.type === 'CHOIR_PART'
    )
      variantSpec = {
        ...spec,
        params: {
          ...spec.params,
          fifths: rng.pick(([-2, 0, 2] as const).filter((key) => key !== original.params.fifths)),
        },
      };
    const item = generateExercise(variantSpec, rng);
    if (
      ((item.type === 'NOTE_NAME' &&
        (item.question === 'staff-position' || item.presentation === 'natural')) ||
        (item.type === 'KEY_FIND' && item.presentation === 'step')) &&
      expectedAnswer(item) === expectedAnswer(original)
    )
      continue;
    if (
      itemVariantKey(item) !== itemVariantKey(original) &&
      (item.type !== 'CHOIR_PART' ||
        item.params.edition !== 2 ||
        !lesson.initial.items.some(
          (initial) => itemVariantKey(initial) === itemVariantKey(item),
        )) &&
      (item.type !== 'CONTEXT_CHOICE' ||
        original.type !== 'CONTEXT_CHOICE' ||
        ['scale-pattern', 'triplet-duration'].includes(item.topic) ||
        contextAnswer(item) !== contextAnswer(original)) &&
      (item.type !== 'LISTENING_CHOICE' ||
        original.type !== 'LISTENING_CHOICE' ||
        listeningAnswer(item) !== listeningAnswer(original)) &&
      (!harmonyAnswerMustChange(spec, item) || harmonyAnswer(item) !== harmonyAnswer(original))
    ) {
      if (!avoid.has(visibleTaskKey(item))) return item;
      known ??= item;
    }
    if (known && attempt >= SHORT_DRAWS) break;
  }
  if (known) return known;
  throw new RangeError('Die Parameter müssen mindestens zwei Aufgabenvarianten erlauben');
}
/**
 * Wiederholungsaufgaben in fester Reihenfolge der Ausgangsaufgaben. Jede meidet den ganzen ersten
 * Durchgang und alle vorherigen Wiederholungen, unabhängig davon, welche Fehler gemacht wurden.
 * So liefert ein einzelner Index auf dem Server dieselbe Aufgabe wie in der App.
 */
function reviewItems(lesson: LessonSession, indices: readonly number[]): ExerciseItem[] {
  if (!lesson.lesson.spreadTasks) return indices.map((index) => newVariant(lesson, index));
  const avoid = new Set(lesson.initial.items.map(visibleTaskKey));
  const wanted = new Map<number, ExerciseItem>();
  const last = Math.max(-1, ...indices);
  for (let index = 0; index <= last; index++) {
    try {
      const item = newVariant(lesson, index, avoid);
      avoid.add(visibleTaskKey(item));
      if (indices.includes(index)) wanted.set(index, item);
    } catch (error) {
      // Eine richtig gelöste Aufgabe ohne zweite Variante darf spätere Wiederholungen nicht sperren.
      if (indices.includes(index)) throw error;
    }
  }
  return indices.map((index) => {
    const item = wanted.get(index);
    if (!item) throw new RangeError('Wiederholungsaufgabe fehlt');
    return item;
  });
}
function finishInitial(lesson: LessonSession): LessonSession {
  const reviewOrigins = lesson.initial.records
    .filter((record) => !record.result.correct)
    .map((record) => record.index);
  if (reviewOrigins.length === 0) return { ...lesson, phase: 'complete' };
  let review = createSession(reviewItems(lesson, reviewOrigins));
  if (lesson.initial.skipAural) review = skipAuralExercises(review);
  return {
    ...lesson,
    reviewOrigins,
    review,
    phase: currentItem(review) ? 'review-intro' : 'complete',
  };
}
export function nextLessonExercise(lesson: LessonSession): LessonSession {
  const session = activeLessonSession(lesson);
  if (!session?.result) return lesson;
  const next = nextExercise(session);
  const updated = updateActive(lesson, next);
  if (currentItem(next)) return updated;
  return lesson.phase === 'initial' ? finishInitial(updated) : { ...updated, phase: 'complete' };
}
export function startLessonReview(lesson: LessonSession): LessonSession {
  return lesson.phase === 'review-intro' ? { ...lesson, phase: 'review' } : lesson;
}
export function skipLessonAural(lesson: LessonSession): LessonSession {
  const session = activeLessonSession(lesson);
  if (!session) return lesson;
  const next = skipAuralExercises(session);
  const updated = updateActive(lesson, next);
  if (currentItem(next)) return updated;
  return lesson.phase === 'initial' ? finishInitial(updated) : { ...updated, phase: 'complete' };
}
export function skipLessonVoice(lesson: LessonSession): LessonSession {
  const session = activeLessonSession(lesson);
  if (!session) return lesson;
  const next = skipVoiceExercise(session);
  if (next === session) return lesson;
  const updated = updateActive(lesson, next);
  if (currentItem(next)) return updated;
  return lesson.phase === 'initial' ? finishInitial(updated) : { ...updated, phase: 'complete' };
}
export function lessonSummary(lesson: LessonSession) {
  const initial = sessionSummary(lesson.initial);
  const review = lesson.review ? sessionSummary(lesson.review) : undefined;
  return {
    ...initial,
    accuracy: initial.answered === 0 ? null : initial.correct / initial.answered,
    reviewTotal: lesson.reviewOrigins.length,
    reviewAnswered: review?.answered ?? 0,
    reviewCorrect: review?.correct ?? 0,
    reviewAssisted: review?.assisted ?? 0,
    reviewSkipped: review?.skipped ?? 0,
    unresolved: initial.answered - initial.correct - (review?.correct ?? 0),
  };
}

/** Kanonische Fehlerwiederholung, unabhängig von clientseitigen Item-Snapshots. */
export function lessonReviewItem(
  lesson: LessonDefinition,
  seed: number | string,
  originalIndex: number,
): ExerciseItem {
  const [item] = reviewItems(createLessonSession(lesson, seed), [originalIndex]);
  if (!item) throw new RangeError('Wiederholungsaufgabe fehlt');
  return item;
}
