// Independent comparisons over the material authored for stage 2.
// Tonal is a dev dependency of theory and is loaded only by this audit.
import { createRequire } from 'node:module';

const require = createRequire(new URL('../../packages/theory/package.json', import.meta.url));
const { Interval, Chord, Scale } = require('tonal');

export const letters = 'CDEFGAB';
export const natural = [0, 2, 4, 5, 7, 9, 11];
export const quarter = 96;
export const values = {
  whole: 384,
  half: 192,
  quarter,
  eighth: 48,
  sixteenth: 24,
  thirtySecond: 12,
  sixtyFourth: 6,
};
export const scalePatterns = {
  major: [0, 2, 4, 5, 7, 9, 11],
  naturalMinor: [0, 2, 3, 5, 7, 8, 10],
  harmonicMinor: [0, 2, 3, 5, 7, 8, 11],
  melodicMinor: [0, 2, 3, 5, 7, 9, 11],
};
export const scaleAliases = {
  major: 'major',
  naturalMinor: 'minor',
  harmonicMinor: 'harmonic minor',
  melodicMinor: 'melodic minor',
};
export const triads = {
  major: { steps: [0, 4, 7], suffix: 'M' },
  minor: { steps: [0, 3, 7], suffix: 'm' },
  diminished: { steps: [0, 3, 6], suffix: 'dim' },
  augmented: { steps: [0, 4, 8], suffix: 'aug' },
};

export const mod = (number, divisor) => ((number % divisor) + divisor) % divisor;
export const degree = (pitch) => 7 * pitch.octave + letters.indexOf(pitch.letter);
export const midi = (pitch) =>
  12 * (pitch.octave + 1) + natural[letters.indexOf(pitch.letter)] + pitch.alter;
export const name = (pitch) =>
  pitch.letter + (pitch.alter < 0 ? 'b' : '#').repeat(Math.abs(pitch.alter));
export const scientific = (pitch) => name(pitch) + pitch.octave;
export const auditPitch = (pitch) => ({ name: scientific(pitch), midi: midi(pitch) });

export function spelled(position, height) {
  const pitch = { letter: letters[mod(position, 7)], octave: Math.floor(position / 7), alter: 0 };
  return { ...pitch, alter: height - midi(pitch) };
}

export function intervalBetween(a, b, checks) {
  const steps = degree(b) - degree(a);
  const semitones = midi(b) - midi(a);
  const direction = Math.sign(steps) || Math.sign(semitones) || 1;
  const simple = Math.abs(steps) % 7;
  const number = Math.abs(steps) + 1;
  const deviation = direction * semitones - natural[simple] - 12 * Math.floor(Math.abs(steps) / 7);
  const perfect = [0, 3, 4].includes(simple);
  const qualities = perfect ? ['dd', 'd', 'P', 'A', 'AA'] : ['dd', 'd', 'm', 'M', 'A', 'AA'];
  const quality = qualities[deviation + (perfect ? 2 : 3)];
  if (quality === undefined)
    throw new RangeError('Intervallqualität außerhalb der Vergleichstabelle');
  // Tonal gives precedence to sounding direction in rare spelling conflicts.
  if (!steps || !semitones || Math.sign(steps) === Math.sign(semitones))
    checks.push({
      method: 'tonal-intervall',
      expected: `${direction < 0 ? '-' : ''}${number}${quality}`,
      actual: Interval.distance(scientific(a), scientific(b)),
    });
  return { number, quality, id: quality + number };
}

export const events = (score) =>
  score.staves[0].measures.flatMap((measure) => measure.voices[0].events);
export const pitchesOf = (event) =>
  event.kind === 'note'
    ? [event.pitch]
    : event.kind === 'chord'
      ? event.notes.map(({ pitch }) => pitch)
      : [];
export const pitches = (score) => events(score).flatMap(pitchesOf);

export function ticks({ value, dots, tuplet }) {
  const numerator = values[value] * (2 ** (dots + 1) - 1) * (tuplet?.normal ?? 1);
  const denominator = 2 ** dots * (tuplet?.actual ?? 1);
  if (!Number.isSafeInteger(numerator) || numerator % denominator !== 0)
    throw new RangeError('Notenwert ist im exakten 96er-Raster nicht darstellbar');
  return numerator / denominator;
}

