// Stimmgerät: Mikrofon, Tonhöhe und Lautstärke. Der Ton wird nur auf dem Gerät ausgewertet.

import { PitchTracker } from '@harmonia/audio/pitch-detection';
import type { PitchReading } from '@harmonia/audio/pitch-detection';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Platform } from 'react-native';

import { startMicrophone } from '@/microphone/input';
import { MicrophoneError } from '@/microphone/types';
import type { MicrophoneErrorReason, MicrophoneSession } from '@/microphone/types';
import { useSettings } from '@/state/settings';

export type TunerPhase = 'idle' | 'requesting' | 'listening' | 'error';
/** Erkannter Ton: nächste Taste, Frequenz und Abweichung von dieser Taste */
export type TunerTone = Pick<Extract<PitchReading, { state: 'stable' }>, 'midi' | 'hz' | 'cents'>;

/** So oft wechselt die Anzeige höchstens (ms). */
const REFRESH_MS = 100;

interface Heard {
  readonly reading: PitchReading | null;
  /** Letzter erkannter Ton; er bleibt stehen, wenn es wieder still wird. */
  readonly tone: TunerTone | null;
}
const NOTHING: Heard = { reading: null, tone: null };

export function useTuner() {
  const referenceHz = useSettings((s) => s.referenceHz);
  const [phase, setPhase] = useState<TunerPhase>('idle');
  const [error, setError] = useState<MicrophoneErrorReason | null>(null);
  const [heard, setHeard] = useState<Heard>(NOTHING);
  const session = useRef<MicrophoneSession | null>(null);
  const revision = useRef(0);
  const lifecycle = useRef<Promise<void>>(Promise.resolve());
  const stop = useCallback(() => {
    revision.current++;
    const active = session.current;
    session.current = null;
    lifecycle.current = lifecycle.current
      .catch(() => undefined)
      .then(async () => {
        if (active) await active.stop();
      })
      .catch(() => undefined);
    setPhase('idle');
    setError(null);
    setHeard(NOTHING);
  }, []);
  useFocusEffect(
    useCallback(
      () => () => {
        stop();
      },
      [stop],
    ),
  );
  useEffect(() => {
    const listener = AppState.addEventListener('change', (state) => {
      if (state !== 'active' && session.current) stop();
    });
    return () => {
      listener.remove();
    };
  }, [stop]);
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const onVisibility = () => {
      if (document.hidden) stop();
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [stop]);

  const start = async () => {
    if (phase === 'requesting' || phase === 'listening') return;
    const ticket = ++revision.current;
    const tracker = new PitchTracker(referenceHz);
    let publishedAt = -Infinity;
    let publishedState: PitchReading['state'] | null = null;
    const fail = (reason: MicrophoneErrorReason) => {
      if (revision.current !== ticket) return;
      stop();
      setError(reason);
      setPhase('error');
    };
    setError(null);
    setHeard(NOTHING);
    setPhase('requesting');
    const open = async () => {
      if (revision.current !== ticket) return;
      try {
        const opened = await startMicrophone((samples, rate, atMs) => {
          if (revision.current !== ticket) return;
          try {
            const reading = tracker.analyze(samples, rate, atMs);
            if (reading.state === publishedState && atMs - publishedAt < REFRESH_MS) return;
            publishedAt = atMs;
            publishedState = reading.state;
            setHeard((before) => ({
              reading,
              tone: reading.state === 'stable' ? reading : before.tone,
            }));
          } catch {
            fail('unavailable');
          }
        }, fail);
        if (
          revision.current !== ticket ||
          (Platform.OS === 'web' ? document.hidden : AppState.currentState === 'background')
        ) {
          await opened.stop();
          if (revision.current === ticket) stop();
          return;
        }
        session.current = opened;
        setPhase('listening');
      } catch (cause) {
        fail(cause instanceof MicrophoneError ? cause.reason : 'unavailable');
      }
    };
    lifecycle.current = lifecycle.current.catch(() => undefined).then(open);
    await lifecycle.current;
  };

  return { phase, error, ...heard, start, stop };
}
