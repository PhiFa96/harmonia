import { useState } from 'react';

import type { Loading } from '@/social/settled';
import { settled } from '@/social/settled';

export interface Action {
  readonly busy: boolean;
  readonly run: (work: () => Promise<void>) => void;
}

/**
 * Führt eine Aktion nach der laufenden Abfrage aus. Solange sperrt `busy` die Tasten; die
 * regelmäßigen Abfragen im Hintergrund sperren sie nicht, sonst flackern sie.
 */
export function useAction(store: Loading): Action {
  const [busy, setBusy] = useState(false);
  return {
    busy,
    run: (work) => {
      if (busy) return;
      setBusy(true);
      void settled(store)
        .then(work)
        .finally(() => {
          setBusy(false);
        });
    },
  };
}
