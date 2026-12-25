import { createAudioEngine } from '../../packages/audio/src/index.ts';
import { FakeContext, FakeTimers } from '../../packages/audio/src/testing/fake-context.ts';
import {
  isRhythmItem,
  isScaleItem,
  rhythmBeatCount,
  rhythmTimeline,
} from '../../packages/exercises/src/index.ts';
import { scoreTimeline } from '../../packages/notation/src/index.ts';
import { duration } from '../../packages/theory/src/index.ts';
import { EXAMPLE_BPM } from '../../apps/mobile/src/exercises/play-example.ts';
import { playCue } from './sound-cues.ts';
import type { SoundCue } from './sound-cues.ts';

export const SAMPLE_RATE = 48000;
const TAIL_SECONDS = 0.35;

export interface Tone {
  start: number;
  end: number;
  midi: number;
}
export interface TimeRange {
  start: number;
  end: number;
}
export interface ExpectedSound {
  tones: Tone[];
  pauses: (TimeRange & { kind: string })[];
  pulses: (TimeRange & { bpm: number })[];
  frames: number;
}

function pausesBetween(tones: Tone[], start: number, end: number) {
  const pauses = [];
  let cursor = start;
  for (const tone of tones) {
    if (tone.start > cursor + 0.00001)
      pauses.push({ start: cursor, end: tone.start, kind: 'notierte Pause' });
    cursor = Math.max(cursor, tone.end);
  }
  if (end > cursor + 0.00001) pauses.push({ start: cursor, end, kind: 'notierte Pause' });
  return pauses;
}

/** Trace the app's calls without rendering, from a zero-based AudioContext clock. */
export function expectedSound(cue: SoundCue): ExpectedSound {
  const tones: Tone[] = [];
  const context = new FakeContext();
  const engine = createAudioEngine(context, {
    timers: new FakeTimers(),
    click: {
      play(ctx, _output, hz, start, duration) {
        // Ein Holzblock hat keine messbare Tonhöhe; das Fenster der Analyse passt nicht in 50 ms.
        const end = start + duration;
        tones.push({ start, end, midi: hz > 1200 ? 84 : 79 });
        return { source: ctx.createOscillator(), envelope: ctx.createGain(), end };
      },
    },
    instrument: {
      play(ctx, _output, hz, start, duration) {
        const end = start + duration;
        tones.push({ start, end, midi: Math.round(69 + 12 * Math.log2(hz / 440)) });
        return { source: ctx.createOscillator(), envelope: ctx.createGain(), end };
      },
    },
  });
  const playback = playCue(engine, cue);
  tones.sort((a, b) => a.start - b.start || a.midi - b.midi);
  const end = Math.max(playback.endTime, ...tones.map((tone) => tone.end));
  const pauses: ExpectedSound['pauses'] = [];
  const pulses: ExpectedSound['pulses'] = [];
  const rhythm =
    cue.type === 'record'
      ? cue.source
      : cue.type === 'play' && 'type' in cue.source && isRhythmItem(cue.source)
        ? cue.source
        : undefined;
  if (cue.type === 'play' && 'staves' in cue.source) {
    pauses.push(...pausesBetween(tones, playback.startTime, end));
    pulses.push({ start: playback.startTime, end, bpm: EXAMPLE_BPM });
  } else if (
    cue.type === 'play' &&
    'type' in cue.source &&
    cue.source.type === 'LISTENING_CHOICE'
  ) {
    const { source } = cue;
    let start = playback.startTime;
    for (const [index, clip] of source.clips.entries()) {
      if (index && source.question !== 'pulse') {
        pauses.push({ start, end: start + 0.75, kind: 'A/B-Trennpause' });
        start += 0.75;
      }
      const compound =
        source.question === 'pulse-subdivision' && clip.staves[0]?.timeSignature.denominator === 8;
      const meta = scoreTimeline(clip, {
        bpm: source.bpm,
        ...(compound ? { beat: duration('quarter', 1) } : {}),
      });
      const clipEnd = start + meta.durationSeconds;
      pauses.push(
        ...pausesBetween(
          tones.filter((tone) => tone.start >= start - 0.00001 && tone.start < clipEnd - 0.00001),
          start,
          clipEnd,
        ),
      );
      pulses.push({ start, end: clipEnd, bpm: source.bpm });
      start = clipEnd;
    }
  } else if (rhythm) {
    const source = rhythm;
    const bpm = source.bpm;
    const countInAt = playback.startTime - (rhythmBeatCount(source) * 60) / bpm;
    pulses.push({ start: countInAt, end, bpm });
    if (cue.type === 'play' && source.presentation !== 'pulse')
      for (const rest of rhythmTimeline(source).filter((event) => event.rest)) {
        const start = playback.startTime + rest.onsetMs / 1000;
        const finish = start + rest.durationMs / 1000;
        // The app also clicks in the notated rests. Its scheduled click is expected.
        const clicks = tones.filter(
          (tone) => tone.midi >= 79 && tone.end > start && tone.start < finish,
        );
        pauses.push(...pausesBetween(clicks, start, finish));
      }
  } else if (cue.type === 'play' && 'type' in cue.source && isScaleItem(cue.source)) {
    pulses.push({ start: playback.startTime, end, bpm: 120 });
  }
  return { tones, pauses, pulses, frames: Math.ceil((end + TAIL_SECONDS) * SAMPLE_RATE) };
}
