// Unabhängige Nachrechnung für die Aufgaben der Stufen 3–4 (M5 W3/W4).
// Grundlage sind eigene Tabellen über Stammton und Halbton (siehe stage-two-oracle.mjs);
// tonal dient als zweites Mittel für Akkorde, Tonleitern und Intervalle. Antworten werden aus
// der sichtbaren beziehungsweise hörbaren Quelle bestimmt, nicht aus Metadaten des Items.
import { createRequire } from 'node:module';
import { layoutScore } from '../../packages/notation/src/index.ts';
import {
  degree,
  diatonic,
  events,
  fifths,
  intervalBetween,
  keyAt,
  midi,
  mod,
  name,
  natural,
  oracle as stageTwoOracle,
  pitches,
  pitchesOf,
  quarter,
  scientific,
  spelled,
  ticks,
  totalTicks,
} from './stage-two-oracle.mjs';

const require = createRequire(new URL('../../packages/theory/package.json', import.meta.url));
const { Chord, Interval, Scale } = require('tonal');

/** Akkordarten als Intervalle über dem Grundton (Terzschichtung), mit tonal-Kürzel. */
export const CHORD_TYPES = {
  major: { intervals: ['P1', 'M3', 'P5'], tonal: 'M' },
  minor: { intervals: ['P1', 'm3', 'P5'], tonal: 'm' },
  diminished: { intervals: ['P1', 'm3', 'd5'], tonal: 'dim' },
  augmented: { intervals: ['P1', 'M3', 'A5'], tonal: 'aug' },
  major7: { intervals: ['P1', 'M3', 'P5', 'M7'], tonal: 'maj7' },
  dominant7: { intervals: ['P1', 'M3', 'P5', 'm7'], tonal: '7' },
  minor7: { intervals: ['P1', 'm3', 'P5', 'm7'], tonal: 'm7' },
  halfDiminished7: { intervals: ['P1', 'm3', 'd5', 'm7'], tonal: 'm7b5' },
  diminished7: { intervals: ['P1', 'm3', 'd5', 'd7'], tonal: 'dim7' },
};

/** Einfaches Intervall von a aufwärts zu b nach Stammtonabstand und Halbtonabstand (ohne Oktaven). */
export function simpleInterval(a, b) {
  const steps = mod(degree(b) - degree(a), 7);
  const semitones = mod(midi(b) - midi(a) - natural[steps], 12);
  const deviation = semitones > 6 ? semitones - 12 : semitones;
  const perfect = [0, 3, 4].includes(steps);
  const qualities = perfect ? ['dd', 'd', 'P', 'A', 'AA'] : ['dd', 'd', 'm', 'M', 'A', 'AA'];
  const quality = qualities[deviation + (perfect ? 2 : 3)];
  if (!quality) throw new RangeError('Intervall außerhalb der Vergleichstabelle');
  return `${quality}${steps + 1}`;
}

/** Töne einer Akkordart in Grundstellung über root (mit Oktave), Vergleich mit tonal. */
export function chordTones(root, type, checks) {
  const definition = CHORD_TYPES[type];
  if (!definition) throw new RangeError(`Akkordart ${type} nicht in der Vergleichstabelle`);
  const tones = definition.intervals.map((interval, index) => {
    const number = Number(interval.slice(1)) - 1;
    const position = degree(root) + number;
    const pitch = {
      letter: 'CDEFGAB'[mod(position, 7)],
      octave: Math.floor(position / 7),
      alter: 0,
    };
    if (index === 0) return { ...root };
    for (let shift = -2; shift <= 2; shift++) {
      const candidate = { ...pitch, alter: pitch.alter + shift };
      const distance = midi(candidate) - midi(root);
      if (distance <= 0 || distance >= 12) continue;
      try {
        if (simpleInterval(root, candidate) === interval) return candidate;
      } catch {
        // Außerhalb der Tabelle: kein Kandidat.
      }
    }
    throw new RangeError('Akkordton nicht bildbar');
  });
  checks?.push({
    method: 'tonal-akkord',
    expected: tones.map(name).join(','),
    actual: Chord.get(name(root) + definition.tonal).notes.join(','),
  });
  return tones;
}