export function timing(score) {
  let cursor = 0;
  return events(score).map((event) => {
    const length = ticks(event.duration);
    const start = cursor;
    cursor += length;
    return { start, length, event };
  });
}
export const rhythm = (score, cut = 0) =>
  timing(score)
    .filter(({ event, start }) => start >= cut && event.kind !== 'rest')
    .map(({ start, length }) => [start - cut, length]);
export const totalTicks = (score) =>
  events(score).reduce((sum, event) => sum + ticks(event.duration), 0);
export function gcd(a, b) {
  return b === 0 ? a : gcd(b, a % b);
}
export function quarters(length) {
  const divisor = gcd(length, quarter);
  return `quarters:${length / divisor}/${quarter / divisor}`;
}

export function tiedNotes(timed) {
  const chains = [];
  for (let index = 0; index < timed.length; index++) {
    const first = timed[index];
    if (first.event.kind !== 'note') continue;
    let length = first.length;
    while (timed[index].event.tie) {
      const next = timed[++index];
      if (
        next?.event.kind !== 'note' ||
        scientific(next.event.pitch) !== scientific(first.event.pitch)
      )
        throw new RangeError('Bindung endet ohne folgende Note gleicher Tonhöhe');
      length += next.length;
    }
    chains.push({ start: first.start, length });
  }
  return chains;
}

export function auditSyncopation(score) {
  const offbeats = tiedNotes(timing(score)).filter(({ start }) => start % quarter !== 0);
  const crosses = ({ start, length }) =>
    start + length > (Math.floor(start / quarter) + 1) * quarter;
  const crossing = offbeats.find(crosses);
  const onset = crossing ?? offbeats[0];
  if (!onset) return { answer: 'boolean:no', reason: 'OnBeat' };
  const beat = Math.floor(onset.start / quarter) + 1;
  const fraction = onset.start % quarter;
  if (fraction * 2 !== quarter) throw new RangeError('Einsatz auf der zweiten Achtel erwartet');
  return {
    answer: crossing ? 'boolean:yes' : 'boolean:no',
    reason: crossing ? 'Crossed' : 'Ended',
    onset: `${beat}+`,
    beat: beat + 1,
  };
}

export function rhythmSource(score) {
  const denominators = Object.fromEntries(
    Object.entries(values).map(([name, value]) => [name, (4 * quarter) / value]),
  );
  return score.staves[0].measures
    .map(({ voices }) =>
      voices[0].events
        .map(
          ({ kind, duration, tie }) =>
            `${kind === 'rest' ? 'r' : 'X'}/${denominators[duration.value]}${'.'.repeat(duration.dots)}` +
            (duration.tuplet ? `{${duration.tuplet.actual}:${duration.tuplet.normal}}` : '') +
            (tie ? '~' : ''),
        )
        .join(' '),
    )
    .join(' | ');
}

export function auditBarMiddle(score) {
  const violations = [];
  for (const [staffIndex, staff] of score.staves.entries()) {
    const voiceTies = new Map();
    let signature = staff.timeSignature;
    for (const [bar, measure] of staff.measures.entries()) {
      signature = measure.changes?.timeSignature ?? signature;
      for (const [voiceIndex, voice] of measure.voices.entries()) {
        let start = 0;
        let incoming = voiceTies.get(voiceIndex) ?? new Set();
        for (const [index, event] of voice.events.entries()) {
          const end = start + ticks(event.duration);
          const notes = event.kind === 'note' ? [event] : event.kind === 'chord' ? event.notes : [];
          const outgoing = new Set(
            notes.filter(({ tie }) => tie).map(({ pitch }) => scientific(pitch)),
          );
          if (
            signature.numerator === 4 &&
            signature.denominator === 4 &&
            start < 2 * quarter &&
            end > 2 * quarter
          ) {
            // Pausen zeigen Zählzeit 3 immer (außer der Ganztaktpause). Ungebundene Noten
            // dürfen die Taktmitte überdecken, wenn sie auf Zählzeit 1 oder 2 beginnen:
            // Halbe und punktierte Halbe auf Zählzeit 2 sind übliche Notation (Newton,
            // Portland State University, „Notes, Rests & Beaming in Common Time“;
            // Wake Forest University, Kapitel „Notation of Rhythm“, Abb. I-17a/I-19a).
            const hidden =
              event.kind === 'rest'
                ? start !== 0 || end !== 4 * quarter
                : start !== 0 &&
                  start !== quarter &&
                  notes.some(({ pitch }) => {
                    const note = scientific(pitch);
                    return !incoming.has(note) && !outgoing.has(note);
                  });
            if (hidden)
              violations.push({
                staff: staffIndex + 1,
                bar: bar + 1,
                voice: voiceIndex + 1,
                event: index + 1,
                kind: event.kind,
                startQuarter: start / quarter,
                endQuarter: end / quarter,
              });
          }
          incoming = outgoing;
          start = end;
        }
        voiceTies.set(voiceIndex, incoming);
      }
    }
  }
  return violations;
}

