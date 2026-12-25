import type { AudioEngine, Playback } from '@harmonia/audio';
import type { RhythmItem } from '@harmonia/exercises';
import { rhythmBeatCount, rhythmMeasureMs, rhythmTimeline } from '@harmonia/exercises';

export interface RhythmPlayback extends Playback {
  readonly countInAt: number;
  readonly latencySeconds: number;
}
export type RhythmMetronome = 'off' | 'count-in' | 'through';
/** Der Klick bleibt unter dem gespielten Rhythmus, die Eins ist deutlich stärker. */
const CLICK_LEVEL = { accent: 0.34, beat: 0.18 } as const;

/** Einzähltakt und Grundschlag vorplanen; keine globalen Sequenz-/Stop-All-Aufrufe. */
export function playRhythm(
  engine: AudioEngine,
  item: RhythmItem,
  mode: 'record' | 'demo',
  metronome: RhythmMetronome = 'through',
): RhythmPlayback {
  const count = rhythmBeatCount(item),
    period = 60 / item.bpm;
  const countInAt = engine.context.currentTime + 0.35,
    startTime = countInAt + count * period;
  const reported = engine.latency(),
    sum = (reported.base ?? 0) + (reported.output ?? 0);
  const latencySeconds = Number.isFinite(sum) && sum >= 0 && sum <= 0.25 ? sum : 0;
  const voices: Playback[] = [];
  try {
    const clicks = metronome === 'through' ? count * 2 : metronome === 'count-in' ? count : 0;
    for (let index = 0; index < clicks; index++)
      voices.push(
        engine.playClick(index % count === 0, {
          when: countInAt + index * period,
          velocity: index % count === 0 ? CLICK_LEVEL.accent : CLICK_LEVEL.beat,
        }),
      );
    if (mode === 'demo' && item.presentation !== 'pulse')
      for (const event of rhythmTimeline(item))
        if (!event.rest)
          voices.push(
            engine.playPitch(
              { letter: 'G', alter: 0, octave: 4 },
              {
                when: startTime + event.onsetMs / 1000,
                duration: Math.min((event.durationMs / 1000) * 0.85, 0.4),
                velocity: 0.6,
                keys: true,
              },
            ),
          );
  } catch (error) {
    voices.forEach((voice) => {
      voice.stop();
    });
    throw error;
  }
  let stopped = false;
  return {
    countInAt,
    startTime,
    endTime: startTime + rhythmMeasureMs(item) / 1000 + latencySeconds,
    latencySeconds,
    stop: () => {
      if (stopped) return;
      stopped = true;
      voices.forEach((voice) => {
        voice.stop();
      });
    },
  };
}
