import { resolveLesson } from '@harmonia/content';
import { catalogue } from '@harmonia/content/catalogue';
// Ausschließlich der für diese Build-Variante ausgelieferte Katalog, ohne Fortschrittsfreischaltung.
export const firstLesson = resolveLesson(catalogue, catalogue.lessons[0]?.id ?? '');

/** Fehlende ID erhält den bisherigen Einstieg; leere, doppelte oder unbekannte IDs nicht. */
export function selectedLesson(id: unknown) {
  if (id === undefined) return firstLesson;
  return typeof id === 'string' && id.length > 0 ? resolveLesson(catalogue, id) : undefined;
}
