// Kurze Klangzeichen nach einer Antwort und am Ende einer Lektion.

import type { Chime } from '@harmonia/audio';

import { getAudioEngine } from './index';
import { useSettings } from '../state/settings.ts';

/** Startet der Klang erst später (z. B. blockierter Browser), passt das Zeichen nicht mehr zur Antwort. */
const LATEST_MS = 400;

/** Zugabe zur sichtbaren Rückmeldung: Fehler beim Klang bleiben ohne Folgen und ohne Meldung. */
export function playAnswerSound(chime: Chime): void {
  const { sound, answerSounds } = useSettings.getState();
  if (!sound || !answerSounds) return;
  const asked = Date.now();
  try {
    const engine = getAudioEngine();
    engine
      .resume()
      .then(() => {
        if (Date.now() - asked <= LATEST_MS) engine.playChime(chime);
      })
      .catch(() => undefined);
  } catch {
    // Kein Audio-Kontext verfügbar
  }
}
