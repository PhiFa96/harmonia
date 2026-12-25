import type { ExerciseSpec } from '@harmonia/exercises';
import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ScrollViewInstance, ViewInstance } from 'react-native';
import { AppState, Platform } from 'react-native';

import { useAuthState } from '@/auth';
import { DuelHud, useDuelPhase } from '@/components/duel-hud';
import { DuelGuest, DuelLobby } from '@/components/duel-lobby';
import { DuelCountdown, DuelOut } from '@/components/duel-stages';
import { LIVES } from '@/components/game-hud';
import { GameTask, useGameTask } from '@/components/game-task';
import { Page } from '@/components/page';
import { ProblemCard } from '@/components/problem-card';
import { releaseRoute } from '@/components/release-route';
import { useAction } from '@/components/use-action';
import { answerDuel, broadcastDuel, findDuel, refreshDuel, useDuel, watchDuel } from '@/state/duel';

/** Abstand der Abfragen (ms), falls eine Nachricht des Gegenübers ausbleibt */
const POLL = 4000;

function DuelScreen() {
  const { t } = useTranslation();
  const { invite } = useLocalSearchParams<{ invite?: string }>();
  const actor = useAuthState((s) => s.session?.user.id ?? null);
  const state = useDuel();
  const action = useAction(useDuel);
  const view = actor && state.owner === actor ? state.view : null;
  const game = view?.phase === 'game' ? view : null;
  const active = game?.state === 'active';
  const phase = useDuelPhase(game);
  // Das Duell, das auf dieser Seite gespielt wurde; nur sein Ergebnis wird gefeiert.
  const [played, setPlayed] = useState<string | null>(null);
  if (active && played !== game.id) setPlayed(game.id);
  // Eine Meldung bleibt stehen, bis die nächste Abfrage beantwortet ist. Sonst blinkt sie.
  const [error, setError] = useState(state.error);
  if (!state.loading && error !== state.error) setError(state.error);
  const scroll = useRef<ScrollViewInstance>(null);
  const title = useRef<ViewInstance>(null);
  const position = useMemo(
    () =>
      game && {
        id: game.id,
        index: game.own.index,
        question: game.question && {
          ...game.question,
          spec: game.question.spec as ExerciseSpec,
        },
      },
    [game],
  );
  const task = useGameTask(position, async (index, answer) => {
    if (!game) return false;
    await answerDuel(game.id, index, answer);
    const next = useDuel.getState();
    const confirmed =
      next.owner === actor &&
      next.view?.phase === 'game' &&
      next.view.id === game.id &&
      next.view.own.index === index + 1 &&
      next.view.last?.answer === answer &&
      !next.error;
    if (confirmed) void broadcastDuel(game.id);
    return confirmed;
  });
  useFocusEffect(
    useCallback(() => {
      if (actor) void refreshDuel();
    }, [actor]),
  );
  useEffect(() => {
    if (!actor) return;
    const timer = setInterval(() => {
      const current = useDuel.getState().view;
      if (current?.phase === 'queue') void findDuel();
      else void refreshDuel();
    }, POLL);
    const listener = AppState.addEventListener('change', (next) => {
      if (next === 'active') void refreshDuel();
    });
    return () => {
      clearInterval(timer);
      listener.remove();
    };
  }, [actor]);
  const activeGame = active ? game.id : null;
  useEffect(() => {
    if (activeGame === null) return;
    return watchDuel(activeGame, () => {
      void refreshDuel();
    });
  }, [activeGame]);
  const over = active && phase === 'over';
  useEffect(() => {
    if (over) void refreshDuel();
  }, [over]);
  const shownIndex = task.task?.index;
  const stage = view?.phase;
  const inSight = played !== null && played === game?.id;
  useEffect(() => {
    scroll.current?.scrollTo({ y: 0, animated: false });
    if (Platform.OS === 'web' && inSight)
      (title.current as unknown as HTMLElement | null)?.focus({ preventScroll: true });
  }, [active, inSight, phase, shownIndex, stage]);
  if (!actor) return <DuelGuest />;
  const problem =
    // Wer keine gültige Einladung hat, liest den Grund direkt am Feld.
    error === null || error === 'missing' ? null : (
      <ProblemCard
        text={t(error === 'source' ? 'rush.source' : error === 'fast' ? 'rush.fast' : 'duel.error')}
        action={{
          label: t('duel.reload'),
          disabled: state.loading,
          onPress: () => {
            void refreshDuel();
          },
        }}
      />
    );
  if (!active)
    return (
      <DuelLobby
        scroll={scroll}
        view={view}
        justPlayed={inSight}
        titleRef={title}
        // Nach dem Spiel ist die Einladung aus dem Link verbraucht.
        invited={played === null && typeof invite === 'string' ? invite : ''}
        problem={problem}
        action={action}
      />
    );
  const out = game.own.mistakes >= LIVES && task.task?.checked !== true;
  return (
    <Page
      ref={scroll}
      title={t(`duel.kind_${game.kind}`)}
      headerSpread
      pinned={
        <>
          <DuelHud game={game} />
          {problem}
        </>
      }
    >
      {phase === 'countdown' ? (
        <DuelCountdown game={game} />
      ) : out ? (
        <DuelOut />
      ) : (
        <GameTask
          state={task}
          scroll={scroll}
          question={title}
          locked={phase !== 'running' || error !== null}
          continueLabel={t('exercise.next')}
        />
      )}
    </Page>
  );
}

export default releaseRoute('duel', DuelScreen);
