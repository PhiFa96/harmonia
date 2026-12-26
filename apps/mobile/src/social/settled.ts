/** Ausschnitt eines Zustands, der gerade beim Server nachfragt oder nicht */
export interface Loading {
  readonly getState: () => { readonly loading: boolean };
  readonly subscribe: (listener: (state: { readonly loading: boolean }) => void) => () => void;
}

/** Wartet eine laufende Abfrage ab. Während sie läuft, nimmt der Zustand keine neue Aktion an. */
export function settled(store: Loading): Promise<void> {
  if (!store.getState().loading) return Promise.resolve();
  return new Promise((resolve) => {
    const stop = store.subscribe((next) => {
      if (next.loading) return;
      stop();
      resolve();
    });
  });
}
