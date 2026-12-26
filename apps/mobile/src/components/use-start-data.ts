import { useEffect, useState } from 'react';

import { useLearningState } from '@/state/learning';
import { useMotivation } from '@/state/motivation';

/** So lange wartet das Startbild höchstens (ms), z. B. wenn die Anmeldung bei schlechtem Netz dauert. */
const LIMIT = 2000;

/** Lernstand und Tagesziel sind da. Vorher fehlen „Lernen“, „Üben“ und „Profil“ Karten, die später nachrutschen. */
export function useStartData(): boolean {
  const learning = useLearningState((state) => state.phase !== 'loading');
  const motivation = useMotivation((state) => state.phase !== 'loading');
  const [late, setLate] = useState(false);
  const loaded = learning && motivation;
  useEffect(() => {
    if (loaded) return undefined;
    const timer = setTimeout(() => {
      setLate(true);
    }, LIMIT);
    return () => {
      clearTimeout(timer);
    };
  }, [loaded]);
  return loaded || late;
}
