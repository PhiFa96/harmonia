import type { AudioEngine, Playback, PlayOptions } from '@harmonia/audio';
import { needsKeys } from '@harmonia/notation';
import type { PlannedTone } from '@harmonia/notation';

/** Töne auf der Audio-Uhr planen; Stoppen beendet ausschließlich diese Stimmen. */
export function playTones(
  engine: AudioEngine,
  plan: { readonly tones: readonly PlannedTone[]; readonly durationSeconds: number },
  startTime: number,
  options: Pick<PlayOptions, 'keys'> = {},
): Playback {
  const voices: Playback[] = [];
  const keys = options.keys ?? needsKeys(plan.tones);
  try {
    for (const tone of plan.tones)
      voices.push(
        engine.playPitch(tone.pitch, {
          when: startTime + tone.onsetSeconds,
          duration: tone.durationSeconds,
          keys,
          ...(tone.velocity === undefined ? {} : { velocity: tone.velocity }),
        }),
      );
  } catch (error) {
    voices.forEach((voice) => {
      voice.stop();
    });
    throw error;
  }
  let stopped = false;
  return {
    startTime,
    endTime: Math.max(startTime + plan.durationSeconds, ...voices.map((voice) => voice.endTime)),
    stop: () => {
      if (stopped) return;
      stopped = true;
      voices.forEach((voice) => {
        voice.stop();
      });
    },
  };
}
