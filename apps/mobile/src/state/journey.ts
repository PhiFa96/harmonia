import type { HistoryEraId } from '@harmonia/content';
import { create } from 'zustand';

interface JourneyState {
  /** Beendete Stationen der Zeitreise, nur bis zum Schließen der App: Die Vorschau speichert keinen Lernstand. */
  readonly visited: readonly HistoryEraId[];
  readonly visit: (station: HistoryEraId) => void;
  readonly restart: () => void;
}

export const useJourney = create<JourneyState>()((set) => ({
  visited: [],
  visit: (station) => {
    set(({ visited }) => (visited.includes(station) ? {} : { visited: [...visited, station] }));
  },
  restart: () => {
    set({ visited: [] });
  },
}));