/**
 * Bestimmt Grundton, Art und Lage eines Drei- oder Vierklangs aus den notierten Tönen.
 * givenRoot wird nur bei Höraufgaben verwendet (dort erklingt der Grundton als Bezugston).
 */
export function identifyChordTones(tones, givenRoot, checks) {
  const ordered = [...tones].sort((a, b) => midi(a) - midi(b) || degree(a) - degree(b));
  const classes = [...new Map(ordered.map((tone) => [name(tone), tone])).values()];
  const candidates = givenRoot
    ? classes.filter(
        (tone) => mod(midi(tone) - midi({ ...givenRoot, octave: tone.octave }), 12) === 0,
      )
    : classes;
  const matches = [];
  for (const root of candidates) {
    const set = classes.map((tone) => simpleInterval(root, tone)).sort();
    for (const [type, { intervals }] of Object.entries(CHORD_TYPES)) {
      if ([...intervals].sort().join() !== set.join() || intervals.length !== classes.length)
        continue;
      const bass = simpleInterval(root, ordered[0]);
      matches.push({ root, type, inversion: intervals.indexOf(bass) });
    }
  }
  if (matches.length !== 1) throw new RangeError('Akkord nach Vergleichsregel nicht eindeutig');
  const [result] = matches;
  return { ...result, tones: chordTones(result.root, result.type, checks) };
}

const noteId = (pitch) => `note:${name(pitch)}`;
const allEvents = (score) =>
  score.staves.flatMap((staff) =>
    staff.measures.flatMap((measure) => measure.voices.flatMap((voice) => voice.events)),
  );
const allPitches = (score) => allEvents(score).flatMap(pitchesOf);
const barPitches = (score) =>
  score.staves[0].measures.map((measure) => measure.voices[0].events.flatMap(pitchesOf));
const chordsOf = (score) =>
  events(score)
    .filter((event) => event.kind === 'chord')
    .map((event) => event.notes.map(({ pitch }) => pitch));

/** Kirchentonarten als Halbtonfolgen nach eigener Tabelle (Rotation der Durtonleiter). */
const MAJOR_STEPS = [2, 2, 1, 2, 2, 2, 1];
const MODES = ['ionian', 'dorian', 'phrygian', 'lydian', 'mixolydian', 'aeolian', 'locrian'];
const modeSteps = (index) => [...MAJOR_STEPS.slice(index), ...MAJOR_STEPS.slice(0, index)];

/** Kirchentonarten nach Vorzeichnung: Dur-Tonart der Vorzeichnung, dann Tonleitertöne. */
const keyTones = (key) =>
  Array.from({ length: 7 }, (_, index) => {
    const tonic = { ...key.tonic, octave: 4 };
    const steps = key.mode === 'major' ? MAJOR_STEPS : modeSteps(5);
    const distance = steps.slice(0, index).reduce((sum, value) => sum + value, 0);
    return spelled(degree(tonic) + index, midi(tonic) + distance);
  });
const triadsOfKey = (key) =>
  [1, 2, 3, 4, 5, 6, 7].map((position) => {
    const chord = diatonic(key, position);
    return `chord:${name(chord.root)}:${chord.type}`;
  });

/** Notenkopf-Position im gezeichneten Bild → Tonhöhe (eigene Schlüsseltabelle). */
const CLEF_REFERENCE = {
  gClef: { letter: 'G', octave: 4 },
  fClef: { letter: 'F', octave: 3 },
  cClef: { letter: 'C', octave: 4 },
};
export function drawnPitches(score) {
  const items = layoutScore(score).items;
  const clef = items.find(({ role }) => role === 'clef');
  const reference = CLEF_REFERENCE[clef?.glyph];
  if (!reference) throw new RangeError('Schlüssel nicht in der Vergleichstabelle');
  const base = degree({ ...reference, alter: 0 });
  return items
    .filter(({ role }) => role === 'notehead')
    .map(({ y }) => {
      const position = base + Math.round((clef.y - y) * 2);
      return { letter: 'CDEFGAB'[mod(position, 7)], octave: Math.floor(position / 7) };
    });
}

