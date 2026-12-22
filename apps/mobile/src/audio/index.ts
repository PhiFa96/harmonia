// Klang in der App: eine Engine aus @harmonia/audio auf dem AudioContext von react-native-audio-api
// (iOS/Android nativ, im Web die Web Audio API des Browsers).

import type { AudioEngine } from '@harmonia/audio';
import { createAudioEngine } from '@harmonia/audio';
import { Platform } from 'react-native';
import { AudioContext, AudioManager } from 'react-native-audio-api';
import { create } from 'zustand';

import { webAudioLatency } from './latency';
import { loadPiano } from './piano';
import { FALLBACK_INSTRUMENT, resumeWithin } from './startup.ts';
import { useSettings } from '../state/settings.ts';

/** Klavierproben: laden beim ersten Klang; bis dahin klingt der einfache Synthesizer. */
export type PianoStatus = 'idle' | 'loading' | 'ready' | 'error';

export const usePianoStatus = create<{ readonly status: PianoStatus }>()(() => ({
  status: 'idle',
}));

let engine: AudioEngine | undefined;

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
    const created: AudioEngine = {
      ...base,
      resume: () =>
        resumeWithin(
          () => base.resume(),
          () => {
            // Dieser Kontext startet nicht mehr: Der nächste Versuch bekommt einen frischen.
            if (engine === created) engine = undefined;
            context.close().catch(() => undefined);
          },
        ),
    };
    engine = created;
    usePianoStatus.setState({ status: 'loading' });
    loadPiano(context).then(
      (piano) => {
        created.setInstrument(piano);
        usePianoStatus.setState({ status: 'ready' });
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
useSettings.subscribe((next, previous) => {
  if (next.referenceHz !== previous.referenceHz) {
    engine?.stopAll();
    engine?.setReferenceHz(next.referenceHz);
  }
  if (next.sound !== previous.sound) {
    engine?.stopAll();
    engine?.setVolume(next.sound ? 0.8 : 0);
  }
});