export function fifths(key) {
  const major = { C: 0, D: 2, E: 4, F: -1, G: 1, A: 3, B: 5 };
  return major[key.tonic.letter] + key.tonic.alter * 7 - (key.mode === 'minor' ? 3 : 0);
}
export function keyAt(fifths, mode) {
  const anchor =
    mode === 'minor' ? { letter: 'A', alter: 0, octave: 4 } : { letter: 'C', alter: 0, octave: 4 };
  return name(spelled(degree(anchor) + fifths * 4, midi(anchor) + fifths * 7));
}

export function scale(tonic, type, direction = 'ascending') {
  const descending = direction === 'descending';
  const pattern = scalePatterns[descending && type === 'melodicMinor' ? 'naturalMinor' : type];
  return Array.from({ length: 8 }, (_, index) => {
    const step = descending ? -index : index;
    const distance = pattern[mod(step, 7)] + 12 * Math.floor(step / 7);
    return spelled(degree(tonic) + step, midi(tonic) + distance);
  });
}

export function diatonic(key, position) {
  const tones = scale({ ...key.tonic, octave: 4 }, key.mode === 'major' ? 'major' : 'naturalMinor');
  const root = tones[position - 1];
  const distance = (offset) => mod(midi(tones[(position - 1 + offset) % 7]) - midi(root), 12);
  return {
    root,
    type: Object.keys(triads).find(
      (type) => triads[type].steps[1] === distance(2) && triads[type].steps[2] === distance(4),
    ),
    inversion: 0,
  };
}

export function rootPosition(root, type, checks) {
  const definition = triads[type];
  const pitches = definition.steps.map((distance, index) =>
    spelled(degree(root) + index * 2, midi(root) + distance),
  );
  checks.push({
    method: 'tonal-dreiklang',
    expected: pitches.map(name).join(','),
    actual: Chord.get(name(root) + definition.suffix).notes.join(','),
  });
  return pitches;
}

export function identifyTriad(tones, givenRoot, checks) {
  const ordered = [...tones].sort((a, b) => midi(a) - midi(b));
  const roots = givenRoot
    ? ordered.filter(
        (tone) => mod(midi(tone), 12) === mod(midi({ ...givenRoot, octave: tone.octave }), 12),
      )
    : ordered;
  const matches = roots.flatMap((found) => {
    const root = givenRoot ? { ...givenRoot, octave: found.octave } : found;
    const sorted = ordered.map((tone) => mod(midi(tone) - midi(root), 12)).sort((a, b) => a - b);
    return Object.entries(triads).flatMap(([type, value]) => {
      if (sorted.join() !== value.steps.join()) return [];
      const spelledTones = value.steps.map((step, index) =>
        name(spelled(degree(root) + index * 2, midi(root) + step)),
      );
      if (!givenRoot && !ordered.every((tone) => spelledTones.includes(name(tone)))) return [];
      return [
        {
          root,
          type,
          inversion: value.steps.indexOf(mod(midi(ordered[0]) - midi(root), 12)),
        },
      ];
    });
  });
  if (matches.length !== 1) throw new RangeError('Dreiklang nach Vergleichsregel nicht eindeutig');
  const result = matches[0];
  return { ...result, tones: rootPosition(result.root, result.type, checks) };
}