/** Einsatzzeiten (Ticks) und Töne einer Stimme. */
function voiceOnsets(voice) {
  let cursor = 0;
  return voice.events.map((event) => {
    const start = cursor;
    cursor += ticks(event.duration);
    return { start, event };
  });
}

const EXTENSIONS = {
  M2: 'extension:9',
  m2: 'extension:b9',
  A2: 'extension:#9',
  d5: 'extension:b5',
};
const FIGURES = { '3,5': 'figure:5-3', '3,6': 'figure:6-3', '4,6': 'figure:6-4' };
const PARTIAL_INTERVALS = { 12: 'P8', 7: 'P5', 5: 'P4', 19: 'P12', 24: 'P15', 4: 'M3' };

function contextual(item, checks) {
  const { source, topic } = item;
  const score = source.score;
  switch (topic) {
    case 'mode-identify': {
      const tones = allPitches(score);
      const steps = tones.slice(1).map((tone, i) => midi(tone) - midi(tones[i]));
      const letterSteps = tones.slice(1).map((tone, i) => degree(tone) - degree(tones[i]));
      if (tones.length !== 8 || letterSteps.some((step) => step !== 1))
        throw new RangeError('Acht stufenweise Tonleitertöne erwartet');
      const matches = MODES.filter((_, index) => modeSteps(index).join() === steps.join());
      if (matches.length !== 1) throw new RangeError('Modus nicht eindeutig');
      checks.push({
        method: 'tonal-modus',
        expected: tones.slice(0, 7).map(name).join(','),
        actual: Scale.get(`${name(tones[0])} ${matches[0]}`).notes.join(','),
      });
      return `mode:${matches[0]}`;
    }
    case 'common-chord': {
      const position = fifths(source.key) + source.direction;
      const other = { tonic: toNote(keyAt(position, source.key.mode)), mode: source.key.mode };
      const second = new Set(triadsOfKey(other));
      const common = triadsOfKey(source.key).filter((id) => second.has(id));
      const offered = item.choices.filter((choice) => common.includes(choice));
      if (offered.length !== 1)
        throw new RangeError('Nicht genau ein gemeinsamer Akkord angeboten');
      return offered[0];
    }
    case 'leading-tone-target': {
      const tones = allPitches(score);
      const cMajor = new Set(['C', 'D', 'E', 'F', 'G', 'A', 'B']);
      const foreign = tones.flatMap((tone, i) =>
        tone.alter === 0 && cMajor.has(tone.letter) ? [] : [i],
      );
      if (foreign.length !== 1) throw new RangeError('Genau ein leiterfremder Ton erwartet');
      const target = tones[foreign[0] + 1];
      checks.push({
        method: 'leitton-halbton',
        expected: 'm2',
        actual: intervalBetween(tones[foreign[0]], target, checks).id,
      });
      return noteId(target);
    }
    case 'motif-relation': {
      const [first, second] = barPitches(score);
      if (first.every((tone, i) => scientific(tone) === scientific(second[i])))
        return 'motif:repetition';
      const shape = (bar) =>
        bar
          .slice(1)
          .map((tone, i) => degree(tone) - degree(bar[i]))
          .join();
      return shape(first) === shape(second) ? 'motif:shift' : 'motif:variation';
    }
    case 'period-ending': {
      const tonic = toNote(keyAt(score.staves[0].keySignature.fifths, 'major'));
      const bars = barPitches(score);
      if (bars.length !== 2) throw new RangeError('Zwei Phrasen erwartet');
      const ending = (bar) => (name(bar.at(-1)) === name(tonic) ? 'closed' : 'open');
      return `period:${ending(bars[0])}-${ending(bars[1])}`;
    }
    case 'form-return': {
      const bars = barPitches(score).map((bar) => bar.map(scientific).join());
      if (bars.length !== 3) throw new RangeError('Drei Abschnitte erwartet');
      return bars[2] === bars[0] ? 'form:aba' : 'form:abc';
    }
    case 'clarinet-transposition': {
      const [written] = allPitches(score);
      const sounding = spelled(degree(written) - 1, midi(written) - 2);
      checks.push({
        method: 'tonal-transposition',
        expected: scientific(sounding),
        actual: transposeTonal(scientific(written), '-2M'),
      });
      return `pitch:${scientific(sounding)}`;
    }
    case 'lead-sheet-symbol': {
      const chord = identifyChordTones(allPitches(score), null, checks);
      if (chord.inversion !== 0) throw new RangeError('Grundstellung erwartet');
      return `symbol:${name(chord.root)}:${chord.type}`;
    }
    case 'simultaneous-note': {
      const [upper, lower] = score.staves[0].measures[0].voices.map(voiceOnsets);
      const at = lower[source.target].start;
      const match = upper.find(({ start }) => start === at);
      if (!match) throw new RangeError('Kein gleichzeitiger Einsatz');
      return `pitch:${scientific(match.event.pitch)}`;
    }
    case 'clef-reading': {
      const [pitch] = allPitches(score);
      const [drawn] = drawnPitches(score);
      checks.push({
        method: 'schluessel-bild',
        expected: `${drawn.letter}${drawn.octave}`,
        actual: `${pitch.letter}${pitch.octave}`,
      });
      return `pitch:${drawn.letter}${'#'.repeat(Math.max(pitch.alter, 0))}${'b'.repeat(Math.max(-pitch.alter, 0))}${drawn.octave}`;
    }
    case 'chord-extension': {
      const tones = allPitches(score);
      const root = [...tones].sort((a, b) => midi(a) - midi(b))[0];
      const skeleton = new Set(['P1', 'M3', 'P5', 'm7']);
      const extra = tones.filter((tone) => !skeleton.has(simpleInterval(root, tone)));
      if (extra.length !== 1) throw new RangeError('Genau ein Zusatzton erwartet');
      const id = EXTENSIONS[simpleInterval(root, extra[0])];
      if (!id) throw new RangeError('Zusatzton nicht in der Tabelle');
      return id;
    }
    case 'secondary-dominant': {
      const [tonic, dominant, target] = chordsOf(score).map((chord) =>
        identifyChordTones(chord, null, checks),
      );
      if (tonic.type !== 'major' || dominant.type !== 'dominant7')
        throw new RangeError('Dur-Tonika und Dominantseptakkord erwartet');
      checks.push({
        method: 'tonal-quintfall',
        expected: name(target.root),
        actual: transposeTonal(name(dominant.root) + '4', '-5P').replace(/\d+$/u, ''),
      });
      return `secondary:${mod(degree({ ...target.root, octave: 4 }) - degree({ ...tonic.root, octave: 4 }), 7) + 1}`;
    }
    case 'common-tone': {
      const [first, second] = chordsOf(score);
      const shared = [...new Set(first.map(name))].filter((value) =>
        second.some((tone) => name(tone) === value),
      );
      if (shared.length !== 1) throw new RangeError('Genau ein gemeinsamer Ton erwartet');
      return `note:${shared[0]}`;
    }
    case 'parallel-fifths': {
      const [first, second] = chordsOf(score).map((chord) =>
        [...chord].sort((a, b) => midi(a) - midi(b)),
      );
      const fifth = (pair) => simpleInterval(pair[0], pair[1]) === 'P5';
      const motion = Math.sign(midi(second[0]) - midi(first[0]));
      const parallel =
        fifth(first) &&
        fifth(second) &&
        motion !== 0 &&
        motion === Math.sign(midi(second[1]) - midi(first[1]));
      return parallel ? 'boolean:yes' : 'boolean:no';
    }
    case 'figured-bass': {
      const tones = [...allPitches(score)].sort((a, b) => midi(a) - midi(b));
      const numbers = [
        ...new Set(tones.slice(1).map((tone) => mod(degree(tone) - degree(tones[0]), 7) + 1)),
      ]
        .sort()
        .join();
      const id = FIGURES[numbers];
      if (!id) throw new RangeError('Bezifferung nicht in der Tabelle');
      return id;
    }
    case 'sonata-key-plan': {
      // Verbreitetes Modell: Dur → Dominanttonart, Moll → Paralleldur.
      const position = fifths(source.key);
      return source.key.mode === 'major'
        ? `key:major:${keyAt(position + 1, 'major')}`
        : `key:major:${keyAt(position, 'major')}`;
    }
    case 'sonata-section': {
      // Verbreitetes Modell: Durchführung arbeitet mit Motiven, Reprise bleibt in der Grundtonart.
      if (source.material === 'motifs') return 'section:development';
      const home = `${source.key.mode}:${name(source.key.tonic)}`;
      return source.keys.every((key) => `${key.mode}:${name(key.tonic)}` === home)
        ? 'section:recapitulation'
        : 'section:exposition';
    }
    case 'partial-interval': {
      const cents = 1200 * Math.log2(source.upper / source.lower);
      const semitones = Math.round(cents / 100);
      const interval = PARTIAL_INTERVALS[semitones];
      if (!interval || Math.abs(cents - semitones * 100) > 20)
        throw new RangeError('Teiltonverhältnis nicht in der Tabelle');
      return `interval:${interval}`;
    }
    case 'tuning-frequency': {
      const ratio = source.tuning === 'pure' ? 3 / 2 : 2 ** (7 / 12);
      return `hz:${Math.round(source.base * ratio * 10)}`;
    }
    // Nacharbeit nach dem Erstdurchgang (M5 N5): eigene Tabellen, tonal als zweites Mittel.
    case 'diatonic-seventh': {
      const chord = identifyChordTones(allPitches(score), null, checks);
      if (chord.inversion !== 0) throw new RangeError('Grundstellung erwartet');
      const position =
        mod(degree({ ...chord.root, octave: 4 }) - degree({ ...source.key.tonic, octave: 4 }), 7) +
        1;
      const scale = keyTones(source.key);
      const stacked = [0, 2, 4, 6].map((step) => name(scale[(position - 1 + step) % 7]));
      checks.push({
        method: 'leitereigener-vierklang',
        expected: stacked.join(','),
        actual: chord.tones.map(name).join(','),
      });
      return `roman:${position}`;
    }
    case 'instrument-family':
      return `family:${INSTRUMENT_FAMILY[source.instrument]}`;
    case 'two-five-one': {
      const scale = keyTones(source.key);
      const expected = TWO_FIVE_ONE.map(([position, type]) => {
        const root = scale[position - 1];
        const tones = chordTones(root, type, checks).map(name);
        const inKey = tones.every((tone) => scale.some((step) => name(step) === tone));
        checks.push({ method: 'leitereigen', expected: true, actual: inKey });
        return `symbol:${name(root)}:${type}`;
      });
      return expected[source.missing];
    }
    case 'guide-tone': {
      const [ii, v] = source.chords.map((c) =>
        chordTones({ ...c.root, octave: 4 }, c.type, checks),
      );
      if (source.ask === 'held') {
        checks.push({ method: 'liegender-ton', expected: name(ii[1]), actual: name(v[3]) });
        return noteId(ii[1]);
      }
      const target = v.find(
        (tone) =>
          mod(degree(tone) - degree(ii[3]), 7) === 6 && mod(midi(ii[3]) - midi(tone), 12) === 1,
      );
      if (!target) throw new RangeError('Kein Halbton abwärts im V-Akkord');
      checks.push({ method: 'septime-zur-terz', expected: name(v[1]), actual: name(target) });
      return noteId(target);
    }
    case 'system-note': {
      const onsets = (staff) =>
        score.staves[staff].measures.flatMap((measure) => voiceOnsets(measure.voices[0]));
      const at = onsets(1)[source.target].start;
      const match = onsets(0).find(({ start }) => start === at);
      if (!match) throw new RangeError('Kein gleichzeitiger Einsatz');
      return `pitch:${scientific(match.event.pitch)}`;
    }
    case 'syncopation-stress': {
      const bar = quarter * 4;
      const held = tiedNotes(score).filter(
        ({ start, length }) => start % quarter !== 0 && length > quarter / 2,
      );
      if (held.length === 0) return 'stress:none';
      const [{ start, length }] = held;
      const measureStart = Math.floor(start / bar) * bar;
      if (start < measureStart + 2 * quarter && start + length > measureStart + 2 * quarter)
        return 'stress:beat3';
      if (start + length > measureStart + bar) return 'stress:barline';
      throw new RangeError('Ton reicht über keinen Schwerpunkt');
    }
    case 'hemiola': {
      const notes = tiedNotes(score);
      const hemiola =
        notes.length === 3 &&
        notes.every(({ start, length }, i) => start === 2 * quarter * i && length === 2 * quarter);
      return hemiola ? 'grouping:2+2+2' : 'grouping:3+3';
    }
    case 'chord-doubling': {
      const tones = allPitches(score);
      const chord = identifyChordTones(tones, null, checks);
      if (!['major', 'minor'].includes(chord.type) || chord.inversion !== 0)
        throw new RangeError('Dreiklang in Grundstellung erwartet');
      const counts = chord.tones.map((tone) => tones.filter((p) => name(p) === name(tone)).length);
      if (counts.filter((count) => count === 2).length !== 1)
        throw new RangeError('Genau ein verdoppelter Ton erwartet');
      return `role:${['root', 'third', 'fifth'][counts.indexOf(2)]}`;
    }
    case 'voice-range': {
      const chord = (staff) =>
        score.staves[staff].measures[0].voices[0].events
          .flatMap(pitchesOf)
          .sort((a, b) => midi(a) - midi(b));
      const [alto, soprano] = chord(0);
      const [bass, tenor] = chord(1);
      const voices = { soprano, alto, tenor, bass };
      const outside = VOICES.filter((voice) => {
        const [low, high] = RANGES[voice].map(parsePitchText);
        return midi(voices[voice]) < midi(low) || midi(voices[voice]) > midi(high);
      });
      if (outside.length !== 1) throw new RangeError('Genau eine Stimme außerhalb erwartet');
      return `voice:${outside[0]}`;
    }
    case 'modulation-confirm': {
      const [before, last] = source.chords.slice(-2);
      checks.push({
        method: 'tonal-quintfall',
        expected: name(last.root),
        actual: transposeTonal(name(before.root) + '4', '4P').replace(/\d+$/u, ''),
      });
      return name(last.root) === name(source.key.tonic) ? 'tonal:tonicization' : 'tonal:modulation';
    }
    default:
      return undefined;
  }
}

