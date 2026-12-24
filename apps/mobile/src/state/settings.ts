// Globaler Zustand für Einstellungen (Zustand). Serverdaten laufen später über TanStack Query.

import type { AppLocale } from '@harmonia/i18n';
import { Platform } from 'react-native';
import { create } from 'zustand';

/** Erscheinungsbild: wie das System, immer hell oder immer dunkel */
export type Appearance = 'system' | 'light' | 'dark';

/** Klang der Hörübungen; Lerntexte, Klaviatur und Rhythmus klingen immer auf dem Klavier. */
export const EXERCISE_INSTRUMENTS = ['piano', 'strings'] as const;
export type ExerciseInstrument = (typeof EXERCISE_INSTRUMENTS)[number];

interface SettingsState {
  readonly noteNaming: 'auto' | 'de' | 'intl';
  readonly harmonySystem: 'functions' | 'roman' | 'both';
  readonly sound: boolean;
  readonly referenceHz: number;
  readonly exerciseInstrument: ExerciseInstrument;
  /** Kurze Klangzeichen nach Antworten und am Ende einer Lektion */
  readonly answerSounds: boolean;
  readonly setExerciseInstrument: (value: ExerciseInstrument) => void;
  readonly setAnswerSounds: (value: boolean) => void;
  readonly setNoteNaming: (value: SettingsState['noteNaming']) => void;
  readonly setHarmonySystem: (value: SettingsState['harmonySystem']) => void;
  readonly setSound: (value: boolean) => void;
  readonly setReferenceHz: (value: number) => void;
  /** Gewählte Sprache; null = wie das Gerät */
  readonly locale: AppLocale | null;
  readonly appearance: Appearance;
  /** „Bewegung reduzieren“ in der App; die Systemeinstellung gilt zusätzlich */
  readonly reduceMotion: boolean;
  readonly haptics: boolean;
  readonly setLocale: (locale: AppLocale | null) => void;
  readonly setAppearance: (appearance: Appearance) => void;
  readonly setReduceMotion: (reduceMotion: boolean) => void;
  readonly setHaptics: (haptics: boolean) => void;
}

export const useSettings = create<SettingsState>()((set) => ({
  noteNaming: 'auto',
  harmonySystem: 'both',
  sound: true,
  referenceHz: 440,
  exerciseInstrument: 'piano',
  // iOS spielt auch bei Stummschalter (F12). Das passt für Musik, die man selbst startet, aber nicht
  // für ungefragte Klangzeichen; dort bleiben sie aus, bis man sie einschaltet.
  answerSounds: Platform.OS !== 'ios',
  setExerciseInstrument: (exerciseInstrument) => {
    set({ exerciseInstrument });
  },
  setAnswerSounds: (answerSounds) => {
    set({ answerSounds });
  },
  setNoteNaming: (noteNaming) => {
    set({ noteNaming });
  },
  setHarmonySystem: (harmonySystem) => {
    set({ harmonySystem });
  },
  setSound: (sound) => {
    set({ sound });
  },
  setReferenceHz: (referenceHz) => {
    if (Number.isInteger(referenceHz) && referenceHz >= 415 && referenceHz <= 466)
      set({ referenceHz });
  },
  locale: null,
  appearance: 'system',
  reduceMotion: false,
  haptics: true,
  setLocale: (locale) => {
    set({ locale });
  },
  setAppearance: (appearance) => {
    set({ appearance });
  },
  setReduceMotion: (reduceMotion) => {
    set({ reduceMotion });
  },
  setHaptics: (haptics) => {
    set({ haptics });
  },
}));
