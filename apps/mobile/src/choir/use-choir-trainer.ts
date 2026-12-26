import type { ChoirItem, Evaluation } from '@harmonia/exercises';
import { choirAnswer } from '@harmonia/exercises';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AppState, Platform } from 'react-native';
import { getAudioEngine } from '@/audio';
import { createChoirAudio } from '@/audio/choir';
import { startMicrophone } from '@/microphone/input';
import { useSettings } from '@/state/settings';
import type { ChoirPhase, ChoirState } from './runner';
import { createChoirRunner } from './runner';

const BUSY: readonly ChoirPhase[] = ['requesting', 'checking', 'countIn', 'singing', 'preview'];

interface Options {
  readonly item: ChoirItem;
  readonly answer: string | null;
  readonly result: Evaluation | undefined;
  readonly disabled: boolean;
  /** Ohne Kopfhörer nähme das Mikrofon die Begleitung mit auf. */
  readonly headphones: boolean;
  /** Zusätzlicher Zeitversatz der Wiedergabe in ms */
  readonly delay: number;
  readonly onSelect: (answer: string | null) => void;
  readonly onInspect: (() => void) | undefined;
}

/** Durchläufe und Hörbeispiele einer Choraufgabe. Beim Verlassen und im Hintergrund hält alles an. */
export function useChoirTrainer({
  item,
  answer,
  result,
  disabled,
  headphones,
  delay,
  onSelect,
  onInspect,
}: Options) {
  const sound = useSettings((s) => s.sound);
  const referenceHz = useSettings((s) => s.referenceHz);
  const [state, setState] = useState<ChoirState>({ phase: 'idle', note: -1, beat: 0 });
  const [error, setError] = useState('');
  const focused = useRef(false);
  const mounted = useRef(true);
  const audio = useRef<ReturnType<typeof createChoirAudio> | null>(null);
  const runner = useRef<ReturnType<typeof createChoirRunner> | null>(null);
  const latest = useRef({ onSelect, sound, disabled });
  latest.current = { onSelect, sound, disabled };
  const emptyPendingTake = useMemo(() => {
    if (result || answer === null) return false;
    const samples = choirAnswer(item, answer);
    return samples?.every((row) => row.every((pitch) => pitch === null)) ?? false;
  }, [item, answer, result]);
  // Alte ungewertete Antworten ohne einen einzigen Ton verwerfen, bevor „Prüfen“ möglich ist.
  useLayoutEffect(() => {
    if (!emptyPendingTake || disabled) return;
    latest.current.onSelect(null);
    setError('no-pitch');
  }, [emptyPendingTake, disabled]);
  const stop = useCallback(() => runner.current?.stop(), []);
  useFocusEffect(
    useCallback(() => {
      focused.current = true;
      return () => {
        focused.current = false;
        void stop();
      };
    }, [stop]),
  );
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      const closing = stop();
      void Promise.resolve(closing)
        .then(() => audio.current?.close())
        .catch(() => undefined);
    };
  }, [stop]);
  useEffect(() => {
    void stop();
    runner.current = null;
    audio.current?.engine.setReferenceHz(referenceHz);
  }, [item, referenceHz, stop]);
  useEffect(() => {
    if (disabled || result || !sound) void stop();
  }, [disabled, result, sound, stop]);
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (status) => {
      if (status !== 'active') void stop();
    });
    const visibility = () => {
      if (document.hidden) void stop();
    };
    if (Platform.OS === 'web') document.addEventListener('visibilitychange', visibility);
    return () => {
      subscription.remove();
      if (Platform.OS === 'web') document.removeEventListener('visibilitychange', visibility);
    };
  }, [stop]);
  const start = (mode: 'backing' | 'all' | 'solo') => {
    if (!sound || disabled || (mode === 'backing' && (!headphones || result))) return;
    try {
      getAudioEngine().stopAll();
      audio.current ??= createChoirAudio(referenceHz);
      runner.current ??= createChoirRunner(item, {
        engine: audio.current.engine,
        referenceHz,
        open: (frame, fail) => startMicrophone(frame, fail, { headphones: true }),
        active: () =>
          focused.current &&
          mounted.current &&
          latest.current.sound &&
          !latest.current.disabled &&
          (Platform.OS === 'web' ? !document.hidden : AppState.currentState === 'active'),
        update: (next) => {
          if (mounted.current) setState(next);
        },
        answer: (next) => {
          if (mounted.current) latest.current.onSelect(next);
        },
        error: (reason) => {
          if (mounted.current) setError(reason);
        },
        interval: (callback) => setInterval(callback, 50),
        clear: (id) => {
          clearInterval(id as number);
        },
      });
      if (mode !== 'backing' && !result) onInspect?.();
      void runner.current.start(mode, delay);
    } catch {
      setError(mode === 'backing' ? 'unavailable' : 'preview');
    }
  };
  return {
    state,
    error,
    busy: BUSY.includes(state.phase),
    /** Der Ton ist eingeschaltet und nichts sperrt die Aufgabe. */
    ready: sound && !disabled,
    start,
    stop: () => {
      void stop();
    },
  };
}
