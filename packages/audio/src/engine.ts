// Klang-Engine: Töne, Intervalle, Akkorde, Sequenzen und Metronom auf der Audio-Uhr.
// Plattformneutral: Die App übergibt den AudioContext (Browser oder react-native-audio-api).

import type { Pitch } from '@harmonia/theory';
import { frequency } from '@harmonia/theory';

import type { BeatClock } from './clock.ts';
import { startBeatClock } from './clock.ts';
import type { AudioContextLike, GainLike, Timers } from './context.ts';
import type { Chime } from './chime.ts';
import { scheduleChime } from './chime.ts';
import { connectRoom } from './room.ts';
import type { Instrument, Voice } from './voice.ts';
import { SYNTH, SYNTH_CLICK } from './voice.ts';

export interface AudioEngineOptions {
  /** Kammerton a¹ in Hz. Standard: 440. */
  readonly referenceHz?: number;
  /** Gesamtlautstärke 0–1. Standard: 0,8. */
  readonly volume?: number;
  /** Timer der Plattform (setInterval/clearInterval); Tests übergeben eigene. */
  readonly timers: Timers;
  /** Vom System gemeldete Latenz, falls der Kontext sie nicht selbst anbietet (z. B. hinter einer Hülle). */
  readonly reportedLatency?: () => { readonly base?: number; readonly output?: number };
  /** Klang der Töne (Standard: einfacher Synthesizer). */
  readonly instrument?: Instrument;
  /** Klang des Metronoms (Standard: synthetischer Klick). */
  readonly click?: Instrument;
  /** Kleiner Raum um die Töne; das Metronom bleibt trocken. Standard: aus. */
  readonly room?: boolean;
}

export interface PlayOptions {
  /** Audio-Zeit; ohne Angabe sofort. */
  readonly when?: number;
  /** Klingdauer in Sekunden. Standard: 1,5. */
  readonly duration?: number;
  /** Lautstärke 0–1. Standard: 0,8. */
  readonly velocity?: number;
  /** Auf der Klaviatur spielen, auch wenn für Beispiele ein anderes Instrument gewählt ist. */
  readonly keys?: boolean;
}

export interface ChordOptions extends PlayOptions {
  /** Abstand zwischen den Tönen (Sekunden) für ein Arpeggio von unten nach oben; 0 = gleichzeitig. */
  readonly arpeggio?: number;
}

export interface SequenceEvent {
  /** Töne des Ereignisses; leer = Pause. */
  readonly pitches: readonly Pitch[];
  /** Dauer in Schlägen. */
  readonly beats: number;
}

export interface SequenceOptions {
  /** Schläge pro Minute. */
  readonly tempo: number;
  /** Metronom mitlaufen lassen; Zahl = Schläge pro Takt (erster Schlag betont). */
  readonly metronome?: number;
  /** Vorzähler in Schlägen (nur Metronom). Standard: 0. */
  readonly countIn?: number;
}

export interface Playback {
  /** Audio-Zeit des ersten Klangs. */
  readonly startTime: number;
  /** Audio-Zeit, zu der alles verklungen ist. */
  readonly endTime: number;
  /** playPitch/playInterval/playChord: eigene Stimmen stoppen; stopAll stoppt die gesamte Engine. */
  stop(): void;
}

export interface LatencyInfo {
  readonly sampleRate: number;
  /** Vom System gemeldete Latenz in Sekunden (nur Browser). Ersetzt keine Messung am Gerät. */
  readonly base?: number;
  readonly output?: number;
}

export interface AudioEngine {
  readonly context: AudioContextLike;
  /** Nach einer Nutzeraktion aufrufen: Browser starten den Klang erst dann (Autoplay-Regeln). */
  resume(): Promise<void>;
  playPitch(pitch: Pitch, options?: PlayOptions): Playback;
  playInterval(
    lower: Pitch,
    upper: Pitch,
    mode: 'melodic' | 'harmonic',
    options?: PlayOptions,
  ): Playback;
  playChord(pitches: readonly Pitch[], options?: ChordOptions): Playback;
  playSequence(events: readonly SequenceEvent[], options: SequenceOptions): Playback;
  /** Ein einzelner Metronomschlag; stoppt wie playPitch nur sich selbst. */
  playClick(accent: boolean, options?: Pick<PlayOptions, 'when' | 'velocity'>): Playback;
  /** Klangzeichen der App (richtig, falsch, geschafft) in der eingestellten Stimmung. */
  playChime(chime: Chime): Playback;
  startMetronome(tempo: number, beatsPerBar: number): Playback;
  /** Alles sofort beenden (mit kurzer Ausblendung gegen Knacken). */
  stopAll(): void;
  /** Instrument wechseln, z. B. sobald die Klavierproben geladen sind. Gilt für neue Töne. */
  setInstrument(instrument: Instrument): void;
  /** Klang für `keys`; ohne Angabe gilt das normale Instrument. */
  setKeys(instrument: Instrument | undefined): void;
  /** Metronomklang wechseln. Gilt für neue Schläge. */
  setClick(click: Instrument): void;
  setReferenceHz(referenceHz: number): void;
  setVolume(volume: number): void;
  latency(): LatencyInfo;
}

