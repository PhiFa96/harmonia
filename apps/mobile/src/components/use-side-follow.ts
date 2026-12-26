import { SPACE } from '@harmonia/ui';
import type { RefObject } from 'react';
import { useEffect, useRef } from 'react';
import type { NativeScrollEvent, NativeSyntheticEvent, ScrollViewInstance } from 'react-native';

/** Gut lesbarer Bereich: So weit darf die Stelle nach rechts wandern, dorthin springt sie zurück. */
const READING = { end: 0.75, start: 0.2 } as const;

/**
 * Schiebt ein breites Notenbild beim Abspielen mit. Es bewegt sich erst, wenn die klingende Stelle den
 * gut lesbaren Bereich verlässt; dazwischen steht es still.
 */
export function useSideFollow(
  scroll: RefObject<ScrollViewInstance | null>,
  /** Linke Kante der klingenden Stelle (pt); `undefined`, solange nichts spielt */
  x: number | undefined,
  viewport: number,
): (event: NativeSyntheticEvent<NativeScrollEvent>) => void {
  const offset = useRef(0);
  useEffect(() => {
    if (x === undefined || viewport <= 0) return;
    if (x <= offset.current + viewport * READING.end && x >= offset.current + SPACE.m) return;
    const target = Math.max(0, x - viewport * READING.start);
    if (target === offset.current) return;
    offset.current = target;
    scroll.current?.scrollTo({ x: target, animated: false });
  }, [scroll, viewport, x]);
  return (event) => {
    offset.current = event.nativeEvent.contentOffset.x;
  };
}