function contextual(item, checks) {
  const { source, topic } = item;
  if (source.kind === 'document') return undefined;
  if (source.kind === 'key') {
    if (topic === 'diatonic-triad') {
      const chord = diatonic(source.key, source.degree);
      rootPosition(chord.root, chord.type, checks);
      return `triad:${chord.type}`;
    }
    const position = fifths(source.key);
    const mode = source.key.mode;
    if (topic === 'relative-key') {
      const other = mode === 'major' ? 'minor' : 'major';
      return `key:${other}:${keyAt(position, other)}`;
    }
    if (topic === 'fifth-neighbour')
      return `key:${mode}:${keyAt(position + source.direction, mode)}`;
    return undefined;
  }
  const score = source.score;
  const notes = () => pitches(score);
  switch (topic) {
    case 'accidental-scope':
      return `pitch:${scientific(events(score)[source.target].pitch)}`;
    case 'signature-note': {
      // Eigene Reihenfolge der Vorzeichen, nicht die Tabelle der Theorie-Engine.
      const count = score.staves[0].keySignature.fifths;
      const order = count > 0 ? 'FCGDAEB' : 'BEADGCF';
      const [shown] = notes();
      const altered = order.slice(0, Math.abs(count)).includes(shown.letter);
      return `pitch:${scientific({ ...shown, alter: altered ? Math.sign(count) : 0 })}`;
    }
    case 'enharmonic-spelling': {
      const original = notes()[0];
      return (
        item.choices.find((choice) => {
          const match = /^pitch:([A-G])([b#]*)(\d+)$/u.exec(choice);
          if (!match) return false;
          const p = {
            letter: match[1],
            alter: (match[2].startsWith('b') ? -1 : 1) * match[2].length,
            octave: Number(match[3]),
          };
          return midi(p) === midi(original) && scientific(p) !== scientific(original);
        }) ?? 'keine enharmonische Option im unabhängigen Vergleich'
      );
    }
    case 'dotted-duration':
      return quarters(ticks(events(score)[0].duration));
    case 'triplet-duration':
      return quarters(
        events(score)
          .slice(0, 3)
          .reduce((sum, e) => sum + ticks(e.duration), 0),
      );
    case 'tied-duration':
    case 'crossbar-duration':
      return quarters(tiedNotes(timing(score))[0].length);
    case 'syncopation':
      return auditSyncopation(score).answer;
    case 'interval-inversion': {
      const [a, b] = notes();
      const { number, quality } = intervalBetween(a, b, checks);
      const inverse = { dd: 'AA', d: 'A', m: 'M', M: 'm', P: 'P', A: 'd', AA: 'dd' };
      return `interval:${inverse[quality]}${9 - number}`;
    }
    case 'interval-reduction': {
      const [a, b] = notes();
      const { number, quality } = intervalBetween(a, b, checks);
      return `interval:${quality}${number === 1 ? 1 : mod(number - 2, 7) + 2}`;
    }
    case 'scale-pattern': {
      const sequence = notes().map(midi);
      return `pattern:${sequence
        .slice(1)
        .map((value, i) => value - sequence[i])
        .join(',')}`;
    }
    case 'scale-degree':
      return `degree:${notes().findIndex((note) => scientific(note) === scientific(source.focus)) + 1}`;
    case 'chord-member':
    case 'chord-root': {
      const chord = identifyTriad(notes(), null, checks);
      const index = topic === 'chord-root' ? 0 : ['root', 'third', 'fifth'].indexOf(source.role);
      return `note:${name(chord.tones[index])}`;
    }
    default:
      return undefined;
  }
}

function listening(item) {
  const [first, second] = item.clips;
  switch (item.question) {
    case 'rhythm-choice':
    case 'rhythm-choice-dotted':
    case 'rhythm-completion': {
      const cut = item.question === 'rhythm-completion' ? totalTicks(item.promptScore) : 0;
      const expected = JSON.stringify(rhythm(first, cut));
      const index = item.candidates.findIndex(
        (score) =>
          totalTicks(score) === totalTicks(first) - cut &&
          JSON.stringify(rhythm(score)) === expected,
      );
      return `listening:option:${index + 1}`;
    }
    case 'pulse':
    case 'pulse-subdivision': {
      // Pulsgruppen klingen lückenlos nacheinander; ein Ausschnitt ist genau eine Gruppe.
      const heights = item.clips.flatMap((clip) => pitches(clip).map(midi));
      const kind = item.question === 'pulse' ? 'pulse' : 'subdivision';
      return `listening:${kind}:${heights.indexOf(heights[0], 1)}`;
    }
    case 'scale-mode': {
      const heights = pitches(first).map(midi);
      const type = ['major', 'naturalMinor'].find((type) =>
        scalePatterns[type].every((distance, i) => heights[i] - heights[0] === distance),
      );
      return `listening:scale:${type}`;
    }
    case 'melodic-memory': {
      const other = pitches(second).map(midi);
      const index = pitches(first).findIndex((pitch, i) => midi(pitch) !== other[i]);
      return `listening:position:${index + 1}`;
    }
    default:
      return undefined;
  }
}

export function oracle(item, spec) {
  const checks = [];
  let answer;
  switch (item.type) {
    case 'CONTEXT_CHOICE':
      answer = contextual(item, checks);
      break;
    case 'LISTENING_CHOICE':
      answer = listening(item);
      break;
    case 'NOTE_NAME': {
      const [pitch] = pitches(item.score);
      answer = item.includeOctave ? scientific(pitch) : `${pitch.letter}:${pitch.alter}`;
      break;
    }
    case 'KEY_FIND': {
      const notes = item.score.staves.flatMap((staff) => pitches({ staves: [staff] }));
      if (notes.length !== 1) throw new RangeError('Genau ein Zielton im Tastenbild erwartet');
      answer = `key:${midi(notes[0])}`;
      break;
    }
    case 'NOTE_PLACE':
      answer = scientific(item.pitch);
      break;
    case 'INTERVAL_BUILD':
    case 'INTERVAL_IDENTIFY_VISUAL':
    case 'INTERVAL_IDENTIFY_AURAL': {
      const interval = intervalBetween(item.from, item.to, checks);
      checks.push({
        method: 'intervall-vorrat',
        expected: true,
        actual: spec.params.intervals.includes(interval.id),
      });
      answer = item.type === 'INTERVAL_BUILD' ? scientific(item.to) : interval.id;
      break;
    }
    case 'RHYTHM_TAP': {
      const meter = item.score.staves[0].timeSignature;
      const beatTicks = (quarter * 4 * meter.grouping[0]) / meter.denominator;
      const onsets = rhythm(item.score).map(([start]) =>
        Math.round((start * 60000) / (beatTicks * item.bpm)),
      );
      answer = `taps:${onsets.join(',')}`;
      break;
    }
    case 'METER_IDENTIFY': {
      const { numerator, denominator } = item.score.staves[0].timeSignature;
      checks.push({
        method: 'taktfuellung',
        expected: (quarter * 4 * numerator) / denominator,
        actual: totalTicks(item.score),
      });
      answer = `meter:${numerator}/${denominator}`;
      break;
    }
    case 'KEYSIG_IDENTIFY':
      answer = `tonality:${item.key.mode}:${keyAt(item.score.staves[0].keySignature.fifths, item.key.mode)}`;
      break;
    case 'SCALE_BUILD': {
      const result = scale(item.tonic, item.scaleType, item.direction);
      const comparison =
        item.direction === 'descending' && item.scaleType === 'melodicMinor'
          ? 'naturalMinor'
          : item.scaleType;
      checks.push({
        method: 'tonal-tonleiter',
        expected: result.slice(0, 7).map(name).sort().join(','),
        actual: [...Scale.get(name(item.tonic) + ' ' + scaleAliases[comparison]).notes]
          .sort()
          .join(','),
      });
      answer = `notes:${result.map(scientific).join(',')}`;
      break;
    }
    case 'CHORD_BUILD': {
      const chord = item.diatonic ? diatonic(item.diatonic.key, item.diatonic.degree) : item.chord;
      const root = { ...chord.root, octave: item.bass.octave };
      const tones = rootPosition(root, chord.type, checks);
      const rotated = [
        ...tones.slice(chord.inversion),
        ...tones.slice(0, chord.inversion).map((tone) => ({ ...tone, octave: tone.octave + 1 })),
      ];
      const shift = item.bass.octave - rotated[0].octave;
      answer = `chord-notes:${rotated.map((tone) => scientific({ ...tone, octave: tone.octave + shift })).join(',')}`;
      break;
    }
    case 'CHORD_IDENTIFY': {
      const chord = identifyTriad(
        pitches(item.score),
        item.presentation === 'aural' ? item.chord.root : null,
        checks,
      );
      answer = `chord:${name(chord.root)}:${chord.type}:${chord.inversion}`;
      break;
    }
    case 'SIGHT_SING':
    case 'PLAY_BACK':
      answer = `voice:${pitches(item.score)
        .map((pitch) => midi(pitch) * 100)
        .join(',')}`;
      break;
  }
  return { answer, checks };
}
