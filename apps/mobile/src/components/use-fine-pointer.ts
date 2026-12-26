import { useEffect, useState } from 'react';
import { Platform } from 'react-native';

const QUERY = '(pointer: fine)';

/** Maus oder Trackpad statt Finger: Tasten dürfen dann schmaler sein. Geräte mit Touchscreen: immer Finger. */
export function useFinePointer(): boolean {
  const [fine, setFine] = useState(
    () => Platform.OS === 'web' && typeof matchMedia === 'function' && matchMedia(QUERY).matches,
  );
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const query = matchMedia(QUERY);
    const change = () => {
      setFine(query.matches);
    };
    change();
    query.addEventListener('change', change);
    return () => {
      query.removeEventListener('change', change);
    };
  }, []);
  return fine;
}
