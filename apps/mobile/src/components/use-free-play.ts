// Frei spielen: Jeder Ton wird sofort zur Note, egal ob er von der Klaviatur oder aus dem Notenbild kommt.
// Jeder Schlüssel behält seine eigene Melodie.

import type { EventRef, FreeLine, FreeLineClef, Pitch, StaffHit } from '@harmonia/notation';
import {
  EMPTY_LINE,
  FREE_LINE_NOTES,
  addNote,
  chooseNote,
  freeLineScore,
  keyboardMidi,
  keyboardSpelling,
  moveNote,
  removeNote,
  stepOf,
} from '@harmonia/notation';
import { useEffect, useMemo, useRef, useState } from 'react';

import { getAudioEngine } from '@/audio';
import { EXAMPLE_BPM } from '@/exercises/play-example';
import type { PianoKeyVoice } from '@/exercises/play-piano-key';
import { startPianoKey } from '@/exercises/play-piano-key';
import { useExercisePlayback } from './use-exercise-playback';
import { useSoundingStep } from './use-sounding-step';

const ONSETS = Array.from({ length: FREE_LINE_NOTES }, (_, index) => (index * 60) / EXAMPLE_BPM);
/** Damit beginnt, wer die erste Note mit den Pfeiltasten oder dem Screenreader setzt: c¹ oder c. */
const START: Readonly<Record<FreeLineClef, Pitch>> = {
  treble: { letter: 'C', alter: 0, octave: 4 },
  bass: { letter: 'C', alter: 0, octave: 3 },
};

export type FreePlay = ReturnType<typeof useFreePlay>;

export function useFreePlay() {
  const [clef, setClef] = useState<FreeLineClef>('treble');
  const [lines, setLines] = useState<Readonly<Record<FreeLineClef, FreeLine>>>({
    treble: EMPTY_LINE,
    bass: EMPTY_LINE,
  });
  const { notes, at } = lines[clef];
  const score = useMemo(() => freeLineScore(notes, clef), [notes, clef]);
  const playback = useExercisePlayback(score);
  const sounding = useSoundingStep(ONSETS, playback.startedAt);
  const voice = useRef<PianoKeyVoice | null>(null);
  const dragged = useRef<Pitch | null>(null);
  useEffect(
    () => () => {
      voice.current?.stop();
    },
    [],
  );

  /** Mehrere Tasten können im selben Augenblick anschlagen, deshalb immer vom neuesten Stand aus */
  const change = (next: (line: FreeLine) => FreeLine) => {
    playback.stop();
    setLines((old) => ({ ...old, [clef]: next(old[clef]) }));
  };
  /** Töne aus dem Notenbild klingen kurz an; die Klaviatur spielt ihre selbst. */
  const sound = (pitch: Pitch) => {
    voice.current?.stop();
    voice.current = startPianoKey(getAudioEngine(), pitch);
    voice.current.release();
  };
  const append = (pitch: Pitch) => {
    sound(pitch);
    change((line) => addNote(line, pitch));
  };
  const replace = (index: number, pitch: Pitch) => {
    sound(pitch);
    change((line) => chooseNote(line, index, pitch));
  };

  return {
    clef,
    score,
    notes,
    /** Nummer des gewählten Tons; −1, solange nichts dasteht */
    at,
    /** Um diesen Ton geht es gerade: beim Anhören der klingende, sonst der gewählte */
    shown: sounding === null ? at : Math.min(sounding, notes.length - 1),
    playback,
    /** Eine Klaviertaste; ihre Schreibweise richtet sich nach dem Ton davor. */
    press: (pitch: Pitch) => {
      change((line) =>
        addNote(line, keyboardSpelling(keyboardMidi(pitch), line.notes[line.notes.length - 1])),
      );
    },
    /** Antippen: hinter den Noten entsteht eine neue, eine vorhandene wird gewählt oder versetzt. */
    tap: ({ measure, step, pitch }: StaffHit) => {
      const old = notes[measure];
      if (!old) append(pitch);
      else replace(measure, stepOf(old, clef) === step ? old : pitch);
    },
    drag: ({ measure }: EventRef, steps: number, done: boolean) => {
      const now = notes[measure];
      const from = dragged.current ?? now;
      if (!now || !from) return;
      dragged.current = done ? null : from;
      const pitch = steps === 0 ? from : moveNote(from, steps, clef);
      // Beim Loslassen klingt derselbe Ton nicht noch einmal.
      if (measure !== at || keyboardMidi(now) !== keyboardMidi(pitch)) sound(pitch);
      change((line) => chooseNote(line, measure, pitch));
    },
    /** Pfeiltasten und Screenreader: einen Schritt höher oder tiefer */
    adjust: ({ measure }: EventRef, steps: 1 | -1) => {
      const old = notes[measure];
      const last = notes[notes.length - 1];
      if (old) replace(measure, moveNote(old, steps, clef));
      else append(last ? moveNote(last, steps, clef) : START[clef]);
    },
    alter: (alter: number) => {
      const old = notes[at];
      if (old) replace(at, { ...old, alter });
    },
    remove: () => {
      change(removeNote);
    },
    clear: () => {
      change(() => EMPTY_LINE);
    },
    switchClef: () => {
      playback.stop();
      setClef(clef === 'treble' ? 'bass' : 'treble');
    },
  };
}
