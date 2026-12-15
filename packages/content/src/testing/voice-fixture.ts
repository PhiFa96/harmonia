import type { ContentCatalogue } from '../catalogue-schema.ts';
import { catalogue } from '../authoring.ts';

/**
 * Testkatalog mit Mikrofonaufgaben. Seit ADR 0088/0089 enthält der Katalog außerhalb der
 * Chor-Einheit keine Sing- oder Nachspielaufgaben mehr. Die Überspringregel aus ADR 0037
 * gilt aber weiter. Diese Kopie gibt `aural.l3.dictation.lesson3` deshalb den früheren
 * Aufgabenmix: 4 Diktate und 4 Rhythmusdiktate, dazu 2 × SIGHT_SING und 2 × PLAY_BACK.
 */
export const VOICE_FIXTURE_LESSON = 'aural.l3.dictation.lesson3';

export function voiceFixtureCatalogue(): ContentCatalogue {
  const copy = structuredClone<ContentCatalogue>(catalogue);
  const lesson = copy.lessons.find((entry) => entry.id === VOICE_FIXTURE_LESSON);
  const set = copy.exerciseSets.find((entry) => entry.id === `${VOICE_FIXTURE_LESSON}.exercises`);
  if (!lesson || !set) throw new Error('Testlektion fehlt');
  delete (lesson as { distinctTasks?: boolean }).distinctTasks;
  (set as { exercises: unknown }).exercises = [
    { spec: { type: 'MELODY_DICTATION', params: { level: 2 } }, count: 4 },
    { spec: { type: 'RHYTHM_DICTATION', params: { level: 2 } }, count: 4 },
    { spec: { type: 'SIGHT_SING', params: { level: 3 } }, count: 2 },
    { spec: { type: 'PLAY_BACK', params: { level: 3, intervals: ['M2', 'm3', 'P4'] } }, count: 2 },
  ];
  return copy;
}
