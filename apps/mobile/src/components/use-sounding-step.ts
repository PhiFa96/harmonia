import { useEffect, useState } from 'react';
import { getAudioEngine } from '@/audio';

const TICK_MS = 40;

/** Nummer des letzten Einsatzes bis zu diesem Zeitpunkt; `null` vor dem ersten */
export function stepAt(onsets: readonly number[], seconds: number): number | null {
  const next = onsets.findIndex((onset) => onset > seconds + 1e-6);
  const step = (next < 0 ? onsets.length : next) - 1;
  return step < 0 ? null : step;
}

/**
 * Was klingt gerade? Maßgeblich ist die Audio-Uhr, der Timer fragt sie nur ab.
 * `startedAt` ist ihre Zeit beim ersten Ton, `null` heißt: Es spielt nichts.
 */
export function useSoundingStep(
  onsets: readonly number[],
  startedAt: number | null,
): number | null {
  const [step, setStep] = useState<number | null>(null);
  useEffect(() => {
    if (startedAt === null) return;
    const timer = setInterval(() => {
      const engine = getAudioEngine();
      const heard = engine.context.currentTime - (engine.latency().output ?? 0);
      setStep(stepAt(onsets, heard - startedAt));
    }, TICK_MS);
    return () => {
      clearInterval(timer);
      setStep(null);
    };
  }, [onsets, startedAt]);
  return step;
}