const DEFAULT_DURATION = 1.5;
const DEFAULT_VELOCITY = 0.8;
const CLICK = { duration: 0.05, peak: 0.6 } as const;
const CLICK_HZ = { accent: 1500, beat: 1000 } as const;
/** Kleiner Vorlauf für geplante Abläufe, damit der erste Ton nicht schon vorbei ist. */
const LEAD = 0.05;

export function createAudioEngine(ctx: AudioContextLike, options: AudioEngineOptions): AudioEngine {
  let referenceHz = options.referenceHz ?? 440;
  const timers = options.timers;
  let instrument = options.instrument ?? SYNTH;
  const master: GainLike = ctx.createGain();
  master.gain.value = options.volume ?? 0.8;
  master.connect(ctx.destination);
  let keysInstrument: Instrument | undefined;
  let clickInstrument = options.click ?? SYNTH_CLICK;
  /** Eingang der Töne: direkt zur Ausgabe oder zusätzlich in den Raum. */
  const tones = options.room ? connectRoom(ctx, master) : master;

  const active = new Set<Voice>();
  const clocks = new Set<BeatClock>();

  const release = (voice: Voice): void => {
    voice.source.disconnect();
    voice.envelope.disconnect();
    voice.extra?.forEach((node) => node.disconnect());
    active.delete(voice);
  };

  /** Verklungene Stimmen abhängen, damit sie freigegeben werden können. */
  const prune = (): void => {
    const now = ctx.currentTime;
    for (const voice of active) {
      if (voice.end < now) {
        release(voice);
      }
    }
  };

  const tone = (
    hz: number,
    when: number,
    duration: number,
    peak: number,
    velocity: number,
    keys = false,
  ): Voice => {
    prune();
    const voice = ((keys ? keysInstrument : undefined) ?? instrument).play(
      ctx,
      tones,
      hz,
      when,
      duration,
      peak,
      velocity,
    );
    active.add(voice);
    return voice;
  };

  const click = (accent: boolean, when: number, peak: number = CLICK.peak): Voice => {
    prune();
    const hz = accent ? CLICK_HZ.accent : CLICK_HZ.beat;
    const voice = clickInstrument.play(ctx, master, hz, when, CLICK.duration, peak);
    active.add(voice);
    return voice;
  };

  const playback = (startTime: number, endTime: number, stop: () => void): Playback => ({
    startTime,
    endTime,
    stop,
  });

  const playChord = (pitches: readonly Pitch[], opts: ChordOptions = {}): Playback => {
    const start = opts.when ?? ctx.currentTime;
    const duration = opts.duration ?? DEFAULT_DURATION;
    const arpeggio = opts.arpeggio ?? 0;
    // Gleichzeitige Töne leiser, damit die Summe nicht übersteuert
    const velocity = opts.velocity ?? DEFAULT_VELOCITY;
    const peak = velocity / Math.sqrt(Math.max(1, pitches.length));
    const sorted = [...pitches].sort((a, b) => frequency(a) - frequency(b));
    const voices = sorted.map((p, i) =>
      tone(frequency(p, referenceHz), start + i * arpeggio, duration, peak, velocity, opts.keys),
    );
    const end = start + Math.max(0, sorted.length - 1) * arpeggio + duration;
    // Loslassen einer Klaviertaste darf die anderen Finger oder das Metronom nicht abschalten.
    return playback(start, end, () => {
      stopVoices(voices);
    });
  };

  function stopVoices(voices: Iterable<Voice>): void {
    const now = ctx.currentTime;
    if (!Number.isFinite(now) || now < 0) {
      // A lost/invalid clock cannot schedule a fade. Disconnect immediately, even if the
      // device already refused stop(), so shutdown can still release the microphone.
      for (const voice of voices) {
        if (!active.has(voice)) continue;
        try {
          voice.source.stop();
        } catch {
          // Disconnecting the route below silences even an already closed source.
        }
        release(voice);
      }
      return;
    }
    for (const voice of voices) {
      if (!active.has(voice)) continue;
      if (voice.end <= now) {
        release(voice);
        continue;
      }
      // Kurz ausblenden statt hart abschneiden (sonst knackt es), dann stoppen
      voice.envelope.gain.cancelScheduledValues(now);
      voice.envelope.gain.setValueAtTime(voice.envelope.gain.value, now);
      voice.envelope.gain.linearRampToValueAtTime(0, now + 0.02);
      voice.source.stop(now + 0.03);
      // Noch bis zum Ende der Ausblendung behalten; prune hängt sie beim nächsten Ton ab.
      active.delete(voice);
      active.add({ ...voice, end: Math.min(voice.end, now + 0.03) });
    }
  }

  function stopAll(): void {
    for (const clock of clocks) clock.stop();
    clocks.clear();
    stopVoices([...active]);
  }

  const startClock = (
    tempo: number,
    startAt: number,
    beats: number | undefined,
    beatsPerBar: number,
    offset = 0,
  ): BeatClock => {
    const clock = startBeatClock(ctx, timers, {
      tempo,
      startAt,
      ...(beats !== undefined ? { beats } : {}),
      onBeat: (beat, time) => {
        click((beat + offset) % beatsPerBar === 0, time);
      },
    });
    clocks.add(clock);
    return clock;
  };

  return {
    context: ctx,
    resume: async () => {
      if (ctx.state !== 'running') {
        await ctx.resume();
      }
    },
    playPitch: (pitch, opts = {}) => playChord([pitch], opts),
    playInterval: (lower, upper, mode, opts = {}) => {
      if (mode === 'harmonic') {
        return playChord([lower, upper], opts);
      }
      const duration = opts.duration ?? 1;
      const start = opts.when ?? ctx.currentTime;
      const peak = opts.velocity ?? DEFAULT_VELOCITY;
      const voices = [
        tone(frequency(lower, referenceHz), start, duration, peak, peak, opts.keys),
        tone(frequency(upper, referenceHz), start + duration, duration, peak, peak, opts.keys),
      ];
      return playback(start, start + 2 * duration, () => {
        stopVoices(voices);
      });
    },
    playChord,
    playSequence: (events, opts) => {
      const period = 60 / opts.tempo;
      const countIn = opts.countIn ?? 0;
      const clickStart = ctx.currentTime + LEAD;
      const start = clickStart + countIn * period;
      let beat = 0;
      let end = start;
      for (const event of events) {
        const when = start + beat * period;
        const duration = event.beats * period;
        const peak = DEFAULT_VELOCITY / Math.sqrt(Math.max(1, event.pitches.length));
        for (const p of event.pitches) {
          // Etwas kürzer als der Notenwert, damit gleiche Töne hintereinander getrennt klingen
          tone(frequency(p, referenceHz), when, duration * 0.95, peak, DEFAULT_VELOCITY);
        }
        beat += event.beats;
        end = Math.max(end, when + duration);
      }
      if (opts.metronome !== undefined) {
        startClock(opts.tempo, clickStart, countIn + Math.ceil(beat), opts.metronome);
      }
      return playback(start, end, stopAll);
    },
    playClick: (accent, opts = {}) => {
      const start = opts.when ?? ctx.currentTime;
      const voice = click(accent, start, opts.velocity);
      return playback(start, start + CLICK.duration, () => {
        stopVoices([voice]);
      });
    },
    playChime: (chime) => {
      prune();
      const start = ctx.currentTime;
      const voices = scheduleChime(ctx, tones, chime, start, referenceHz);
      for (const voice of voices) active.add(voice);
      return playback(start, Math.max(...voices.map((voice) => voice.end)), () => {
        stopVoices(voices);
      });
    },
    startMetronome: (tempo, beatsPerBar) => {
      const start = ctx.currentTime + LEAD;
      const clock = startClock(tempo, start, undefined, beatsPerBar);
      return playback(start, Infinity, () => {
        clock.stop();
        clocks.delete(clock);
      });
    },
    stopAll,
    setInstrument: (next) => {
      instrument = next;
    },
    setKeys: (next) => {
      keysInstrument = next;
    },
    setClick: (next) => {
      clickInstrument = next;
    },
    setReferenceHz: (next) => {
      if (!Number.isFinite(next) || next <= 0) throw new Error('Invalid reference frequency');
      referenceHz = next;
    },
    setVolume: (next) => {
      if (!Number.isFinite(next) || next < 0 || next > 1) throw new Error('Invalid volume');
      master.gain.value = next;
    },
    latency: () => {
      const reported = options.reportedLatency?.() ?? {
        base: ctx.baseLatency,
        output: ctx.outputLatency,
      };
      return {
        sampleRate: ctx.sampleRate,
        ...(reported.base !== undefined ? { base: reported.base } : {}),
        ...(reported.output !== undefined ? { output: reported.output } : {}),
      };
    },
  };
}
