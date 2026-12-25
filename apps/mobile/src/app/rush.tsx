import type { RushLeaderboard, RushMode } from '@harmonia/content';
import { AppText, BottomSheet, Button } from '@harmonia/ui/native';
import { randomUUID } from 'expo-crypto';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ScrollViewInstance, ViewInstance } from 'react-native';
import { AppState, Platform } from 'react-native';

import { useAuthState } from '@/auth';
import { GameTask, useGameTask } from '@/components/game-task';
import { Page } from '@/components/page';
import { ProblemCard } from '@/components/problem-card';
import { releaseRoute } from '@/components/release-route';
import { RushHud } from '@/components/rush-hud';
import { RushGuest, RushLobby } from '@/components/rush-lobby';
import { useAction } from '@/components/use-action';
import {
  answerRush,
  endRush,
  refreshRush,
  refreshRushBoard,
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
  const [confirm, setConfirm] = useState(false);
  // Der Lauf, der auf dieser Seite gespielt wurde; nur sein Ergebnis wird gefeiert.
  const [played, setPlayed] = useState<string | null>(null);
  const launch = useAction(useRush);
  const scroll = useRef<ScrollViewInstance>(null);
  const question = useRef<ViewInstance>(null);
  const expiry = useRef<string | null>(null);
  const active = run?.state === 'active';
  if (active && played !== run.id) setPlayed(run.id);
  const game = useGameTask(run, async (index, answer) => {
    if (!run || !active) return false;
    await answerRush(run.id, index, answer);
    const next = useRush.getState();
    return (
      next.owner === owner &&
      next.run?.id === run.id &&
      next.run.index === index + 1 &&
      next.run.last?.answer === answer &&
      !next.error
    );
  });
  const playing = active || game.task?.checked === true;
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
  const shownIndex = game.task?.index;
  useEffect(() => {
    scroll.current?.scrollTo({ y: 0, animated: false });
    if (Platform.OS === 'web' && inSight)
      (question.current as unknown as HTMLElement | null)?.focus({ preventScroll: true });
  }, [run?.id, shownIndex, playing, inSight]);
  const resumedMode = run?.mode;
  useEffect(() => {
    if (resumedMode) setMode(resumedMode);
  }, [run?.id, resumedMode]);
  const board =
    state.owner === owner && state.board?.mode === mode && state.board.scope === scope
      ? state.board
      : null;
  useEffect(() => {
    if (owner && !active && !state.loading && !state.error && !board)
      void refreshRushBoard(mode, scope);
  }, [owner, active, state.loading, state.error, board, mode, scope]);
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
  if (!run || !playing)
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
        starting={launch.busy}
        onStart={() => {
          expiry.current = null;
          // Ging die Antwort auf einen Start verloren, holt „Bestätigten Stand laden“ ihn zurück,
          // ohne ihn noch einmal zu zählen.
          launch.run(() => startRush(randomUUID(), mode));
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
      <GameTask
        state={game}
        scroll={scroll}
        question={question}
        locked={!!state.error || !active}
        continueLabel={t(run.state === 'finished' ? 'rush.showResult' : 'exercise.next')}
      />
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
            game.next();
            setConfirm(false);
            void endRush(run.id, true);
          }}
        />
      </BottomSheet>
    </Page>
  );
}

export default releaseRoute('rush', RushScreen);
