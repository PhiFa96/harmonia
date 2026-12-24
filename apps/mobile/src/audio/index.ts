// Klang in der App: eine Engine aus @harmonia/audio auf dem AudioContext von react-native-audio-api
// (iOS/Android nativ, im Web die Web Audio API des Browsers).

import type { AudioEngine, Instrument } from '@harmonia/audio';
import { createAudioEngine } from '@harmonia/audio';
import type { Pitch } from '@harmonia/notation';
import { Platform } from 'react-native';
import { AudioContext, AudioManager } from 'react-native-audio-api';
import { create } from 'zustand';

import { webAudioLatency } from './latency';
import { loadClick, loadPiano, loadStrings } from './instruments';
import { ensureClockRuns, FALLBACK_INSTRUMENT, resumeWithin } from './startup.ts';
import { useSettings } from '../state/settings.ts';

/** Klavierproben: laden beim ersten Klang; bis dahin klingt der einfache Synthesizer. */
export type PianoStatus = 'idle' | 'loading' | 'ready' | 'error';

export const usePianoStatus = create<{ readonly status: PianoStatus }>()(() => ({
  status: 'idle',
}));

let engine: AudioEngine | undefined;
let suspend: (() => Promise<void>) | undefined;
/** Wählt das Instrument der Übungen; lädt die Streicher erst, wenn jemand sie nutzt. */
let applyInstrument: (() => Promise<void>) | undefined;

/**
 * Klang-Engine, beim ersten Aufruf erzeugt. Im Web erst aus einer Nutzeraktion heraus aufrufen
 * (Autoplay-Regeln), danach `resume()`.
 */
export function getAudioEngine(): AudioEngine {
  if (!engine) {
    if (Platform.OS === 'ios') {
      // F12: Ton klingt auch bei Stummschalter („playback“), wie es die Human Interface Guidelines für
      // ausdrücklich gestartete Wiedergabe vorsehen. Wer gerade nicht hören kann, überspringt Hörübungen
      // in der Übung selbst (P1.19). „mixWithOthers“: andere Musik läuft weiter.
      AudioManager.setSystemOptions({
        ios: { category: 'playback', mode: 'default', options: ['mixWithOthers'] },
      });
    }
    const context = new AudioContext();
    const base = createAudioEngine(context, {
      instrument: FALLBACK_INSTRUMENT,
      room: true,
      referenceHz: useSettings.getState().referenceHz,
      volume: useSettings.getState().sound ? 0.8 : 0,
      // Als Pfeilfunktionen: Browser verlangen beim Aufruf `window` als `this` („Illegal invocation“)
      timers: {
        setInterval: (callback, ms) => setInterval(callback, ms),
        clearInterval: (handle) => {
          clearInterval(handle as number);
        },
      },
      reportedLatency: () => webAudioLatency(context),
    });
    // Mehrere schnelle Anschläge teilen sich einen Start und dieselbe Prüfung der Uhr.
    let starting: Promise<void> | undefined;
    const created: AudioEngine = {
      ...base,
      resume: () =>
        (starting ??= resumeWithin(
          async () => {
            await base.resume();
            if (Platform.OS === 'web') await ensureClockRuns(context);
          },
          () => {
            // Dieser Kontext startet nicht mehr: Der nächste Versuch bekommt einen frischen.
            if (engine === created) engine = undefined;
            context.close().catch(() => undefined);
          },
        ).finally(() => {
          starting = undefined;
        })),
    };
    engine = created;
    suspend = () => context.suspend().then(() => undefined);
    usePianoStatus.setState({ status: 'loading' });
    let piano: Instrument | undefined;
    let strings: Promise<Instrument> | undefined;
    applyInstrument = async () => {
      if (!piano) return;
      if (useSettings.getState().exerciseInstrument === 'piano') {
        created.setInstrument(piano);
        return;
      }
      strings ??= loadStrings(context);
      try {
        const loaded = await strings;
        if (useSettings.getState().exerciseInstrument === 'strings') created.setInstrument(loaded);
      } catch (error) {
        // Das Klavier klingt weiter; die nächste Auswahl versucht es erneut.
        strings = undefined;
        console.warn('Streicherproben konnten nicht geladen werden', error);
      }
    };
    loadClick(context).then(
      (click) => {
        created.setClick(click);
      },
      (error: unknown) => {
        console.warn('Metronomklang konnte nicht geladen werden', error);
      },
    );
    loadPiano(context).then(
      (loaded) => {
        piano = loaded;
        created.setKeys(loaded);
        created.setInstrument(loaded);
        usePianoStatus.setState({ status: 'ready' });
        void applyInstrument?.();
      },
      (error: unknown) => {
        // Klang bleibt nutzbar (Synthesizer); Fehler sichtbar machen, bis es ein Fehlerprotokoll gibt (Sentry)
        console.warn('Klavierproben konnten nicht geladen werden', error);
        usePianoStatus.setState({ status: 'error' });
      },
    );
  }
  return engine;
}

/** Kurze Hörprobe nach der Wahl eines Instruments; ein Fehler lässt nur die Probe aus. */
export async function previewInstrument(): Promise<void> {
  if (!useSettings.getState().sound) return;
  try {
    const active = getAudioEngine();
    await active.resume();
    await applyInstrument?.();
    active.stopAll();
    const chord: readonly Pitch[] = [
      { letter: 'C', alter: 0, octave: 4 },
      { letter: 'E', alter: 0, octave: 4 },
      { letter: 'G', alter: 0, octave: 4 },
      { letter: 'C', alter: 0, octave: 5 },
    ];
    const start = active.context.currentTime + 0.05;
    chord.forEach((pitch, index) => {
      active.playPitch(pitch, { when: start + index * 0.4, duration: 0.4 });
    });
    active.playChord(chord, { when: start + 1.6, duration: 1.8 });
  } catch (error) {
    console.warn('Hörprobe nicht möglich', error);
  }
}

if (Platform.OS === 'web' && typeof document !== 'undefined') {
  // Safari verliert den Ton manchmal nach einem Tabwechsel (WebKit-Fehler 276687). Im Hintergrund
  // spielt Harmonia nichts; der nächste Klang startet den angehaltenen Kontext über `resume()` neu.
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden || !engine) return;
    engine.stopAll();
    suspend?.().catch(() => undefined);
  });
}

useSettings.subscribe((next, previous) => {
  if (next.referenceHz !== previous.referenceHz) {
    engine?.stopAll();
    engine?.setReferenceHz(next.referenceHz);
  }
  if (next.exerciseInstrument !== previous.exerciseInstrument) void applyInstrument?.();
  if (next.sound !== previous.sound) {
    engine?.stopAll();
    engine?.setVolume(next.sound ? 0.8 : 0);
  }
});
