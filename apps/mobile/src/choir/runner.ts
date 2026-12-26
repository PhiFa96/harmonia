import type { AudioEngine, Playback } from '@harmonia/audio';
import { PitchTracker } from '@harmonia/audio/pitch-detection';
import { CHOIR_BINS, choirEvents, createChoirCollector } from '@harmonia/exercises';
import type { ChoirItem } from '@harmonia/exercises';
import type { MicrophoneSession, OnMicrophoneError, OnPcmFrame } from '../microphone/types';
import { createPcmHealth } from '../microphone/health';
import { createChoirClock } from './clock';

export type ChoirPhase =
  'idle' | 'requesting' | 'checking' | 'countIn' | 'singing' | 'preview' | 'done' | 'error';
export interface ChoirState {
  readonly phase: ChoirPhase;
  readonly note: number;
  readonly beat: number;
}
interface Dependencies {
  readonly engine: AudioEngine;
  readonly open: (frame: OnPcmFrame, error: OnMicrophoneError) => Promise<MicrophoneSession>;
  readonly referenceHz: number;
  readonly active: () => boolean;
  readonly update: (state: ChoirState) => void;
  readonly answer: (answer: string | null) => void;
  readonly error: (reason: string) => void;
  readonly interval: (callback: () => void) => unknown;
  readonly clear: (handle: unknown) => void;
  readonly now?: () => number;
}
// Serialize permission/open/close across trainer instances, including navigation during permission.
let microphoneLifecycle: Promise<void> = Promise.resolve();
export function createChoirRunner(item: ChoirItem, deps: Dependencies) {
  let revision = 0,
    timer: unknown,
    microphone: MicrophoneSession | undefined;
  let playback: Playback | undefined;
  let cancelReadiness: (() => void) | undefined;
  const clock = deps.now ?? (() => performance.now());
  let lastState: ChoirState | undefined;
  const update = (phase: ChoirPhase, note = -1, beat = 0) => {
    if (lastState?.phase === phase && lastState.note === note && lastState.beat === beat) return;
    lastState = { phase, note, beat };
    deps.update(lastState);
  };
  const stop = () => {
    revision++;
    cancelReadiness?.();
    cancelReadiness = undefined;
    if (timer !== undefined) deps.clear(timer);
    timer = undefined;
    try {
      playback?.stop();
    } catch {
      // Losing the output device must not skip closing the independent microphone.
    }
    playback = undefined;
    const current = microphone;
    microphone = undefined;
    if (current)
      microphoneLifecycle = microphoneLifecycle
        .catch(() => undefined)
        .then(() => current.stop())
        .catch(() => undefined);
    update('idle');
    return microphoneLifecycle;
  };
  const start = async (mode: 'backing' | 'all' | 'solo', delayMs = 0) => {
    const closing = stop();
    const ticket = revision;
    deps.error('');
    if (mode === 'backing') deps.answer(null);
    update('requesting');
    const current = () => ticket === revision && deps.active();
    const fail = (reason: string) => {
      void stop();
      // Only an explicitly started new take replaces the answer above. Preview errors keep it.
      deps.error(mode === 'backing' ? reason : 'preview');
      update('error');
    };
    const collector = createChoirCollector(item);
    const tracker = new PitchTracker(deps.referenceHz);
    // Half a scoring bin is a technical future-clock budget, not an intonation tolerance.
    const captureClock = createChoirClock(((120 / item.bpm) * 0.7) / CHOIR_BINS / 2);
    let health: ReturnType<typeof createPcmHealth> | undefined;
    let ready: ((success: boolean) => void) | undefined;
    const tick = () => {
      if (ticket !== revision) return;
      if (!deps.active() || deps.engine.context.state !== 'running') {
        fail('interrupted');
        return;
      }
      const problem = health?.check(clock());
      if (problem) {
        fail(problem);
        return;
      }
      if (!playback) return;
      const now = deps.engine.context.currentTime;
      if (!captureClock.check(now)) {
        fail('timing');
        return;
      }
      if (now >= playback.endTime + 0.35) {
        if (mode === 'backing' && !collector.inputComplete()) {
          fail('interrupted');
          return;
        }
        if (mode === 'backing' && !collector.hasDetectedPitch()) {
          fail('no-pitch');
          return;
        }
        const answer = mode === 'backing' ? collector.answer() : null;
        void stop();
        if (answer) {
          deps.answer(answer);
          update('done');
        }
        return;
      }
      const note = Math.min(7, Math.floor((now - playback.startTime) / (120 / item.bpm)));
      if (mode !== 'backing') update('preview', Math.max(-1, note));
      else if (now < playback.startTime)
        update(
          'countIn',
          -1,
          Math.max(1, 4 - Math.ceil((playback.startTime - now) / (60 / item.bpm)) + 1),
        );
      else update('singing', note);
    };
    try {
      // Resume during the user gesture, before the asynchronous microphone permission dialog.
      await deps.engine.resume();
      await closing;
      if (!current()) return;
      if (mode === 'backing') {
        const opening = microphoneLifecycle
          .catch(() => undefined)
          .then(async () => {
            if (!current()) return;
            const opened = await deps.open(
              (samples, rate, atMs, timing) => {
                if (!current() || !health) return;
                const problem = health.frame(samples, rate, atMs, clock());
                if (problem) {
                  fail(problem);
                  return;
                }
                const audioNow = deps.engine.context.currentTime;
                const capturedAt = captureClock.position(
                  atMs,
                  audioNow,
                  !playback || audioNow < playback.startTime,
                  timing,
                );
                if (capturedAt === null) {
                  fail('timing');
                  return;
                }
                if (!playback) {
                  ready?.(true);
                  return;
                }
                const reading = tracker.analyze(samples, rate, atMs);
                const latency = deps.engine.latency();
                const outputDelay = Math.max(0, (latency.base ?? 0) + (latency.output ?? 0));
                const seconds =
                  capturedAt -
                  playback.startTime -
                  samples.length / rate / 2 -
                  outputDelay -
                  Math.max(0, Math.min(300, delayMs)) / 1000;
                collector.add(
                  seconds,
                  reading.state === 'stable' ? reading.midi * 100 + reading.cents : null,
                );
              },
              (reason) => {
                if (current()) fail(reason);
              },
            );
            if (!current()) await opened.stop();
            else microphone = opened;
          });
        microphoneLifecycle = opening.catch(() => undefined);
        await opening;
        if (!current()) return;
        if (!microphone) throw new Error('interrupted');
      }
      await deps.engine.resume();
      if (!current()) return;
      if (mode === 'backing') {
        health = createPcmHealth(clock());
        const inputReady = new Promise<boolean>((resolve) => {
          ready = (success) => {
            cancelReadiness = undefined;
            resolve(success);
          };
          cancelReadiness = () => {
            ready?.(false);
          };
        });
        update('checking');
        timer = deps.interval(tick);
        if (!(await inputReady) || !current()) return;
      }
      // Three backing voices only. Metronome provides the count-in and a quiet time reference.
      playback = deps.engine.playSequence(choirEvents(item, mode), {
        tempo: item.bpm,
        ...(mode === 'backing' ? { countIn: 4, metronome: 4 } : {}),
      });
      update(mode === 'backing' ? 'countIn' : 'preview');
      if (timer === undefined) timer = deps.interval(tick);
    } catch (error) {
      if (current())
        fail(error instanceof Error && 'reason' in error ? String(error.reason) : 'unavailable');
    }
  };
  return { start, stop };
}
