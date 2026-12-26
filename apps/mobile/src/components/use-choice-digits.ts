import type { RefObject } from 'react';
import { useEffect, useRef } from 'react';
import type { ViewInstance } from 'react-native';
import { Platform } from 'react-native';
import { focusOn } from './focus-on';

/**
 * Am Rechner wählen die Ziffern 1–9 eine Antwort. Das gilt nur, solange der Fokus auf der Seite der
 * Aufgabe liegt (WCAG 2.1.4), und nie beim Tippen in ein Textfeld.
 */
export function useChoiceDigits(
  page: RefObject<ViewInstance | null> | null,
  group: RefObject<ViewInstance | null>,
  options: {
    readonly choices: readonly string[];
    readonly enabled: boolean;
    readonly select: (value: string) => void;
  },
) {
  const current = useRef(options);
  current.current = options;
  useEffect(() => {
    if (Platform.OS !== 'web' || !options.enabled) return;
    const element = page?.current as unknown as HTMLElement | null | undefined;
    if (!element) return;
    const keydown = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
      if (!/^[1-9]$/.test(event.key)) return;
      if ((event.target as HTMLElement).closest('input, textarea, select')) return;
      const index = Number(event.key) - 1;
      const value = current.current.choices[index];
      if (!current.current.enabled || value === undefined) return;
      event.preventDefault();
      current.current.select(value);
      const element = group.current as unknown as HTMLElement | null;
      const keys = element?.querySelectorAll<HTMLElement>('[role="radio"], [role="button"]') ?? [];
      focusOn(Array.from(keys)[index]);
    };
    element.addEventListener('keydown', keydown);
    return () => {
      element.removeEventListener('keydown', keydown);
    };
  }, [group, options.enabled, page]);
}
