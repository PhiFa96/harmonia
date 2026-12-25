// Lautstärken für den Vortrag ganzer Notenbeispiele: Taktschwere, Synkopen, Stimmen und Linie.
// Reine Daten neben scoreTimeline(); Zeiten und Tonhöhen ändern sich dadurch nie.

import type { TimeSignature } from '@harmonia/theory';
import { beats, durationValue, fractionToNumber, measureLength, midi } from '@harmonia/theory';

import type { Score } from './score.ts';
import { repeatSection } from './score.ts';
import type { ScoreTimeline } from './timeline.ts';
import { scoreTimeline } from './timeline.ts';

/** Mittlere Anschlagstärke; mit allen Zuschlägen bleibt jeder Ton zwischen 0,48 und 0,8. */
const BASE = 0.6;
const WEIGHT = 0.11;
const CONTOUR = 0.045;
const EPSILON = 1e-6;

export interface ExpressiveTone {
  readonly pitch: ScoreTimeline['tones'][number]['pitch'];
  readonly onsetSeconds: number;
  readonly durationSeconds: number;
  /** Anschlagstärke 0–1. */
  readonly velocity: number;
}

/**
 * Taktschwere eines Einsatzes: 1 auf der Eins, 0,6 auf der Taktmitte (3 in 4/4, 2. Gruppe in 6/8),
 * 0,35 auf den übrigen Zählzeiten und 0 dazwischen. `position` und Rückgabe gelten in ganzen Noten.
 */
export function metricWeight(position: number, time: TimeSignature): number {
  if (position < EPSILON) return 1;
  const groups = beats(time).map(fractionToNumber);
  let at = 0;
  for (const [index, length] of groups.entries()) {
    if (Math.abs(at - position) < EPSILON) {
      const middle = groups.length % 2 === 0 && index === groups.length / 2;
      return middle && (groups.length >= 4 || time.denominator === 8) ? 0.6 : 0.35;
    }
    at += length;
  }
  return 0;
}

/** Gespielte Takte mit Beginn in ganzen Noten, Wiederholungen ausgeschrieben. */
function playedMeasures(score: Score) {
  const [staff] = score.staves;
  if (!staff) return [];
  let time = staff.timeSignature;
  const written = staff.measures.map((measure, index) => {
    time = measure.changes?.timeSignature ?? time;
    const length = Math.max(
      ...measure.voices.map((voice) =>
        voice.events.reduce((sum, e) => sum + fractionToNumber(durationValue(e.duration)), 0),
      ),
    );
    // Ein Auftakt gehört ans Ende seines gedachten Takts.
    const missing = index === 0 ? Math.max(0, fractionToNumber(measureLength(time)) - length) : 0;
    return { time, length, missing };
  });
  const repeat = repeatSection(score);
  if (repeat) written.splice(repeat.end + 1, 0, ...written.slice(repeat.start, repeat.end + 1));
  let start = 0;
  return written.map((measure) => {
    const result = { ...measure, start };
    start += measure.length;
    return result;
  });
}

/** Wie scoreTimeline(), dazu eine musikalische Anschlagstärke je Ton. */
export function expressiveTimeline(
  score: Score,
  bpm: number,
): { readonly tones: readonly ExpressiveTone[]; readonly durationSeconds: number } {
  const timeline = scoreTimeline(score, { bpm });
  const measures = playedMeasures(score);
  // scoreTimeline zählt Viertel: eine ganze Note dauert vier Schläge.
  const wholeSeconds = 240 / bpm;
  const weightAt = (seconds: number): number => {
    const at = seconds / wholeSeconds;
    const measure = measures.filter((m) => m.start <= at + EPSILON).at(-1);
    return measure ? metricWeight(at - measure.start + measure.missing, measure.time) : 0;
  };
  const heights = timeline.tones.map((tone) => midi(tone.pitch));
  const lowest = Math.min(...heights);
  const span = Math.max(1, Math.max(...heights) - lowest);
  const last = Math.max(...timeline.tones.map((tone) => tone.onsetSeconds));
  const onsets = [...new Set(timeline.tones.map((tone) => tone.onsetSeconds))];
  const tones = timeline.tones.map((tone, index) => {
    const height = heights[index] ?? 0;
    const together = timeline.tones.flatMap((other, i) =>
      Math.abs(other.onsetSeconds - tone.onsetSeconds) < EPSILON ? [heights[i] ?? 0] : [],
    );
    const own = weightAt(tone.onsetSeconds);
    // Synkope: Der Ton beginnt leicht und hält über eine schwerere Zeit hinweg, ohne dass dort
    // jemand neu einsetzt. Der Akzent wandert dann auf seinen Einsatz.
    const end = tone.onsetSeconds + tone.durationSeconds;
    let weight = own;
    for (const measure of measures)
      for (const position of beatStarts(measure.time)) {
        const at = (measure.start + position - measure.missing) * wholeSeconds;
        if (at <= tone.onsetSeconds + EPSILON || at >= end - EPSILON) continue;
        if (onsets.some((onset) => Math.abs(onset - at) < EPSILON)) continue;
        weight = Math.max(weight, metricWeight(position, measure.time) * 0.9);
      }
    let velocity = BASE + WEIGHT * weight;
    // Nur die Oberstimme zeichnet ihre Linie nach: höher ein wenig stärker.
    if (height === Math.max(...together))
      velocity += CONTOUR * ((2 * (height - lowest)) / span - 1);
    if (together.length > 1) {
      // Oberstimme trägt, Bass stützt, Mittelstimmen treten zurück
      if (height === Math.max(...together)) velocity += 0.045;
      else if (height !== Math.min(...together)) velocity -= 0.05;
    }
    // Schluss nicht herausknallen
    if (onsets.length > 2 && Math.abs(tone.onsetSeconds - last) < EPSILON) velocity -= 0.04;
    return { ...tone, velocity: Math.min(0.8, Math.max(0.48, velocity)) };
  });
  return { tones, durationSeconds: timeline.durationSeconds };
}

function beatStarts(time: TimeSignature): number[] {
  let at = 0;
  return beats(time).map((length) => {
    const start = at;
    at += fractionToNumber(length);
    return start;
  });
}
