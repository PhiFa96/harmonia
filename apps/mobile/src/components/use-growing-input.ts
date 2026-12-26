import type { RefObject } from 'react';
import { useLayoutEffect } from 'react';
import type { TextInputInstance } from 'react-native';
import { Platform, useWindowDimensions } from 'react-native';

/**
 * Ein mehrzeiliges Feld wächst auf iOS und Android von selbst mit seinem Text, im Browser nicht. Dort
 * bekommt es nach jeder Änderung die Höhe seines Inhalts; `minHeight` und `maxHeight` begrenzen sie.
 * Gehört in den Baustein, der das Feld zeichnet: In einer Leiste (`Docked`) kommt neuer Text erst einen
 * Schritt später an als in der Seite darüber.
 */
export function useGrowingInput(input: RefObject<TextInputInstance | null>, value: string): void {
  const { width } = useWindowDimensions();
  useLayoutEffect(() => {
    const field =
      Platform.OS === 'web' ? (input.current as unknown as HTMLTextAreaElement | null) : null;
    if (!field) return;
    // Erst ohne eigene Höhe misst der Browser auch kürzeren Text richtig.
    field.style.height = 'auto';
    field.style.height = `${String(field.scrollHeight + field.offsetHeight - field.clientHeight)}px`;
  }, [input, value, width]);
}
