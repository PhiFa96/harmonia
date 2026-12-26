import { PitchTracker } from '@harmonia/audio/pitch-detection';
import type { PitchReading } from '@harmonia/audio/pitch-detection';
import type { VoiceItem } from '@harmonia/exercises';
import { voiceAnswerValues, voiceTargets } from '@harmonia/exercises';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Platform } from 'react-native';
import { useSettings } from '@/state/settings';
import { startMicrophone } from './input';
import type { MicrophoneErrorReason, MicrophoneSession } from './types';
import { MicrophoneError } from './types';

type Phase = 'idle' | 'requesting' | 'listening' | 'error';

interface Options {
  readonly item: VoiceItem;
  readonly answer: string | null;
  /** Nach der Wertung oder während einer Änderung nimmt das Mikrofon nichts mehr auf. */
  readonly locked: boolean;
  readonly onSelect: (answer: string | null) => void;
  readonly onBeforeCapture: () => void;
}

/** Nimmt gesungene oder gespielte Töne einzeln auf. Beim Verlassen und im Hintergrund stoppt das Mikrofon. */
export function useVoiceCapture({ item, answer, locked, onSelect, onBeforeCapture }: Options) {
  const total = voiceTargets(item).length;
  const referenceHz = useSettings((s) => s.referenceHz);
  const [phase, setPhase] = useState<Phase>('idle');
  const [error, setError] = useState<MicrophoneErrorReason | null>(null);
  const [reading, setReading] = useState<Extract<PitchReading, { state: 'stable' }> | null>(null);
  const [recorded, setRecorded] = useState<readonly number[]>(() =>
    answer ? (voiceAnswerValues(answer, total) ?? []) : [],
  );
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
    setReading(null);
    return lifecycle.current;
  }, []);
  useFocusEffect(
    useCallback(
      () => () => {
        void stop();
      },
      [stop],
    ),
  );
  useEffect(() => {
    if (locked) void stop();
  }, [locked, stop]);
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active' && session.current) void stop();
    });
    return () => {
      subscription.remove();
    };
  }, [stop]);
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const onVisibility = () => {
      if (document.hidden) void stop();
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [stop]);

  const start = async () => {
    if (locked || phase === 'requesting' || phase === 'listening') return;
    onBeforeCapture();
    const ticket = ++revision.current;
    const tracker = new PitchTracker(referenceHz);
    let lastAt = -Infinity;
    const fail = (reason: MicrophoneErrorReason) => {
      if (revision.current !== ticket) return;
      void stop();
      setError(reason);
      setPhase('error');
    };
    setError(null);
    setPhase('requesting');
    const open = async () => {
      if (revision.current !== ticket) return;
      try {
        const opened = await startMicrophone((samples, rate, atMs) => {
          if (revision.current !== ticket) return;
          try {
            const next = tracker.analyze(samples, rate, atMs);
            if (atMs - lastAt >= 100 || next.state !== 'stable') {
              setReading(next.state === 'stable' ? next : null);
              lastAt = atMs;
            }
          } catch {
            fail('unavailable');
          }
        }, fail);
        if (
          revision.current !== ticket ||
          (Platform.OS === 'web' ? document.hidden : AppState.currentState === 'background')
        ) {
          await opened.stop();
          if (revision.current === ticket) void stop();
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

  /** Gehaltener Ton in Hundertsteln eines Halbtons, wie er in der Antwort steht */
  const heard = reading ? Math.round(reading.midi * 100 + reading.cents) : null;
  const take = () => {
    if (heard === null || locked || recorded.length >= total) return;
    const next = [...recorded, heard];
    setRecorded(next);
    setReading(null);
    const complete = next.length === total;
    onSelect(complete ? `voice:${next.map(String).join(',')}` : null);
    if (complete) void stop();
  };
  const clear = () => {
    setRecorded([]);
    setReading(null);
    onSelect(null);
  };
  return { phase, error, total, heard, recorded, start, stop, take, clear };
}
