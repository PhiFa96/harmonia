import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

/** Ist die Seite gerade vorn? Eingaben im Hintergrund (z. B. hinter einer Meldung) bleiben gesperrt. */
export function useScreenFocused(): boolean {
  const [focused, setFocused] = useState(true);
  useFocusEffect(
    useCallback(() => {
      setFocused(true);
      return () => {
        setFocused(false);
      };
    }, []),
  );
  return focused;
}
