// Mitlesen: Welche Stelle im Notenbild klingt wann? Reine Daten für einen mitlaufenden Zeiger.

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

export interface FollowStep {
  readonly atSeconds: number;
  readonly measure: number;
  /** Waagerechter Bereich aller gleichzeitig beginnenden Noten und Pausen (Notenlinienabstände). */
  readonly x1: number;
  readonly x2: number;
}

export interface FollowPlan {
  readonly steps: readonly FollowStep[];
  /** Beginn jedes Takts; der letzte Eintrag ist das Ende des Stücks. */
  readonly measureSeconds: readonly number[];
}

/** Wirft einen RangeError bei Wiederholungen: Der Zeiger liefe dann zweimal durch dieselben Takte. */
export function followPlan(score: Score, bpm: number, options?: LayoutOptions): FollowPlan {
  if (repeatSection(score)) throw new RangeError('Mitlesen kennt noch keine Wiederholungen');
  const id = (staff: number, measure: number, voice: number, event: number) =>
    [staff, measure, voice, event].join(':');
  const bounds = new Map(
    eventBounds(layoutScore(score, options)).map((b) => [
      id(b.staff ?? 0, b.measure, b.voice ?? 0, b.event),
      b,
    ]),
  );
  const steps = new Map<number, FollowStep>();
  const measureSeconds: number[] = [];
  let start = fraction(0);
  const count = Math.max(0, ...score.staves.map((staff) => staff.measures.length));
  for (let measure = 0; measure < count; measure++) {
    measureSeconds.push(durationSeconds(start, { bpm }));
    let length = fraction(0);
    score.staves.forEach((staff, staffIndex) => {
      staff.measures[measure]?.voices.forEach((voice, voiceIndex) => {
        let position = fraction(0);
        voice.events.forEach((event, eventIndex) => {
          const box = bounds.get(id(staffIndex, measure, voiceIndex, eventIndex));
          const atSeconds = durationSeconds(addFractions(start, position), { bpm });
          if (box) {
            const known = steps.get(atSeconds);
            steps.set(atSeconds, {
              atSeconds,
              measure,
              x1: Math.min(known?.x1 ?? box.x1, box.x1),
              x2: Math.max(known?.x2 ?? box.x2, box.x2),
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
    steps: [...steps.values()].sort((a, b) => a.atSeconds - b.atSeconds),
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
