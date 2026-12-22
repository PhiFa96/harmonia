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

/** So lange darf die Audio-Uhr eines laufenden Kontexts stehen, bevor er als eingefroren gilt. */
export const CLOCK_TIMEOUT_MS = 300;
const CLOCK_POLL_MS = 10;

interface ClockContext {
  readonly currentTime: number;
  resume(): Promise<unknown>;
  suspend(): Promise<unknown>;
}

async function clockRuns(context: ClockContext): Promise<boolean> {
  const before = context.currentTime;
  for (let waited = 0; waited < CLOCK_TIMEOUT_MS; waited += CLOCK_POLL_MS) {
    await new Promise<void>((resolve) => setTimeout(resolve, CLOCK_POLL_MS));
    if (context.currentTime !== before) return true;
  }
  return false;
}

/**
 * Safari kann `running` melden, obwohl die Audio-Uhr steht (WebKit-Fehler 276687). Geplante Töne
 * bleiben dann stumm. Einmal anhalten und neu starten hilft meistens; sonst als Fehler melden.
 */
export async function ensureClockRuns(context: ClockContext): Promise<void> {
  if (await clockRuns(context)) return;
  await context.suspend();
  await context.resume();
  if (!(await clockRuns(context))) throw new Error('Audio clock is not running');
}

/**
 * `resume()` kann ohne Ergebnis hängen bleiben, wenn der Browser die Ausgabe unterbrochen hat. Dann
 * gäbe es weder Ton noch Meldung. Nach der Frist oder bei einem Fehler: aufräumen und melden.
 */
export async function resumeWithin(
  resume: () => Promise<void>,
  onFailure: () => void,
  timeoutMs = RESUME_TIMEOUT_MS,
): Promise<void> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => {
      reject(new Error('Audio context did not start'));
    }, timeoutMs);
  });
  try {
    await Promise.race([resume(), timeout]);
  } catch (error) {
    onFailure();
    throw error;
  } finally {
    clearTimeout(timer);
  }
}
