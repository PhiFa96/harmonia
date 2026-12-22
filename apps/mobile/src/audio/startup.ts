// Start der Klangausgabe: angeglichener Ersatzklang und begrenztes Warten auf den Audio-Kontext.

import type { Instrument } from '@harmonia/audio';
import { SYNTH } from '@harmonia/audio';

/**
 * Der einfache Synthesizer spielt nur, bis die Klavierproben geladen sind. Seine volle Amplitude ist
 * zwei- bis viermal so hoch wie die der Proben; ohne Ausgleich wirkt das Klavier danach fast stumm.
 */
const FALLBACK_LEVEL = 0.4;

export const FALLBACK_INSTRUMENT: Instrument = {
  play: (ctx, output, frequency, when, duration, peak) =>
    SYNTH.play(ctx, output, frequency, when, duration, peak * FALLBACK_LEVEL),
};

/** So lange darf der Browser zum Starten brauchen, bevor die Aufgabe einen Fehler zeigt. */
export const RESUME_TIMEOUT_MS = 4000;

/**
 * `resume()` kann ohne Ergebnis hängen bleiben, wenn der Browser die Ausgabe unterbrochen hat. Dann
 * gäbe es weder Ton noch Meldung. Nach der Frist: aufräumen und als Fehler melden.
 */
export async function resumeWithin(
  resume: () => Promise<void>,
  onTimeout: () => void,
  timeoutMs = RESUME_TIMEOUT_MS,
): Promise<void> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => {
      onTimeout();
      reject(new Error('Audio context did not start'));
    }, timeoutMs);
  });
  try {
    await Promise.race([resume(), timeout]);
  } finally {
    clearTimeout(timer);
  }
}
