import type { RefObject } from 'react';
import { useEffect, useRef } from 'react';
import type { ViewInstance } from 'react-native';
import { Platform } from 'react-native';
import { focusOn } from './focus-on';

/**
 * Eine Gruppe von Knöpfen als ein Halt der Tabulatortaste (WAI-ARIA `toolbar`): Pfeile, Pos1 und Ende
 * bewegen den Fokus. Der Aufrufer gibt nur dem gemeldeten Knopf `tabIndex` 0.
 */
export function useWebToolbarInput(
  group: RefObject<ViewInstance | null>,
  onFocusIndex: (index: number) => void,
) {
  const current = useRef(onFocusIndex);
  current.current = onFocusIndex;
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const element = group.current as unknown as HTMLElement | null;
    if (!element) return;
    const keydown = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const buttons = Array.from(element.querySelectorAll<HTMLElement>('[role="button"]'));
      const index = buttons.indexOf(event.target as HTMLElement);
      if (index < 0) return;
      let next: number;
      switch (event.key) {
        case 'ArrowRight':
        case 'ArrowDown':
          next = Math.min(buttons.length - 1, index + 1);
          break;
        case 'ArrowLeft':
        case 'ArrowUp':
          next = Math.max(0, index - 1);
          break;
        case 'Home':
          next = 0;
          break;
        case 'End':
          next = buttons.length - 1;
          break;
        default:
          return;
      }
      event.preventDefault();
      event.stopPropagation();
      current.current(next);
      focusOn(buttons[next]);
    };
    element.addEventListener('keydown', keydown);
    return () => {
      element.removeEventListener('keydown', keydown);
    };
  }, [group]);
}
