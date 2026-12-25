// Aufgabe, die der Server stellt und prüft: Theorie-Rush, Duell und tägliches Rätsel.

import type { ExerciseSession, ExerciseSpec } from '@harmonia/exercises';
import { answerSession, createRng, createSession, generateExercise } from '@harmonia/exercises';
import type { RefObject } from 'react';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ScrollViewInstance, ViewInstance } from 'react-native';

import { ExerciseTask } from './exercise-task';

interface GameState {
  readonly id: string;
  /** So viele Aufgaben sind schon beantwortet. */
  readonly index: number;
  readonly question: {
    readonly spec: ExerciseSpec;
    readonly seed: string;
    readonly difficulty: number;
  } | null;
}

interface ShownTask {
  readonly game: string;
  readonly index: number;
  readonly difficulty: number;
  readonly session: ExerciseSession;
  /** Der Server hat die Antwort bestätigt; die Rückmeldung steht da. */
  readonly checked: boolean;
}

export interface GameTaskState {
  readonly task: ShownTask | null;
  readonly answer: string | null;
  /** Die Antwort ist unterwegs. */
  readonly sending: boolean;
  readonly select: (answer: string | null) => void;
  readonly check: (answer: string) => void;
  readonly next: () => void;
}

const taskKey = (task: ShownTask): string => `${task.game}:${String(task.index)}`;

function sessionFor(source: string): ExerciseSession {
  const { spec, seed } = JSON.parse(source) as { spec: ExerciseSpec; seed: string };
  return createSession([generateExercise(spec, createRng(seed))]);
}

/**
 * Aufgabe auf dem Bildschirm. Der Server schickt mit jeder Bestätigung schon die nächste; die
 * beantwortete bleibt trotzdem stehen, bis `next` weitergeht.
 */
export function useGameTask(
  game: GameState | null,
  /** Schickt die Antwort ab und sagt, ob der Server sie bestätigt hat. */
  send: (index: number, answer: string) => Promise<boolean>,
): GameTaskState {
  const question = game?.question ?? null;
  // Jede Abfrage liefert dieselbe Aufgabe als neues Objekt; der Text hält sie (und ihren Klang) stabil.
  const source = question && JSON.stringify({ spec: question.spec, seed: question.seed });
  const session = useMemo(() => (source === null ? null : sessionFor(source)), [source]);
  const [held, setHeld] = useState<ShownTask | null>(null);
  const [picked, setPicked] = useState<{ readonly task: string; readonly answer: string } | null>(
    null,
  );
  const kept = held !== null && held.game === game?.id ? held : null;
  const current: ShownTask | null =
    game && question && session
      ? {
          game: game.id,
          index: game.index,
          difficulty: question.difficulty,
          session,
          checked: false,
        }
      : null;
  const task = kept ?? current;
  const key = task ? taskKey(task) : null;
  return {
    task,
    answer: picked !== null && picked.task === key ? picked.answer : null,
    sending: kept !== null && !kept.checked,
    select: (value) => {
      setPicked(value === null || key === null ? null : { task: key, answer: value });
    },
    check: (value) => {
      if (!current || kept) return;
      setHeld(current);
      void send(current.index, value).then((confirmed) => {
        setHeld(
          confirmed
            ? { ...current, session: answerSession(current.session, value), checked: true }
            : null,
        );
      });
    },
    next: () => {
      setHeld(null);
    },
  };
}

export interface GameTaskProps {
  readonly state: GameTaskState;
  readonly scroll: RefObject<ScrollViewInstance | null>;
  readonly question: RefObject<ViewInstance | null>;
  /** Zeile über der Aufgabe. Standard: Zähler und Schwierigkeitsstufe */
  readonly progress?: string;
  /** Keine Eingabe, z. B. weil die Zeit um ist oder die Verbindung fehlt */
  readonly locked: boolean;
  readonly continueLabel: string;
}

/** Aufgabe ohne Hinweise; Uhr und Punkte stehen fest über ihr, deshalb zeigt sie nur eine Zeile. */
export function GameTask({
  state,
  scroll,
  question,
  progress,
  locked,
  continueLabel,
}: GameTaskProps) {
  const { t } = useTranslation();
  const { task } = state;
  const item = task?.session.items[0];
  if (!task || !item) return null;
  const line =
    progress ?? t('rush.question', { count: task.index + 1, difficulty: task.difficulty });
  return (
    <ExerciseTask
      key={taskKey(task)}
      session={task.session}
      item={item}
      answer={state.answer}
      question={question}
      scroll={scroll}
      hintsAllowed={false}
      interactionDisabled={locked || state.sending}
      progressText={line}
      progressLabel={line}
      progressValue={null}
      hearingPausedText=""
      continueLabel={continueLabel}
      onSelect={state.select}
      onCheck={state.check}
      onHint={() => undefined}
      onSkip={() => undefined}
      onNext={state.next}
    />
  );
}
