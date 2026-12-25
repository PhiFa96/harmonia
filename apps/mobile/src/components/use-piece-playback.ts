import type { Playback } from '@harmonia/audio';
import type { FollowPlan, Score } from '@harmonia/notation';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { getAudioEngine } from '@/audio';
import { playPiece } from '@/exercises/play-piece';
import { useSettings } from '@/state/settings';

const TICK_MS = 40;

/** Spielt ein Stück und meldet auf der Audio-Uhr, welcher Schritt des Notenbilds gerade klingt. */
export function usePiecePlayback(score: Score, plan: FollowPlan, bpm: number) {
  const request = useRef(0);
  const playback = useRef<Playback | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const usable = useRef(true);
  const [step, setStep] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState(false);
  const sound = useSettings((s) => s.sound),
    referenceHz = useSettings((s) => s.referenceHz),
    instrument = useSettings((s) => s.exerciseInstrument);
  const stop = useCallback(() => {
    request.current++;
    playback.current?.stop();
    playback.current = null;
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
    setPlaying(false);
    setStep(null);
  }, []);
  useEffect(() => stop, [score, plan, bpm, sound, referenceHz, instrument, stop]);
  useFocusEffect(
    useCallback(() => {
      usable.current = true;
      return () => {
        usable.current = false;
        stop();
      };
    }, [stop]),
  );
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active') stop();
    });
    return () => {
      subscription.remove();
    };
  }, [stop]);
  const play = async (range: { readonly from: number; readonly to: number }) => {
    stop();
    setError(false);
    if (!useSettings.getState().sound) {
      setError(true);
      return;
    }
    const token = request.current;
    try {
      const engine = getAudioEngine();
      await engine.resume();
      if (token !== request.current || !usable.current) return;
      const started = playPiece(engine, score, plan, bpm, range);
      playback.current = started;
      setPlaying(true);
      timer.current = setInterval(() => {
        const now = engine.context.currentTime - (engine.latency().output ?? 0);
        if (now >= started.endTime) {
          stop();
          return;
        }
        const at = now - started.startTime + started.offset;
        if (now < started.startTime) return;
        let index = plan.steps.findIndex((entry) => entry.atSeconds > at + 1e-6);
        index = (index < 0 ? plan.steps.length : index) - 1;
        setStep(Math.max(0, index));
      }, TICK_MS);
    } catch {
      if (token === request.current) {
        stop();
        setError(true);
      }
    }
  };
  return { play, stop, playing, step, error };
}
