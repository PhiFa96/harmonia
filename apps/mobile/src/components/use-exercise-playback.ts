import type { Playback } from '@harmonia/audio';
import type { ExerciseItem } from '@harmonia/exercises';
import type { Score } from '@harmonia/notation';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { getAudioEngine } from '@/audio';
import { useSettings } from '@/state/settings';
import { canPlayExercise, exercisePlaybackMs, playExercise } from '@/exercises/exercise-playback';
import { EXAMPLE_BPM } from '@/exercises/play-example';

/** Es klingt immer nur ein Beispiel: Ein neues hält das zuletzt gestartete an. */
let stopActive: (() => void) | null = null;

/** Keine automatische Wiedergabe. Ein verspätetes resume() darf nach dem Verlassen nicht klingen. */
export function useExercisePlayback(
  item: ExerciseItem | Score | undefined,
  bpm = EXAMPLE_BPM,
  task = false,
) {
  const current = useRef(item);
  current.current = item;
  const focused = useRef(true);
  const appActive = useRef(
    AppState.currentState !== 'background' && AppState.currentState !== 'inactive',
  );
  const request = useRef(0);
  const playback = useRef<Playback | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [heard, setHeard] = useState(false);
  const [error, setError] = useState(false);
  const sound = useSettings((s) => s.sound),
    referenceHz = useSettings((s) => s.referenceHz);
  const stop = useCallback(() => {
    request.current++;
    playback.current?.stop();
    playback.current = null;
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    setStartedAt(null);
  }, []);
  useEffect(() => {
    stop();
    setHeard(false);
    setError(false);
  }, [item, bpm, stop, sound, referenceHz]);
  useFocusEffect(
    useCallback(() => {
      focused.current = true;
      return () => {
        focused.current = false;
        stop();
      };
    }, [stop]),
  );
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      appActive.current = state === 'active';
      if (!appActive.current) stop();
    });
    return () => {
      subscription.remove();
      stop();
    };
  }, [stop]);
  const play = async (rhythmBpm?: number) => {
    if (!useSettings.getState().sound) {
      setError(true);
      return;
    }
    const canPlay = () => focused.current && appActive.current;
    if (!item || !canPlayExercise(item) || !canPlay()) return;
    if (stopActive !== stop) stopActive?.();
    stopActive = stop;
    stop();
    setError(false);
    const token = request.current;
    try {
      const engine = getAudioEngine();
      await engine.resume();
      if (token !== request.current || current.current !== item || !canPlay()) return;
      playback.current = playExercise(engine, item, bpm, rhythmBpm, task);
      setStartedAt(playback.current.startTime);
      setHeard(true);
      timer.current = setTimeout(
        () => {
          playback.current = null;
          timer.current = null;
          setStartedAt(null);
        },
        exercisePlaybackMs(engine, item, playback.current),
      );
    } catch {
      if (token === request.current && current.current === item) setError(true);
    }
  };
  return {
    play,
    stop,
    playing: startedAt !== null,
    /** Zeit der Audio-Uhr beim ersten Ton, solange etwas klingt */
    startedAt,
    heard,
    error,
  };
}
