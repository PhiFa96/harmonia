import type { LessonContent } from '@harmonia/content';
import { PASS_PERCENT, resolveLesson } from '@harmonia/content';
import { catalogue } from '@harmonia/content/catalogue';
import type { ExerciseSession } from '@harmonia/exercises';
import {
  answerSession,
  createLessonSession,
  currentItem,
  exercisePrompt,
  nextExercise,
  revealHint,
  sessionSummary,
  skipVoiceExercise,
} from '@harmonia/exercises';
import { Button } from '@harmonia/ui/native';
import { useFocusEffect } from 'expo-router';
import type { RefObject } from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ScrollViewInstance, ViewInstance } from 'react-native';
import { AccessibilityInfo, Platform } from 'react-native';

import { useContentText } from '@/content/use-content-text';
import { useLocale } from '@/i18n';
import { ExerciseTask } from './exercise-task';
import { LessonIntroduction } from './lesson-introduction';
import { Page } from './page';
import { ResultStage } from './result-stage';
import { StepDock } from './step-dock';

interface Run {
  readonly lesson: LessonContent;
  /** Startwert der Aufgaben; jeder Durchgang bekommt einen neuen. */
  readonly seed: number;
}

/** Der offene Probelauf einer Entwurfslektion. Er lebt nur, solange die Seite offen ist. */
export function useDraftRun() {
  const [run, setRun] = useState<Run | null>(null);
  return {
    run,
    open: (lessonId: string) => {
      const lesson = resolveLesson(catalogue, lessonId);
      if (lesson) setRun({ lesson, seed: Date.now() });
    },
    close: () => {
      setRun(null);
    },
  };
}

interface Props extends Run {
  /** Name der Übungsart, zugleich der Name der Fortschrittsanzeige */
  readonly label: string;
  /** Aufgaben mit Mikrofon lassen sich überspringen. */
  readonly skippable?: boolean;
  readonly onClose: () => void;
  readonly onRestart: () => void;
}

/**
 * Probelauf einer Entwurfslektion: Einführung, Aufgaben, Ergebnis. Ohne Lernstand, Belohnung und
 * Speicherung. Mit `key={seed}` einbinden, damit jeder Durchgang neu beginnt.
 */
export function DraftRun({ lesson, seed, label, skippable = false, onClose, onRestart }: Props) {
  const { t } = useTranslation();
  const locale = useLocale();
  const text = useContentText();
  const [started, setStarted] = useState(false);
  const [session, setSession] = useState(() => createLessonSession(lesson, seed).initial);
  const [answer, setAnswer] = useState<string | null>(null);
  const scroll = useRef<ScrollViewInstance>(null);
  const question = useRef<ViewInstance>(null);
  const resultTitle = useRef<ViewInstance>(null);
  const item = currentItem(session);
  const toTop = () => {
    scroll.current?.scrollTo({ y: 0, animated: false });
  };
  const turn = (step: (current: ExerciseSession) => ExerciseSession) => {
    setAnswer(null);
    setSession(step);
  };
  useFocusEffect(
    useCallback(() => {
      if (!started || !item) return;
      toTop();
      if (Platform.OS === 'web')
        (question.current as unknown as HTMLElement | null)?.focus({ preventScroll: true });
      else if (Platform.OS === 'ios')
        AccessibilityInfo.announceForAccessibility(exercisePrompt(item, locale));
    }, [started, item, locale]),
  );
  const ended = started && !item;
  useEffect(() => {
    if (!ended) return;
    toTop();
    if (Platform.OS === 'web')
      (resultTitle.current as unknown as HTMLElement | null)?.focus({ preventScroll: true });
  }, [ended]);
  return (
    <Page ref={scroll} title={text(lesson.titleKey)} headerSpread>
      {!started ? (
        <LessonIntroduction
          lesson={lesson}
          onStart={() => {
            setStarted(true);
          }}
          onCardChange={toTop}
        />
      ) : item ? (
        <ExerciseTask
          item={item}
          session={session}
          answer={answer}
          question={question}
          scroll={scroll}
          reportSource={{
            kind: 'lesson',
            lessonId: lesson.id,
            contentVersion: lesson.contentVersion,
            seed,
            round: 'initial',
            index: session.index,
          }}
          progressText={`${String(session.index + 1)} / ${String(session.items.length)}`}
          progressLabel={label}
          hearingPausedText=""
          continueLabel={t('exercise.satbNew')}
          onSelect={setAnswer}
          onCheck={(value) => {
            setSession((current) => answerSession(current, value));
          }}
          onHint={() => {
            setSession(revealHint);
          }}
          onSkip={() => {
            if (skippable) turn(skipVoiceExercise);
          }}
          {...(skippable
            ? {
                onSkipVoice: () => {
                  turn(skipVoiceExercise);
                },
              }
            : {})}
          onNext={() => {
            turn(nextExercise);
          }}
        />
      ) : (
        <DraftResult session={session} titleRef={resultTitle} onRestart={onRestart} />
      )}
      <Button variant="ghost" label={t('lesson.home')} onPress={onClose} />
    </Page>
  );
}

function DraftResult({
  session,
  titleRef,
  onRestart,
}: {
  readonly session: ExerciseSession;
  readonly titleRef: RefObject<ViewInstance | null>;
  readonly onRestart: () => void;
}) {
  const { t } = useTranslation();
  const { answered, correct } = sessionSummary(session);
  return (
    <>
      <ResultStage
        title={t('exercise.satbDone')}
        titleRef={titleRef}
        score={{ correct, total: answered }}
        summary={
          answered > 0
            ? t('lesson.initialResult', { correct, answered })
            : t('exercise.satbSkipped')
        }
        celebrate={answered > 0 && correct * 100 >= answered * PASS_PERCENT}
      />
      <StepDock label={t('lesson.restart')} onNext={onRestart} />
    </>
  );
}
