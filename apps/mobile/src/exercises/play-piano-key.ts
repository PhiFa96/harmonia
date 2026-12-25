import type { AudioEngine, Playback } from '@harmonia/audio';

/**
 * Gleiche Grundlautstärke wie die Hörbeispiele, mit Reserve für mehrere gehaltene Tasten.
 * Der frühere Wert 0,25 lag rund 10 dB unter den Beispielen und war über Laptop-Lautsprecher kaum
 * zu hören.
 */
export const PIANO_KEY_VELOCITY = 0.6;
/** Auch ein kurzer Mausklick (oft unter 100 ms) soll als Ton erkennbar sein. */
export const MINIMUM_KEY_MS = 400;

/** One held key; the caller owns the stop on release. */
export function playPianoKey(
  engine: AudioEngine,
  pitch: Parameters<AudioEngine['playPitch']>[0],
): Playback {
  return engine.playPitch(pitch, { duration: 4, velocity: PIANO_KEY_VELOCITY, keys: true });
}

export interface PianoKeyVoice {
  /** Taste losgelassen: klingt mindestens MINIMUM_KEY_MS ab dem tatsächlichen Einsatz. */
  release(): void;
  /** Sofort still, z. B. bei Navigation, Sperre oder erneutem Anschlag. */
  stop(): void;
}

/**
 * Spielt eine Taste. Steht die Audio-Uhr noch (erster Klang, Safari nach einer Unterbrechung),
 * beginnt der Ton erst nach dem Start; sonst wäre ein kurzer Anschlag schon vorher beendet.
 */
export function startPianoKey(
  engine: AudioEngine,
  pitch: Parameters<AudioEngine['playPitch']>[0],
  onEnd: () => void = () => undefined,
): PianoKeyVoice {
  let voice: Playback | undefined;
  let startedAt = 0;
  let released = false;
  let ended = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const stop = () => {
    if (ended) return;
    ended = true;
    if (timer) clearTimeout(timer);
    voice?.stop();
    onEnd();
  };
  const finish = () => {
    const remaining = MINIMUM_KEY_MS - (Date.now() - startedAt);
    if (remaining <= 0) stop();
    else timer = setTimeout(stop, remaining);
  };
  const begin = () => {
    if (ended) return;
    voice = playPianoKey(engine, pitch);
    startedAt = Date.now();
    if (released) finish();
  };
  if (engine.context.state === 'running') {
    begin();
    // Prüft nebenbei, ob die Uhr wirklich läuft, und startet sie sonst neu.
    engine.resume().catch(stop);
  } else engine.resume().then(begin, stop);
  return {
    release: () => {
      if (released || ended) return;
      released = true;
      if (voice) finish();
    },
    stop,
  };
}
