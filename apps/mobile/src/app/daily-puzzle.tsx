import { lessonDay, nextPuzzleReset } from '@harmonia/content';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ScrollViewInstance, ViewInstance } from 'react-native';
import { AppState, Platform } from 'react-native';

import { useAuthState } from '@/auth';
import { GameTask, useGameTask } from '@/components/game-task';
import { Page } from '@/components/page';
import { ProblemCard } from '@/components/problem-card';
import { PuzzleGuest, PuzzleLobby } from '@/components/puzzle-lobby';
import { releaseRoute } from '@/components/release-route';
import { settled } from '@/social/settled';
import { answerDailyPuzzle, refreshDailyPuzzle, useDailyPuzzle } from '@/state/daily-puzzle';
import { deviceTimeZone } from '@/state/motivation';

function DailyPuzzleScreen() {
  const { t } = useTranslation();
  const actor = useAuthState((state) => state.session?.user.id ?? null);
  const state = useDailyPuzzle();
  const [clock, setClock] = useState(Date.now());
  // Konto und Tag, für die das Rätsel auf dieser Seite geöffnet wurde
  const [opened, setOpened] = useState<string | null>(null);
  const scroll = useRef<ScrollViewInstance>(null);
  const title = useRef<ViewInstance>(null);
  const timeZone = deviceTimeZone() || 'UTC';
  const lastZone = useRef(timeZone);
  const day = lessonDay(clock, timeZone);
  const view = actor && state.owner === actor && state.view?.day === day ? state.view : null;
  const load = useCallback(() => {
    if (actor) void refreshDailyPuzzle(deviceTimeZone() || 'UTC');
  }, [actor]);
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );
  useEffect(() => {
    let midnight: ReturnType<typeof setTimeout> | undefined;
    const armMidnight = () => {
      if (midnight) clearTimeout(midnight);
      const zone = deviceTimeZone() || 'UTC';
      midnight = setTimeout(
        () => {
          setClock(Date.now());
          load();
          armMidnight();
        },
        Math.max(1, nextPuzzleReset(Date.now(), zone) - Date.now() + 25),
      );
    };
    armMidnight();
    const timer = setInterval(() => {
      const now = Date.now();
      setClock(now);
      const current = useDailyPuzzle.getState().view;
      const zone = deviceTimeZone() || 'UTC';
      if (lastZone.current !== zone) armMidnight();
      if (actor && (lastZone.current !== zone || current?.day !== lessonDay(now, zone))) load();
      lastZone.current = zone;
    }, 15000);
    const listener = AppState.addEventListener('change', (next) => {
      if (next === 'active') {
        setClock(Date.now());
        load();
      }
    });
    return () => {
      if (midnight) clearTimeout(midnight);
      clearInterval(timer);
      listener.remove();
    };
  }, [actor, load]);
  const position = useMemo(
    () =>
      view && {
        id: view.day,
        index: view.completed ? 1 : 0,
        question: view.question && { ...view.question, difficulty: view.difficulty ?? 1 },
      },
    [view],
  );
  const task = useGameTask(position, async (_index, answer) => {
    // Eine laufende Abfrage würde die Antwort sonst verschlucken.
    await settled(useDailyPuzzle);
    await answerDailyPuzzle(day, timeZone, answer);
    const next = useDailyPuzzle.getState();
    return next.owner === actor && next.view?.day === day && next.view.completed && !next.error;
  });
  const key = `${actor ?? ''}:${day}`;
  const playing = opened === key && task.task !== null;
  const done = opened === key && view?.completed === true;
  useEffect(() => {
    scroll.current?.scrollTo({ y: 0, animated: false });
    if (Platform.OS === 'web' && (playing || done))
      (title.current as unknown as HTMLElement | null)?.focus({ preventScroll: true });
  }, [done, playing]);
  if (!actor) return <PuzzleGuest day={day} timeZone={timeZone} />;
  const problem = state.error ? (
    <ProblemCard
      text={t(
        state.error === 'day'
          ? 'puzzle.newDay'
          : state.error === 'zone'
            ? 'puzzle.zone'
            : state.error === 'rate'
              ? 'puzzle.rate'
              : 'puzzle.error',
      )}
      action={{ label: t('puzzle.reload'), disabled: state.loading, onPress: load }}
    />
  ) : null;
  if (!playing)
    return (
      <PuzzleLobby
        scroll={scroll}
        titleRef={title}
        day={day}
        timeZone={timeZone}
        view={view}
        justPlayed={done}
        problem={problem}
        onStart={() => {
          setOpened(key);
        }}
      />
    );
  return (
    <Page ref={scroll} title={t('puzzle.title')} headerSpread>
      {problem}
      <GameTask
        state={task}
        scroll={scroll}
        question={title}
        progress={t('puzzle.oneAttempt')}
        locked={state.error !== null}
        continueLabel={t('rush.showResult')}
      />
    </Page>
  );
}

export default releaseRoute('dailyPuzzle', DailyPuzzleScreen);
