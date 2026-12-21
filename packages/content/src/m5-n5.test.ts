import { describe, expect, it } from 'vitest';
import { catalogue } from './authoring.ts';

/** M5 N5: gesammelte Nacharbeit nach dem Erstdurchgang der Stufen 3–4 (H3-1 bis H4-15). */
const NEW_TASKS: Readonly<Record<string, string>> = {
  'chords.l3.sevenths.lesson3.exercises': 'diatonic-seventh',
  'instruments.l3.families.lesson3.exercises': 'instrument-family',
  'jazzpop.l3.harmony.lesson2.exercises': 'two-five-one',
  'notation.l4.multivoice.lesson3.exercises': 'system-note',
  'rhythm.l4.complex.lesson2.exercises': 'syncopation-stress',
  'rhythm.l4.complex.lesson3.exercises': 'hemiola',
  'chords.l4.extensions.lesson3.exercises': 'chord-doubling',
  'harmony.l4.applied.lesson3.exercises': 'modulation-confirm',
  'satz.l4.voice-leading.lesson3.exercises': 'voice-range',
  'jazzpop.l4.voicings.lesson1.exercises': 'guide-tone',
  'jazzpop.l4.voicings.lesson2.exercises': 'chord-extension',
  'jazzpop.l4.voicings.lesson3.exercises': 'two-five-one',
};

describe('M5 N5: Nacharbeit Stufen 3–4', () => {
  it('hebt den Katalog mindestens auf 49', () => {
    expect(catalogue.contentVersion).toBeGreaterThanOrEqual(49);
  });

  it('jede Lektion ohne Anwendungsaufgabe zum Ziel hat jetzt eine (H3-3, H3-8, H3-11, H4-2–H4-5, H4-9, H4-13)', () => {
    for (const [id, topic] of Object.entries(NEW_TASKS)) {
      const set = catalogue.exerciseSets.find((entry) => entry.id === id);
      const topics = set?.exercises.flatMap(({ spec }) =>
        spec.type === 'CONTEXT_CHOICE' ? spec.params.topics : [],
      );
      expect(topics, id).toContain(topic);
      expect(set?.contentVersion, id).toBeGreaterThanOrEqual(49);
    }
  });

  it('Rhythmusdiktate der Stufen 3–4 wiederholen keine Aufgabe (H3-2, H4-6)', () => {
    for (const id of ['aural.l3.dictation.lesson2', 'aural.l4.preparation.lesson2']) {
      const lesson = catalogue.lessons.find((entry) => entry.id === id);
      expect(lesson?.distinctTasks, id).toBe(true);
    }
  });
});
