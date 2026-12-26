import { SPACE } from '@harmonia/ui';
import { useUiTheme } from '@harmonia/ui/native';
import type { RefObject } from 'react';
import { useEffect } from 'react';
import type { ScrollViewInstance, ViewInstance } from 'react-native';
import { Platform } from 'react-native';

/** Freier Rand über bzw. unter dem gezeigten Abschnitt (pt) */
const MARGIN = SPACE.m;

/**
 * Rückt einen Abschnitt ins Bild, sobald `moment` gilt, und mit jedem weiteren Wert erneut: gerade so weit,
 * dass sein Ende zu sehen ist, aber nie über seinen Anfang hinaus. Ist er schon ganz sichtbar, bleibt die
 * Seite stehen. Mit `toStart` geht es auch zurück nach oben, wenn der Anfang über dem Bildrand liegt.
 */
export function useReveal(
  scroll: RefObject<ScrollViewInstance | null>,
  target: RefObject<ViewInstance | null>,
  moment: boolean | number | string,
  toStart = false,
) {
  const { reduceMotion } = useUiTheme();
  useEffect(() => {
    if (!moment) return;
    // Erst im nächsten Bild stehen die neuen Höhen von Leiste und Abschnitt fest.
    const frame = requestAnimationFrame(() => {
      const view = target.current;
      const port = scroll.current;
      if (!view || !port) return;
      const reveal = (top: number, bottom: number, height: number, offset: number) => {
        const start = top - MARGIN;
        const distance = toStart && start < 0 ? start : Math.min(bottom + MARGIN - height, start);
        if (distance > 0 || (toStart && start < 0))
          port.scrollTo({ y: Math.max(0, offset + distance), animated: !reduceMotion });
      };
      if (Platform.OS === 'web') {
        const element = view as unknown as HTMLElement;
        const container = port as unknown as HTMLElement;
        const box = element.getBoundingClientRect();
        const frameBox = container.getBoundingClientRect();
        reveal(
          box.top - frameBox.top,
          box.bottom - frameBox.top,
          frameBox.height,
          container.scrollTop,
        );
        return;
      }
      port.measure((_x, _y, _width, portHeight, _pageX, portTop) => {
        view.measure((_vx, _vy, _vwidth, viewHeight, _vpageX, viewTop) => {
          const inner = port.getInnerViewRef();
          if (!inner) return;
          view.measureLayout(inner, (_left, contentTop) => {
            const top = viewTop - portTop;
            reveal(top, top + viewHeight, portHeight, contentTop - top);
          });
        });
      });
    });
    return () => {
      cancelAnimationFrame(frame);
    };
  }, [moment, reduceMotion, scroll, target, toStart]);
}
