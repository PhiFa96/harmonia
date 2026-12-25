import type { RushLeaderboard, RushMode } from '@harmonia/content';
import type { ExerciseSession } from '@harmonia/exercises';
import { answerSession, createRng, createSession, generateExercise } from '@harmonia/exercises';
import { AppText, BottomSheet, Button } from '@harmonia/ui/native';
import { randomUUID } from 'expo-crypto';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ScrollViewInstance, ViewInstance } from 'react-native';
import { AppState, Platform } from 'react-native';

import { useAuthState } from '@/auth';
import { ExerciseTask } from '@/components/exercise-task';
import { Page } from '@/components/page';
import { ProblemCard } from '@/components/problem-card';
import { releaseRoute } from '@/components/release-route';
import { RushHud } from '@/components/rush-hud';
import { RushGuest, RushLobby } from '@/components/rush-lobby';
import {
  answerRush,
  endRush,
  refreshRush,
  refreshRushBoard,
  rushSettled,
  startRush,
  useRush,
} from '@/state/rush';

function RushScreen() {
  const { t } = useTranslation();
  const owner = useAuthState((s) => s.session?.user.id ?? null);
  const state = useRush();
  const run = owner && state.owner === owner ? state.run : null;
  const status = state.owner === owner ? state.status : null;
  const [mode, setMode] = useState<RushMode>('three');
  const [scope, setScope] = useState<RushLeaderboard['scope']>('day');
  const [answer, setAnswer] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<ExerciseSession | null>(null);
  const [feedbackDifficulty, setFeedbackDifficulty] = useState(1);
  const [submittedQuestion, setSubmittedQuestion] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);
  const [confirm, setConfirm] = useState(false);
  // Der Lauf, der auf dieser Seite gespielt wurde; nur sein Ergebnis wird gefeiert.
  const [played, setPlayed] = useState<string | null>(null);
  const scroll = useRef<ScrollViewInstance>(null);
  const question = useRef<ViewInstance>(null);
  const expiry = useRef<string | null>(null);
  const questionKey = run ? [owner, run.id, run.index].join(':') : null;
  const submittingAnswer = submittedQuestion !== null && submittedQuestion === questionKey;
  const active = run?.state === 'active';
  if (active && played !== run.id) setPlayed(run.id);
  const load = useCallback(async () => {
    await refreshRush();
    if (useRush.getState().error) return;
    if (useRush.getState().run?.state !== 'active') await refreshRushBoard(mode, scope);
  }, [mode, scope]);
  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load, owner]),
  );
  useEffect(() => {
    setFeedback(null);
    setAnswer(null);
    setConfirm(false);
  }, [owner]);
  useEffect(() => {
    const listener = AppState.addEventListener('change', (s) => {
      if (s === 'active') void refreshRush();
    });
    return () => {
      listener.remove();
    };
  }, []);
  const expire = useCallback(() => {
    if (!run || expiry.current === run.id) return;
    expiry.current = run.id;
    void endRush(run.id);
  }, [run]);
  const inSight = played !== null && played === run?.id;
  useEffect(() => {
    setAnswer(null);
    scroll.current?.scrollTo({ y: 0, animated: false });
    if (Platform.OS === 'web' && inSight)
      (question.current as unknown as HTMLElement | null)?.focus({ preventScroll: true });
  }, [run?.id, run?.index, feedback, inSight]);
  const resumedMode = run?.mode;
  useEffect(() => {
    if (resumedMode) setMode(resumedMode);
  }, [run?.id, resumedMode]);
  const item = useMemo(
    () =>
      run?.question ? generateExercise(run.question.spec, createRng(run.question.seed)) : null,
    [run?.question],
  );
  const session = useMemo(() => (item ? createSession([item]) : null), [item]);
  const shown = feedback ?? session;
  const board =
    state.owner === owner && state.board?.mode === mode && state.board.scope === scope
      ? state.board
      : null;
  useEffect(() => {
    if (owner && !active && !state.loading && !state.error && !board)
      void refreshRushBoard(mode, scope);
  }, [owner, active, state.loading, state.error, board, mode, scope]);
  const start = async () => {
    setFeedback(null);
    setConfirm(false);
    expiry.current = null;
    setStarting(true);
    try {
      await rushSettled();
      // A lost start response is recovered by the explicit reload, without charging again.
      await startRush(randomUUID(), mode);
    } finally {
      setStarting(false);
    }
  };
  const check = async (value: string) => {
    if (!run || !session || !active || !questionKey || submittingAnswer) return;
    const id = run.id,
      index = run.index;
    setSubmittedQuestion(questionKey);
    await answerRush(id, index, value).finally(() => {
      setSubmittedQuestion((current) => (current === questionKey ? null : current));
    });
    const next = useRush.getState();
    if (
      next.owner === owner &&
      next.run?.id === id &&
      next.run.index === index + 1 &&
      next.run.last?.answer === value &&
      !next.error
    ) {
      setFeedbackDifficulty(run.question?.difficulty ?? 1);
      setFeedback(answerSession(session, value));
    }
  };
  const problem = state.error ? (
    <ProblemCard
      text={t(
        state.error === 'source'
          ? 'rush.source'
          : state.error === 'limit'
            ? 'rush.limit'
            : state.error === 'fast'
              ? 'rush.fast'
              : 'rush.error',
      )}
      action={{
        label: t('rush.reload'),
        disabled: state.loading,
        onPress: () => {
          expiry.current = null;
          void load();
        },
      }}
    />
  ) : null;
  if (!owner) return <RushGuest />;
  if (!run || !(active || feedback))
    return (
      <RushLobby
        status={status}
        last={run}
        justPlayed={inSight}
        titleRef={question}
        mode={mode}
        onMode={setMode}
        scope={scope}
        onScope={setScope}
        board={board}
        problem={problem}
        starting={starting}
        onStart={() => {
          void start();
        }}
      />
    );
  return (
    <Page
      ref={scroll}
      title={`${t('rush.title')} · ${t(`rush.mode_${run.mode}`)}`}
      headerSpread
      pinned={
        <>
          <RushHud run={run} onExpire={active && !state.loading ? expire : undefined} />
          {problem}
        </>
      }
    >
      {shown?.items[0] ? (
        <ExerciseTask
          key={run.id + ':' + String(feedback ? run.index - 1 : run.index)}
          session={shown}
          item={shown.items[0]}
          answer={answer}
          question={question}
          scroll={scroll}
          hintsAllowed={false}
          interactionDisabled={!!state.error || !active || submittingAnswer}
          progressText={t('rush.question', {
            count: feedback ? run.index : run.index + 1,
            difficulty: feedback ? feedbackDifficulty : (run.question?.difficulty ?? 1),
          })}
          progressLabel={t('rush.title')}
          progressValue={null}
          hearingPausedText=""
          continueLabel={t(run.state === 'finished' ? 'rush.showResult' : 'exercise.next')}
          onSelect={(value) => {
            setAnswer(value);
          }}
          onCheck={(value) => {
            void check(value);
          }}
          onHint={() => undefined}
          onSkip={() => undefined}
          onNext={() => {
            setFeedback(null);
            setAnswer(null);
          }}
        />
      ) : null}
      {active ? (
        <Button
          variant="ghost"
          label={t('rush.stop')}
          onPress={() => {
            setConfirm(true);
          }}
        />
      ) : null}
      <BottomSheet
        visible={confirm}
        title={t('rush.stop')}
        closeLabel={t('common.close')}
        onClose={() => {
          setConfirm(false);
        }}
      >
        <AppText>{t('rush.abandonConfirm')}</AppText>
        <Button
          label={t('rush.keepPlaying')}
          onPress={() => {
            setConfirm(false);
          }}
        />
        <Button
          variant="ghost"
          label={t('rush.abandon')}
          disabled={state.loading}
          onPress={() => {
            setFeedback(null);
            setConfirm(false);
            void endRush(run.id, true);
          }}
        />
      </BottomSheet>
    </Page>
  );
}

export default releaseRoute('rush', RushScreen);
