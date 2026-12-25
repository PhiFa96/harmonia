import { useUiTheme } from '@harmonia/ui/native';
import { useEffect, useState } from 'react';

/** So lange (ms) bleibt die gelbe Note auf einem Ton. */
const STEP = 600;

/**
 * Beim Warten wandert die gelbe Note durch eine kleine Melodie. Gibt an, wo sie gerade steht;
 * „Bewegung reduzieren“ lässt sie auf dem ersten Ton.
 */
export function useWanderingNote(count: number): number {
  const { reduceMotion } = useUiTheme();
  const [current, setCurrent] = useState(0);
  useEffect(() => {
    if (reduceMotion) return;
    const timer = setInterval(() => {
      setCurrent((index) => (index + 1) % count);
    }, STEP);
    return () => {
      clearInterval(timer);
    };
  }, [count, reduceMotion]);
  return current;
}
