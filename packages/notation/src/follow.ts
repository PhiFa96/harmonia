// Mitlesen: Welche Stelle im Notenbild klingt wann? Reine Daten für einen mitlaufenden Zeiger.

import type { Pitch } from '@harmonia/theory';
import {
  addFractions,
  compareFractions,
  durationSeconds,
  durationValue,
  fraction,
} from '@harmonia/theory';

import type { LayoutOptions } from './layout.ts';
import { eventBounds, layoutScore } from './layout.ts';
import type { Score } from './score.ts';
import { repeatSection } from './score.ts';
import { scoreTimeline } from './timeline.ts';

export interface FollowStep {
  readonly atSeconds: number;
  readonly measure: number;
  /**
   * Waagerechter Bereich der gleichzeitig beginnenden Noten (Notenlinienabstände). Pausen zählen nur, wenn
   * sonst nichts beginnt: Eine ganztaktige Pause steht in der Taktmitte und zöge den Zeiger dorthin.
   */
  readonly x1: number;
  readonly x2: number;
}

export interface FollowPlan {
  readonly steps: readonly FollowStep[];
  /** Beginn jedes Takts; der letzte Eintrag ist das Ende des Stücks. */
  readonly measureSeconds: readonly number[];
}

/** Wirft einen RangeError bei Wiederholungen: Der Beginn eines Takts wäre dort nicht eindeutig. */
export function followPlan(score: Score, bpm: number, options?: LayoutOptions): FollowPlan {
  if (repeatSection(score)) throw new RangeError('Mitlesen kennt noch keine Wiederholungen');
  return follow(score, bpm, options);
}

/** Nur die Schritte; eine Wiederholung führt zweimal durch dieselben Takte. */
export function followSteps(
  score: Score,
  bpm: number,
  options?: LayoutOptions,
): readonly FollowStep[] {
  return follow(score, bpm, options).steps;
}

/** Tonhöhen, die zu diesem Zeitpunkt klingen, auch wenn sie schon früher eingesetzt haben. */
export function soundingPitches(score: Score, bpm: number, atSeconds: number): Pitch[] {
  return scoreTimeline(score, { bpm })
    .tones.filter(
      ({ onsetSeconds, durationSeconds: length }) =>
        onsetSeconds <= atSeconds + EPSILON && atSeconds < onsetSeconds + length - EPSILON,
    )
    .map((tone) => tone.pitch);
}

const EPSILON = 1e-6;

function follow(score: Score, bpm: number, options?: LayoutOptions): FollowPlan {
  const id = (staff: number, measure: number, voice: number, event: number) =>
    [staff, measure, voice, event].join(':');
  const bounds = new Map(
    eventBounds(layoutScore(score, options)).map((b) => [
      id(b.staff ?? 0, b.measure, b.voice ?? 0, b.event),
      b,
    ]),
  );
  const steps = new Map<number, FollowStep & { readonly sounds: boolean }>();
  const measureSeconds: number[] = [];
  let start = fraction(0);
  const count = Math.max(0, ...score.staves.map((staff) => staff.measures.length));
  const order = Array.from({ length: count }, (_, index) => index);
  const repeat = repeatSection(score);
  if (repeat) order.splice(repeat.end + 1, 0, ...order.slice(repeat.start, repeat.end + 1));
  for (const measure of order) {
    measureSeconds.push(durationSeconds(start, { bpm }));
    let length = fraction(0);
    score.staves.forEach((staff, staffIndex) => {
      staff.measures[measure]?.voices.forEach((voice, voiceIndex) => {
        let position = fraction(0);
        voice.events.forEach((event, eventIndex) => {
          const box = bounds.get(id(staffIndex, measure, voiceIndex, eventIndex));
          const atSeconds = durationSeconds(addFractions(start, position), { bpm });
          const sounds = event.kind !== 'rest';
          const known = steps.get(atSeconds);
          if (box && (sounds || !known?.sounds)) {
            const same = known?.sounds === sounds ? known : box;
            steps.set(atSeconds, {
              atSeconds,
              measure,
              sounds,
              x1: Math.min(same.x1, box.x1),
              x2: Math.max(same.x2, box.x2),
            });
          }
          position = addFractions(position, durationValue(event.duration));
        });
        if (compareFractions(position, length) > 0) length = position;
      });
    });
    start = addFractions(start, length);
  }
  measureSeconds.push(durationSeconds(start, { bpm }));
  return {
    steps: [...steps.values()]
      .sort((a, b) => a.atSeconds - b.atSeconds)
      .map(({ atSeconds, measure, x1, x2 }) => ({ atSeconds, measure, x1, x2 })),
    measureSeconds,
  };
}

/** Eine einzelne Stimme als eigene Partitur, z. B. um im Chorsatz nur den Alt zu hören. */
export function singleVoice(score: Score, staffIndex: number, voiceIndex: number): Score {
  const staff = score.staves[staffIndex];
  if (!staff) throw new RangeError(`Notensystem ${String(staffIndex)} fehlt`);
  return {
    staves: [
      {
        ...staff,
        measures: staff.measures.map((measure) => {
          const voice = measure.voices[voiceIndex];
          if (!voice) throw new RangeError(`Stimme ${String(voiceIndex)} fehlt`);
          return { ...measure, voices: [voice] };
        }),
      },
    ],
  };
}
