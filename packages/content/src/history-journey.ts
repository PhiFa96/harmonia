/** P4.12: authoring data is selected only by the development Metro resolver. */
export type HistoryEraId = 'medieval' | 'renaissance' | 'baroque' | 'classical';
export type HistoryChoice = 0 | 1 | 2;

/** Local scripted dialogue only; no chat, assessment or persisted history. */
export interface HistoryInterviewState {
  readonly selected: HistoryChoice | null;
  readonly asked: readonly HistoryChoice[];
}

export function createHistoryInterview(): HistoryInterviewState {
  return { selected: null, asked: [] };
}

export function askHistoryInterview(
  state: HistoryInterviewState,
  choice: HistoryChoice,
): HistoryInterviewState {
  if (![0, 1, 2].includes(choice) || state.selected === choice) return state;
  return {
    selected: choice,
    asked: state.asked.includes(choice) ? state.asked : [...state.asked, choice],
  };
}

export interface HistoryStop {
  readonly id: HistoryEraId;
  readonly status: 'entwurf';
  /** Approximate European overview, same ranges as the linked source article. */
  readonly years: { readonly from: number; readonly to: number };
  /** Exact section of the versioned P2.08 article; linked through P3.19. */
  readonly source: { readonly articleId: string; readonly section: number };
  /** Original teaching models, never presented as period recordings or transcriptions. */
  readonly sceneScore: string;
  readonly listeningScore: string;
  /** The knowledge question asks about the scene model, so its notation has to be visible there. */
  readonly knowledgeShowsScene?: true;
  readonly knowledgeAnswer: HistoryChoice;
  readonly listeningAnswer: HistoryChoice;
}

export function answerHistoryQuestion(correct: HistoryChoice, choice: HistoryChoice) {
  return choice === correct;
}

/** Volatile preview interaction, never a learning or reward record. */
export interface HistoryQuestionState {
  readonly choice: HistoryChoice | null;
  readonly feedback: 'unanswered' | 'incorrect' | 'correct' | 'revealed';
  readonly attempts: number;
  readonly hintLevel: 0 | 1 | 2;
}

export function createHistoryQuestion(): HistoryQuestionState {
  return { choice: null, feedback: 'unanswered', attempts: 0, hintLevel: 0 };
}

export function chooseHistoryAnswer(
  state: HistoryQuestionState,
  choice: HistoryChoice,
): HistoryQuestionState {
  if (
    ![0, 1, 2].includes(choice) ||
    state.feedback === 'correct' ||
    state.feedback === 'revealed' ||
    state.choice === choice
  )
    return state;
  return { ...state, choice, feedback: 'unanswered' };
}

export function checkHistoryQuestion(
  state: HistoryQuestionState,
  correct: HistoryChoice,
  ready = true,
): HistoryQuestionState {
  if (
    !ready ||
    state.choice === null ||
    ![0, 1, 2].includes(correct) ||
    state.feedback !== 'unanswered'
  )
    return state;
  const correctAnswer = answerHistoryQuestion(correct, state.choice);
  return {
    ...state,
    attempts: state.attempts + 1,
    feedback: correctAnswer ? 'correct' : 'incorrect',
    hintLevel: correctAnswer
      ? state.hintLevel
      : state.attempts === 0 && state.hintLevel === 0
        ? 1
        : 2,
  };
}

/** The specific hint can be requested without submitting another wrong answer. */
export function revealHistoryHint(state: HistoryQuestionState): HistoryQuestionState {
  if (state.feedback === 'correct' || state.feedback === 'revealed' || state.hintLevel !== 1)
    return state;
  return { ...state, hintLevel: 2 };
}

/** Explicit solution viewing is terminal help, never a correct answer or another attempt. */
export function revealHistorySolution(
  state: HistoryQuestionState,
  ready = true,
): HistoryQuestionState {
  if (
    !ready ||
    state.hintLevel !== 2 ||
    state.feedback === 'correct' ||
    state.feedback === 'revealed'
  )
    return state;
  return { ...state, feedback: 'revealed' };
}