/** Eigene Tabelle der Klangerzeugung: die Familie folgt der Tonentstehung, nicht dem Material. */
const INSTRUMENT_FAMILY = {
  'metal-flute': 'woodwinds',
  saxophone: 'woodwinds',
  horn: 'brass',
  xylophone: 'percussion',
  'double-bass-pizzicato': 'strings',
  timpani: 'percussion',
};
const TWO_FIVE_ONE = [
  [2, 'minor7'],
  [5, 'dominant7'],
  [1, 'major7'],
];
/** Töne einer einstimmigen Zeile über alle Takte mit Einsatz und Länge in Ticks, Bögen zusammengefasst. */
function tiedNotes(score) {
  const notes = [];
  let cursor = 0;
  for (const event of score.staves[0].measures.flatMap((m) => m.voices[0].events)) {
    const length = ticks(event.duration);
    if (event.kind === 'note') {
      const last = notes.at(-1);
      if (last?.tie) {
        last.length += length;
        last.tie = event.tie;
      } else notes.push({ start: cursor, length, tie: event.tie });
    }
    cursor += length;
  }
  return notes;
}

function toNote(text) {
  const match = /^([A-G])([b#]*)$/u.exec(text);
  return {
    letter: match[1],
    alter: (match[2].startsWith('b') ? -1 : 1) * match[2].length,
  };
}
function transposeTonal(note, interval) {
  const { transpose } = require('tonal');
  return transpose(note, interval);
}

const CADENCES = { '5,1': 'authentic', '4,1': 'plagal', '5,6': 'deceptive' };

/** SATB-Regeln nach eigener Umsetzung der Satzkarte `satz.l4.voice-leading.card-range`. */
const RANGES = {
  soprano: ['C4', 'G5'],
  alto: ['G3', 'D5'],
  tenor: ['C3', 'G4'],
  bass: ['E2', 'C4'],
};
const VOICES = ['soprano', 'alto', 'tenor', 'bass'];
function parsePitchText(text) {
  const match = /^([A-G])([b#]*)(-?\d+)$/u.exec(text);
  if (!match) throw new RangeError(`Tonhöhe ${text} unlesbar`);
  return {
    letter: match[1],
    alter: (match[2].startsWith('b') ? -1 : 1) * match[2].length,
    octave: Number(match[3]),
  };
}
export function satbProblems(item, answer) {
  const problems = [];
  const rows = JSON.parse(answer.replace(/^satb:/u, '')).map((row) => row.map(parsePitchText));
  if (rows.length !== item.chords.length) return ['Anzahl der Akkorde'];
  const key = { tonic: toNote(keyAt(item.fifths, 'major')), mode: 'major' };
  const leading = keyTones(key)[6];
  rows.forEach((row, bar) => {
    const given = item.given[bar];
    for (const [index, voice] of VOICES.entries()) {
      const pitch = row[index];
      if (given[voice] && scientific(given[voice]) !== scientific(pitch))
        problems.push(`T${bar + 1} ${voice}: Vorgabe verändert`);
      const [low, high] = RANGES[voice].map(parsePitchText);
      if (midi(pitch) < midi(low) || midi(pitch) > midi(high))
        problems.push(`T${bar + 1} ${voice}: Umfang`);
    }
    const chord = item.chords[bar];
    const tones = chordTones({ ...chord.root, octave: 4 }, chord.type).map(name);
    const present = row.map(name);
    if (
      present.some((tone) => !tones.includes(tone)) ||
      tones.some((tone) => !present.includes(tone))
    )
      problems.push(`T${bar + 1}: Akkordtöne unvollständig oder fremd`);
    if (name(row[3]) !== tones[chord.inversion]) problems.push(`T${bar + 1}: Basston`);
    for (let i = 0; i < 3; i++)
      if (midi(row[i]) < midi(row[i + 1])) problems.push(`T${bar + 1}: Stimmkreuzung`);
    if (midi(row[0]) - midi(row[1]) > 12 || midi(row[1]) - midi(row[2]) > 12)
      problems.push(`T${bar + 1}: Abstand der Oberstimmen`);
    if (present.filter((tone) => tone === name(leading)).length > 1)
      problems.push(`T${bar + 1}: verdoppelter Leitton`);
  });
  for (let bar = 1; bar < rows.length; bar++)
    for (let a = 0; a < 4; a++)
      for (let b = a + 1; b < 4; b++) {
        const before = simpleInterval(rows[bar - 1][b], rows[bar - 1][a]);
        const after = simpleInterval(rows[bar][b], rows[bar][a]);
        const moved =
          midi(rows[bar][a]) !== midi(rows[bar - 1][a]) &&
          midi(rows[bar][b]) !== midi(rows[bar - 1][b]);
        if (moved && before === after && ['P5', 'P1'].includes(before))
          problems.push(
            `T${bar}–${bar + 1} ${VOICES[a]}/${VOICES[b]}: Parallele ${before === 'P5' ? 'Quinten' : 'Oktaven'}`,
          );
      }
  // Leitton der Oberstimme in der Kadenz (Akkord 3 → 4) steigt zum Grundton.
  const [third, fourth] = [rows[2]?.[0], rows[3]?.[0]];
  if (third && name(third) === name(leading) && midi(fourth) - midi(third) !== 1)
    problems.push('Sopran: Leitton nicht aufgelöst');
  return problems;
}

export function oracle(item, spec) {
  const checks = [];
  let answer;
  switch (item.type) {
    case 'CONTEXT_CHOICE':
      answer = contextual(item, checks) ?? stageTwoOracle(item, spec).answer;
      if (answer === undefined) return { answer, checks };
      return { answer, checks: [...checks, ...stageTwoOracle(item, spec).checks] };
    case 'CHORD_IDENTIFY': {
      const tones = allPitches(item.score);
      const chord = identifyChordTones(
        tones,
        item.presentation === 'aural' ? item.chord.root : null,
        checks,
      );
      answer = `chord:${name(chord.root)}:${chord.type}:${chord.inversion}`;
      break;
    }
    case 'CHORD_BUILD': {
      const chord = item.diatonic ? diatonic(item.diatonic.key, item.diatonic.degree) : item.chord;
      const tones = chordTones({ ...chord.root, octave: item.bass.octave }, chord.type, checks);
      const rotated = [
        ...tones.slice(chord.inversion),
        ...tones.slice(0, chord.inversion).map((tone) => ({ ...tone, octave: tone.octave + 1 })),
      ];
      const shift = item.bass.octave - rotated[0].octave;
      answer = `chord-notes:${rotated.map((tone) => scientific({ ...tone, octave: tone.octave + shift })).join(',')}`;
      break;
    }
    case 'FUNCTION_ANALYSIS': {
      const chord = identifyChordTones(allPitches(item.score), null, checks);
      const position =
        mod(degree({ ...chord.root, octave: 4 }) - degree({ ...item.key.tonic, octave: 4 }), 7) + 1;
      const expected = diatonic(item.key, position);
      checks.push({
        method: 'leitereigene-stufe',
        expected: `${name(expected.root)}:${expected.type}`,
        actual: `${name(chord.root)}:${chord.type}`,
      });
      answer = `degree:${position}`;
      break;
    }
    case 'CADENCE_IDENTIFY': {
      const chords = chordsOf(item.score).map((tones) => identifyChordTones(tones, null, checks));
      const positions = chords.map(
        (chord) =>
          mod(degree({ ...chord.root, octave: 4 }) - degree({ ...item.key.tonic, octave: 4 }), 7) +
          1,
      );
      const [before, last] = positions.slice(-2);
      const type = last === 5 ? 'half' : CADENCES[`${before},${last}`];
      if (!type) throw new RangeError('Kadenz nicht in der Tabelle');
      answer = `cadence:${type}`;
      break;
    }
    case 'MELODY_DICTATION':
      answer = `dictation:${pitches(item.score).map(scientific).join(',')}`;
      checks.push({
        method: 'eingabevorrat',
        expected: true,
        actual: pitches(item.score).every((pitch) =>
          item.inputPitches.some((input) => scientific(input) === scientific(pitch)),
        ),
      });
      break;
    case 'RHYTHM_DICTATION': {
      const values = events(item.score).map(
        ({ duration }) => duration.value + '.'.repeat(duration.dots),
      );
      answer = `dictation:${values.join(',')}`;
      const { numerator, denominator } = item.score.staves[0].timeSignature;
      checks.push({
        method: 'taktfuellung',
        expected: (quarter * 4 * numerator * item.score.staves[0].measures.length) / denominator,
        actual: totalTicks(item.score),
      });
      break;
    }
    case 'VOICE_LEADING':
      // Mehrere Aussetzungen sind richtig; geprüft wird die Engine-Aussetzung gegen eigene Regeln.
      return { answer: undefined, checks, rules: true };
    case 'KNOWLEDGE_MC':
    case 'MATCH':
      return { answer: undefined, checks };
    default:
      return stageTwoOracle(item, spec);
  }
  return { answer, checks };
}

export { Interval };
