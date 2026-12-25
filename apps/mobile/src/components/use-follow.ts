import { SPACE } from '@harmonia/ui';
import type { RefObject } from 'react';
import { useRef, useState } from 'react';
import type { ScrollViewInstance, ViewInstance } from 'react-native';

import { useReveal } from './use-reveal';

/** Wer weiter als so viel (pt) zurückscrollt, liest dort und wird nicht mehr mitgezogen. */
const SLACK = SPACE.xxl;

/**
 * Hält einen wachsenden Abschnitt im Bild, z. B. eine Antwort, die gerade geschrieben wird. Zurückscrollen
 * hält das Mitlaufen an, wieder nach unten scrollen setzt es fort.
 */
export function useFollow(
  scroll: RefObject<ScrollViewInstance | null>,
  target: RefObject<ViewInstance | null>,
  /** Ändert sich mit jedem Stück, das dazukommt */
  moment: string,
): {
  /** Gehört an `onOffset` der Seite */
  readonly onOffset: (offset: number) => void;
  /** Folgt ab jetzt wieder, z. B. nach einer neuen Frage */
  readonly resume: () => void;
} {
  const furthest = useRef(0);
  const [reading, setReading] = useState(false);
  useReveal(scroll, target, reading ? false : moment);
  return {
    onOffset: (offset) => {
      furthest.current = Math.max(furthest.current, offset);
      setReading(offset < furthest.current - SLACK);
    },
    resume: () => {
      furthest.current = 0;
      setReading(false);
    },
  };
}
