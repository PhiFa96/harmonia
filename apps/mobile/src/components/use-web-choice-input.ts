import type { RefObject } from 'react';
import { useEffect, useRef } from 'react';
import type { ViewInstance } from 'react-native';
import { Platform } from 'react-native';

/** RN Web aktiviert role=radio nicht mit Leertaste. Eine fokussierte Gruppe folgt daher der Radio-Bedienung. */
export function useWebChoiceInput(
  group: RefObject<ViewInstance | null>,
  options: {
    readonly choices: readonly string[];
    readonly enabled: boolean;
    readonly select: (value: string) => void;
    /** Pfeile/Pos1/Ende bewegen nur den Fokus, z. B. wenn Auswählen einen Dialog schließt (WCAG 3.2.2). */
    readonly focusOnly?: boolean;
    /** Die gewählte Antwort; Enter darauf ruft `submit` auf, wie in einem HTML-Formular. */
    readonly selected?: string | null;
    readonly submit?: () => void;
  },
) {
  const current = useRef(options);
  current.current = options;
  useEffect(() => {
    if (Platform.OS !== 'web' || !options.enabled) return;
    const element = group.current as unknown as HTMLElement | null;
    if (!element) return;
    const keydown = (event: KeyboardEvent) => {
      if (!current.current.enabled || event.altKey || event.ctrlKey || event.metaKey) return;
      const target = (event.target as HTMLElement).closest<HTMLElement>('[role="radio"]');
      if (!target || !element.contains(target)) return;
      const all = Array.from(element.querySelectorAll<HTMLElement>('[role="radio"]'));
      // Schon versuchte Antworten sind gesperrt; die Pfeiltasten springen darüber hinweg.
      const radios = all.filter((radio) => radio.getAttribute('aria-disabled') !== 'true');
      const index = radios.indexOf(target);
      if (index < 0) return;
      let next = index;
      switch (event.key) {
        case ' ':
        case 'Enter':
          break;
        case 'ArrowRight':
        case 'ArrowDown':
          next = (index + 1) % radios.length;
          break;
        case 'ArrowLeft':
        case 'ArrowUp':
          next = (index + radios.length - 1) % radios.length;
          break;
        case 'Home':
          next = 0;
          break;
        case 'End':
          next = radios.length - 1;
          break;
        default:
          return;
      }
      event.preventDefault();
      event.stopPropagation();
      if (event.repeat && (event.key === ' ' || event.key === 'Enter')) return;
      const radio = radios[next];
      const value = radio && current.current.choices[all.indexOf(radio)];
      if (event.key === 'Enter' && current.current.submit && value === current.current.selected) {
        current.current.submit();
        return;
      }
      if (current.current.focusOnly && event.key !== ' ' && event.key !== 'Enter') {
        radio?.focus({ preventScroll: true });
        return;
      }
      if (value !== undefined) {
        current.current.select(value);
        radio?.focus({ preventScroll: true });
      }
    };
    // Vor PressResponder abfangen, damit Enter nicht zusätzlich dessen onPress auslöst.
    element.addEventListener('keydown', keydown, true);
    return () => {
      element.removeEventListener('keydown', keydown, true);
    };
  }, [group, options.enabled]);
}
