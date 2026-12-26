// DOM-Pointer und physische Tastatur: nur innerhalb der fokussierten Klaviatur oder ihrer Seite (WCAG 2.1.4).
import type { KeyboardLayout } from '@harmonia/notation';
import { KEYBOARD_SHORTCUTS, keyboardHit } from '@harmonia/notation';
import type { RefObject } from 'react';
import { useEffect, useRef } from 'react';
import type { ViewInstance } from 'react-native';
import { Platform } from 'react-native';

interface WebPianoInput {
  readonly changeSource: (id: string, midi: number | undefined) => void;
  readonly stop: () => void;
  readonly enabled: boolean;
  readonly scrollMode: boolean;
  readonly layout: KeyboardLayout;
  /** Hier gelten die Buchstabentasten, solange der Fokus darin liegt; Standard: nur auf der Klaviatur */
  readonly page?: RefObject<ViewInstance | null> | null;
  /** Halbtöne, um die die Buchstabentasten verschoben sind; Standard: A spielt c¹ */
  readonly transpose?: number;
}

/** Klaviertaste zu einer Buchstabentaste */
function letterKey(code: string, transpose = 0): number | undefined {
  const key = KEYBOARD_SHORTCUTS[code];
  return key === undefined ? undefined : key + transpose;
}

export function useWebPianoInput(canvas: RefObject<ViewInstance | null>, state: WebPianoInput) {
  const input = useRef(state);
  input.current = state;
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const element = canvas.current as unknown as HTMLElement;
    const page = (input.current.page?.current as unknown as HTMLElement | null) ?? element;
    const hit = (event: PointerEvent): number | undefined => {
      const rect = element.getBoundingClientRect();
      return keyboardHit(input.current.layout, event.clientX - rect.left, event.clientY - rect.top)
        ?.midi;
    };
    const down = (event: PointerEvent) => {
      if (input.current.scrollMode || !input.current.enabled || event.button !== 0) return;
      event.preventDefault();
      // Der Fokusrahmen ist nur für die Tastatur da.
      element.focus({ preventScroll: true, focusVisible: false });
      element.setPointerCapture(event.pointerId);
      input.current.changeSource(`pointer:${String(event.pointerId)}`, hit(event));
    };
    const move = (event: PointerEvent) => {
      if (element.hasPointerCapture(event.pointerId)) {
        input.current.changeSource(`pointer:${String(event.pointerId)}`, hit(event));
      }
    };
    const up = (event: PointerEvent) => {
      input.current.changeSource(`pointer:${String(event.pointerId)}`, undefined);
      if (element.hasPointerCapture(event.pointerId))
        element.releasePointerCapture(event.pointerId);
    };
    const keydown = (event: KeyboardEvent) => {
      if (
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        !input.current.enabled ||
        input.current.scrollMode
      )
        return;
      const target = event.target as HTMLElement;
      const focused = target.closest('[data-testid^="piano-key-"]');
      const number =
        event.code === 'Space' || event.code === 'Enter'
          ? Number(focused?.getAttribute('data-testid')?.replace('piano-key-', '') ?? NaN)
          : letterKey(event.code, input.current.transpose);
      if (number === undefined || !input.current.layout.keys.some((key) => key.midi === number))
        return;
      event.preventDefault();
      if (!event.repeat) input.current.changeSource(`key:${event.code}`, number);
    };
    const keyup = (event: KeyboardEvent) => {
      input.current.changeSource(`key:${event.code}`, undefined);
    };
    const click = (event: MouseEvent) => {
      // Pointer spielen beim Berühren; der nachfolgende Klick darf nicht nochmals anschlagen.
      // Screenreader-Klicks (detail = 0) bleiben als kurze Einzelanschläge erreichbar.
      if (event.detail > 0) {
        event.preventDefault();
        event.stopPropagation();
      }
    };
    const focusout = (event: FocusEvent) => {
      const area = event.currentTarget as HTMLElement;
      if (!(event.relatedTarget instanceof Node) || !area.contains(event.relatedTarget))
        input.current.stop();
    };
    const blur = () => {
      input.current.stop();
    };
    const visibility = () => {
      if (document.hidden) input.current.stop();
    };
    element.addEventListener('pointerdown', down);
    element.addEventListener('pointermove', move);
    element.addEventListener('pointerup', up);
    element.addEventListener('pointercancel', up);
    element.addEventListener('lostpointercapture', up);
    page.addEventListener('keydown', keydown);
    page.addEventListener('keyup', keyup);
    element.addEventListener('click', click, true);
    element.addEventListener('focusout', focusout);
    page.addEventListener('focusout', focusout);
    window.addEventListener('blur', blur);
    document.addEventListener('visibilitychange', visibility);
    return () => {
      element.removeEventListener('pointerdown', down);
      element.removeEventListener('pointermove', move);
      element.removeEventListener('pointerup', up);
      element.removeEventListener('pointercancel', up);
      element.removeEventListener('lostpointercapture', up);
      page.removeEventListener('keydown', keydown);
      page.removeEventListener('keyup', keyup);
      element.removeEventListener('click', click, true);
      element.removeEventListener('focusout', focusout);
      page.removeEventListener('focusout', focusout);
      window.removeEventListener('blur', blur);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, []);
}
