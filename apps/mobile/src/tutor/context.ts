import {
  answerLabel,
  exercisePrompt,
  feedbackMedia,
  isAuralExercise,
  isPitchInput,
  satbAnswer,
  satbScore,
} from '@harmonia/exercises';
import type { ExerciseItem } from '@harmonia/exercises';
import { resolveReportSource } from '@harmonia/content';
import type { TutorScope } from '@harmonia/content';
import { catalogue } from '@harmonia/content/catalogue';
import type { Score } from '@harmonia/notation';

/** Hint/chat show only question material; explain/solution may show feedback media. */
export function taskTutorScore(
  item: ExerciseItem,
  mode: TutorScope['mode'],
  answer?: string | null,
): Score | undefined {
  if (item.type === 'VOICE_LEADING') {
    if (mode === 'hint' || mode === 'chat') return undefined;
    return satbScore(
      mode === 'solution' ? item.example : (satbAnswer(item, answer ?? null) ?? item.given),
      item.fifths,
    );
  }
  if (mode === 'hint' || mode === 'chat') {
    return !isAuralExercise(item) &&
      !isPitchInput(item) &&
      !['SCALE_BUILD', 'KEYSIG_BUILD', 'CHORD_BUILD'].includes(item.type) &&
      'score' in item
      ? item.score
      : undefined;
  }
  return (
    feedbackMedia(item).score ??
    ('score' in item
      ? item.score
      : 'promptScore' in item
        ? item.promptScore
        : item.type === 'CONTEXT_CHOICE' && item.source.kind === 'score'
          ? item.source.score
          : undefined)
  );
}

export interface TutorTask {
  readonly prompt: string;
  readonly score: Score | undefined;
  /** Die eigene, schon gewertete Antwort */
  readonly answer: string | null;
}

/** Längere Antworten, z. B. ein vierstimmiger Satz, lesen sich als Text nicht mehr. */
const ANSWER_LENGTH = 60;

/** Aufgabe, um die es ging; `null` bei freien Fragen und bei Aufgaben, die es nicht mehr gibt */
export function tutorTask(scope: TutorScope): TutorTask | null {
  if (!scope.context) return null;
  const { source, answer } = scope.context;
  const locale = { locale: scope.locale, noteNaming: scope.noteNaming };
  const judged = scope.mode === 'explain' || scope.mode === 'solution';
  try {
    const { item } = resolveReportSource(catalogue, source);
    const given = judged && answer !== null ? answerLabel(item, answer, locale) : '';
    return {
      prompt: exercisePrompt(item, locale),
      score: taskTutorScore(item, scope.mode, answer),
      answer: given !== '' && given.length <= ANSWER_LENGTH ? given : null,
    };
  } catch {
    return null;
  }
}
