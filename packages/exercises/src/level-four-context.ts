// Anwendungsquellen der Stufe 4 (M5 N-D4). Antworten folgen aus der sichtbaren Quelle, nie aus Metadaten.
import type { Key, NoteName, Pitch, Rng } from '@harmonia/theory';
import {
  chord,
  chordPitches,
  diatonicIndex,
  diatonicTriads,
  formatNoteName,
  formatPitch,
  identifyChord,
  intervalBetween,
  keyEquals,
  keyFifths,
  keyFromFifths,
  parallelKey,
  parseInterval,
  parseNoteName,
  relativeKey,
  simplify,
  formatInterval,
  transposeBy,
} from '@harmonia/theory';
import type { Score, VoiceEvent } from '@harmonia/notation';
import { eventPitches, parseScore, validateScore } from '@harmonia/notation';
import { options } from './parameters.ts';

export const LEVEL_FOUR_CONTEXT_TOPICS = [
  'simultaneous-note',
  'chord-extension',
  'secondary-dominant',
  'common-tone',
  'sonata-key-plan',
  'sonata-section',
  'partial-interval',
  'tuning-frequency',
] as const;
export type LevelFourContextTopic = (typeof LEVEL_FOUR_CONTEXT_TOPICS)[number];
export function isLevelFourContextTopic(topic: string): topic is LevelFourContextTopic {
  return (LEVEL_FOUR_CONTEXT_TOPICS as readonly string[]).includes(topic);
}

export const SONATA_SECTIONS = ['exposition', 'development', 'recapitulation'] as const;
export type SonataSection = (typeof SONATA_SECTIONS)[number];
/** Paare idealisierter Teiltöne bis zum vierten; die Karten führen Oktave und Duodezime ein. */
export const PARTIAL_PAIRS = [
  [1, 2],
  [2, 3],
  [3, 4],
  [1, 3],
  [2, 4],
] as const;
export type FrequencyTuning = 'pure' | 'equal';

export type LevelFourSource =
  | { readonly kind: 'score'; readonly score: Score; readonly target?: number }
  | { readonly kind: 'key'; readonly key: Key }
  | {
      readonly kind: 'sonata';
      readonly key: Key;
      readonly material: 'themes' | 'motifs';
      readonly keys: readonly Key[];
    }
  | { readonly kind: 'partials'; readonly lower: number; readonly upper: number }
  | { readonly kind: 'frequency'; readonly base: number; readonly tuning: FrequencyTuning };

function required<T>(value: T | undefined): T {
  if (value === undefined) throw new RangeError('Kontextquelle fehlt');
  return value;
}
function scoreOf(source: LevelFourSource): Score {
  if (
    source.kind !== 'score' ||
    validateScore(source.score).length ||
    source.score.staves.length !== 1
  )
    throw new RangeError('Gültige Notenquelle mit einem System erwartet');
  return source.score;
}
const pitchClass = (pitch: Pitch) => formatNoteName({ letter: pitch.letter, alter: pitch.alter });

const BEATS: Readonly<Record<string, number>> = {
  whole: 4,
  half: 2,
  quarter: 1,
  eighth: 0.5,
  sixteenth: 0.25,
};
/** Einsatzzeiten in Vierteln je Ereignis einer Stimme. */
function onsets(events: readonly VoiceEvent[]): number[] {
  let at = 0;
  return events.map((event) => {
    const start = at;
    const d = event.duration;
    const base = BEATS[d.value];
    if (base === undefined || d.tuplet) throw new RangeError('Einfacher Notenwert erwartet');
    at += base * (2 - 0.5 ** d.dots);
    return start;
  });
}
/** Oberstimmenton, der zusammen mit dem Zielton der Unterstimme einsetzt. */
export function simultaneousNote(source: LevelFourSource): { upper: Pitch; beat: number } {
  const measures = scoreOf(source).staves[0]?.measures ?? [];
  const measure = required(measures[0]);
  if (measures.length !== 1 || measure.voices.length !== 2)
    throw new RangeError('Ein Takt mit zwei Stimmen erwartet');
  const upper = required(measure.voices[0]).events,
    lower = required(measure.voices[1]).events;
  if ([...upper, ...lower].some((event) => event.kind !== 'note'))
    throw new RangeError('Nur Einzeltöne erwartet');
  const target = source.kind === 'score' ? source.target : undefined;
  if (target === undefined || !Number.isInteger(target) || !lower[target])
    throw new RangeError('Zielton der Unterstimme fehlt');
  const at = required(onsets(lower)[target]);
  const index = onsets(upper).indexOf(at);
  const event = upper[index];
  if (index < 0 || event?.kind !== 'note')
    throw new RangeError('Kein gleichzeitiger Einsatz in der Oberstimme');
  return { upper: event.pitch, beat: at + 1 };
}

const DOMINANT_SKELETON = ['P1', 'M3', 'P5', 'm7'];
const EXTENSIONS: Readonly<Record<string, string>> = {
  M2: 'extension:9',
  m2: 'extension:b9',
  A2: 'extension:#9',
  d5: 'extension:b5',
};
/** Der eine Ton außerhalb des Dominantseptakkords, bestimmt vom tiefsten Ton (Grundton) aus. */
export function chordExtension(source: LevelFourSource): { root: Pitch; added: Pitch; id: string } {
  const pitches = (scoreOf(source).staves[0]?.measures ?? []).flatMap((m) =>
    m.voices.flatMap((v) => v.events.flatMap(eventPitches)),
  );
  const root = required(pitches[0]);
  const simple = pitches.map((p) => formatInterval(simplify(intervalBetween(root, p))));
  const extra = pitches.filter((_, i) => !DOMINANT_SKELETON.includes(required(simple[i])));
  const hasFifth = simple.includes('P5');
  if (
    extra.length !== 1 ||
    !simple.includes('M3') ||
    !simple.includes('m7') ||
    pitches.slice(1).some((p) => diatonicIndex(p) <= diatonicIndex(root))
  )
    throw new RangeError('Dominantseptakkord mit genau einem Zusatzton erwartet');
  const added = required(extra[0]);
  const id = EXTENSIONS[formatInterval(simplify(intervalBetween(root, added)))];
  if (!id || (id === 'extension:b5') === hasFifth)
    throw new RangeError('Unbekannter oder mehrdeutiger Zusatzton');
  return { root, added, id };
}

/** Akkorde einer einstimmig notierten Folge als Tonhöhengruppen. */
function chordsOf(source: LevelFourSource): Pitch[][] {
  return (scoreOf(source).staves[0]?.measures ?? []).flatMap((m) => {
    if (m.voices.length !== 1) throw new RangeError('Eine Stimme erwartet');
    return required(m.voices[0]).events.map((event) => {
      if (event.kind !== 'chord') throw new RangeError('Akkorde erwartet');
      return event.notes.map((n) => n.pitch);
    });
  });
}
function rootPositionChord(pitches: readonly Pitch[], extended = false) {
  const matches = identifyChord(pitches, { extended }).filter(
    (match) => !match.omitted.length && match.chord.inversion === 0,
  );
  if (matches.length !== 1) throw new RangeError('Eindeutiger Akkord in Grundstellung erwartet');
  return required(matches[0]).chord;
}
const ROMAN = ['', 'I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii'];
/** Stufe, auf die sich die Zwischendominante richtet, gezählt vom Anfangsakkord (Tonika) aus. */
export function secondaryTarget(source: LevelFourSource): {
  tonic: NoteName;
  dominant: NoteName;
  target: NoteName;
  degree: number;
} {
  const chords = chordsOf(source);
  if (chords.length !== 3) throw new RangeError('Drei Akkorde erwartet');
  const tonic = rootPositionChord(required(chords[0])),
    dominant = rootPositionChord(required(chords[1]), true),
    target = rootPositionChord(required(chords[2]));
  if (tonic.type !== 'major' || dominant.type !== 'dominant7')
    throw new RangeError('Dur-Tonika und Dominantseptakkord erwartet');
  const key = { tonic: tonic.root, mode: 'major' as const };
  const triad = diatonicTriads(key).find(
    (t) => formatNoteName(t.chord.root) === formatNoteName(target.root),
  );
  const expectedRoot = transposeBy({ ...dominant.root, octave: 4 }, parseInterval('-P5'));
  if (triad?.quality !== target.type || pitchClass(expectedRoot) !== formatNoteName(target.root))
    throw new RangeError('Auflösung auf eine leitereigene Stufe erwartet');
  const degree =
    ((((diatonicIndex({ ...target.root, octave: 4 }) -
      diatonicIndex({ ...tonic.root, octave: 4 })) %
      7) +
      7) %
      7) +
    1;
  if (degree < 2 || degree > 6) throw new RangeError('Zielstufe II bis VI erwartet');
  return { tonic: tonic.root, dominant: dominant.root, target: target.root, degree };
}
export const secondaryRoman = (degree: number) => required(ROMAN[degree]);

/** Der einzige gemeinsame Ton zweier Dreiklänge. */
export function commonTone(source: LevelFourSource): { tone: string; all: string[] } {
  const chords = chordsOf(source);
  if (chords.length !== 2 || chords.some((c) => c.length !== 3))
    throw new RangeError('Zwei Dreiklänge erwartet');
  const first = new Set(required(chords[0]).map(pitchClass));
  const second = required(chords[1]).map(pitchClass);
  const common = second.filter((name) => first.has(name));
  if (common.length !== 1) throw new RangeError('Genau ein gemeinsamer Ton erwartet');
  return { tone: required(common[0]), all: [...new Set([...first, ...second])] };
}

/** Verbreitetes Lehrmodell: Seitensatz der Exposition in Dur auf der Dominante, in Moll in der Durparallele. */
export function secondaryKey(main: Key): Key {
  return main.mode === 'major' ? keyFromFifths(keyFifths(main) + 1, 'major') : relativeKey(main);
}
export function sonataSection(source: LevelFourSource): SonataSection {
  if (source.kind !== 'sonata') throw new RangeError('Sonatenabschnitt erwartet');
  const [first, second] = source.keys;
  if (source.material === 'motifs') {
    if (source.keys.length < 2 || source.keys.every((k) => keyEquals(k, source.key)))
      throw new RangeError('Wechselnde Tonarten erwartet');
    return 'development';
  }
  if (source.keys.length !== 2 || !first || !second || !keyEquals(first, source.key))
    throw new RangeError('Hauptthema in der Haupttonart erwartet');
  if (keyEquals(second, source.key)) return 'recapitulation';
  if (keyEquals(second, secondaryKey(source.key))) return 'exposition';
  throw new RangeError('Seitensatz außerhalb des Modells');
}

/** Intervall zwischen zwei idealisierten Teiltönen aus dem gekürzten Frequenzverhältnis. */
const RATIO_INTERVALS: Readonly<Record<string, string>> = {
  '2:1': 'P8',
  '3:2': 'P5',
  '4:3': 'P4',
  '3:1': 'P12',
};
export function partialInterval(source: LevelFourSource): string {
  if (source.kind !== 'partials' || source.lower >= source.upper || source.lower < 1)
    throw new RangeError('Zwei Teiltöne erwartet');
  const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
  const g = gcd(source.upper, source.lower);
  const value = RATIO_INTERVALS[`${String(source.upper / g)}:${String(source.lower / g)}`];
  if (!value) throw new RangeError('Verhältnis außerhalb des Modells');
  return value;
}
/** Frequenzen in Zehntel-Hertz, auf eine Nachkommastelle gerundet. */
export function frequencyTenths(base: number, ratio: number) {
  return Math.round(base * ratio * 10);
}
export const EQUAL_FIFTH = 2 ** (7 / 12);
export function tuningFrequency(source: LevelFourSource): number {
  if (source.kind !== 'frequency' || !Number.isInteger(source.base) || source.base <= 0)
    throw new RangeError('Grundfrequenz erwartet');
  return frequencyTenths(source.base, source.tuning === 'pure' ? 3 / 2 : EQUAL_FIFTH);
}

export function levelFourContextAnswer(
  topic: LevelFourContextTopic,
  source: LevelFourSource,
): string {
  switch (topic) {
    case 'simultaneous-note':
      return `pitch:${formatPitch(simultaneousNote(source).upper)}`;
    case 'chord-extension':
      return chordExtension(source).id;
    case 'secondary-dominant':
      return `secondary:${String(secondaryTarget(source).degree)}`;
    case 'common-tone':
      return `note:${commonTone(source).tone}`;
    case 'sonata-key-plan': {
      if (source.kind !== 'key') throw new RangeError('Tonartquelle fehlt');
      const k = secondaryKey(source.key);
      return `key:${k.mode}:${formatNoteName(k.tonic)}`;
    }
    case 'sonata-section':
      return `section:${sonataSection(source)}`;
    case 'partial-interval':
      return `interval:${partialInterval(source)}`;
    case 'tuning-frequency':
      return `hz:${String(tuningFrequency(source))}`;
  }
}

export interface LevelFourParams {
  readonly sections?: readonly SonataSection[];
}
export interface LevelFourGenerated {
  readonly source: LevelFourSource;
  readonly choices: readonly string[];
}

const UPPER_RHYTHMS = [
  ['4', '4', '4', '4'],
  ['2', '4', '4'],
  ['4', '4', '2'],
  ['4.', '8', '4', '4'],
  ['8', '8', '4', '2'],
  ['4', '8', '8', '2'],
] as const;
const LOWER_RHYTHMS = [
  ['2', '2'],
  ['4', '4', '2'],
  ['2', '4', '4'],
] as const;
const UPPER_PITCHES = ['G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F5'] as const;
const LOWER_PITCHES = ['C4', 'D4', 'E4', 'F4'] as const;
const quarterValue = (text: string) => ({ '2': 2, '4': 1, '4.': 1.5, '8': 0.5 })[text] ?? 0;
const starts = (rhythm: readonly string[]) =>
  rhythm.map((_, i) => rhythm.slice(0, i).reduce((sum, value) => sum + quarterValue(value), 0));
const voice = (pitches: readonly string[], rhythm: readonly string[]) =>
  pitches.map((p, i) => `${p}/${required(rhythm[i])}`).join(' ');

const EXTENSION_ROOTS = ['C4', 'F4', 'G4'] as const;
const EXTENSION_TONES: Readonly<Record<string, string>> = {
  'extension:9': 'M9',
  'extension:b9': 'm9',
  'extension:#9': 'A9',
};
const SECONDARY_KEYS = [-1, 0, 1] as const;
const SONATA_FIFTHS = [-2, -1, 0, 1, 2] as const;

export function generateLevelFourContext(
  topic: LevelFourContextTopic,
  params: LevelFourParams,
  rng: Rng,
): LevelFourGenerated {
  if (topic === 'simultaneous-note') {
    const upperRhythm = rng.pick(UPPER_RHYTHMS),
      lowerRhythm = rng.pick(LOWER_RHYTHMS);
    const upper = rng.shuffle([...UPPER_PITCHES]).slice(0, upperRhythm.length),
      lower = rng.shuffle([...LOWER_PITCHES]).slice(0, lowerRhythm.length);
    const upperStarts = starts(upperRhythm);
    const targets = starts(lowerRhythm).flatMap((at, i) =>
      i > 0 && upperStarts.includes(at) ? [i] : [],
    );
    const target = rng.pick(targets);
    const source: LevelFourSource = {
      kind: 'score',
      target,
      score: parseScore(
        `treble | 4/4 | ${voice(upper, upperRhythm)} & ${voice(lower, lowerRhythm)}`,
      ),
    };
    const answer = levelFourContextAnswer(topic, source);
    const pool = [...upper, required(lower[target])].map((p) => `pitch:${p}`);
    return { source, choices: options(answer, pool, rng) };
  }
  if (topic === 'chord-extension') {
    const root = rng.pick(EXTENSION_ROOTS);
    const id = rng.pick(['extension:9', 'extension:b9', 'extension:#9', 'extension:b5']);
    const base = chordPitches(chord(parseNoteName(root.slice(0, -1)), 'dominant7', 0), {
      octave: Number(root.slice(-1)),
    });
    const rootPitch = required(base[0]);
    const pitches =
      id === 'extension:b5'
        ? base.map((p, i) => (i === 2 ? transposeBy(rootPitch, parseInterval('d5')) : p))
        : [...base, transposeBy(rootPitch, parseInterval(required(EXTENSION_TONES[id])))];
    const source: LevelFourSource = {
      kind: 'score',
      score: parseScore(`treble | 4/4 | (${pitches.map((p) => formatPitch(p)).join(' ')})/1`),
    };
    return {
      source,
      choices: rng.shuffle(['extension:9', 'extension:b9', 'extension:#9', 'extension:b5']),
    };
  }
  if (topic === 'secondary-dominant') {
    const key = keyFromFifths(rng.pick(SECONDARY_KEYS));
    const degree = rng.int(2, 6);
    const triads = diatonicTriads(key);
    const target = required(triads[degree - 1]);
    const dominantRoot = transposeBy({ ...target.chord.root, octave: 4 }, parseInterval('P5'));
    const block = (c: Parameters<typeof chordPitches>[0]) =>
      `(${chordPitches(c, { octave: 4 })
        .map((p) => formatPitch(p))
        .join(' ')})`;
    const signature = keyFifths(key) === 0 ? '' : ` key:${formatNoteName(key.tonic)} |`;
    const source: LevelFourSource = {
      kind: 'score',
      score: parseScore(
        `treble |${signature} 4/4 | ${block(required(triads[0]).chord)}/2 ${block(
          chord({ letter: dominantRoot.letter, alter: dominantRoot.alter }, 'dominant7', 0),
        )}/2 | ${block(target.chord)}/1`,
      ),
    };
    return {
      source,
      choices: options(
        `secondary:${String(degree)}`,
        [2, 3, 4, 5, 6].map((d) => `secondary:${String(d)}`),
        rng,
      ),
    };
  }
  if (topic === 'common-tone') {
    const key = keyFromFifths(rng.pick(SECONDARY_KEYS));
    const triads = diatonicTriads(key).filter((t) => t.quality !== 'diminished');
    const pairs = triads.flatMap((a) =>
      triads
        .filter((b) => {
          const steps =
            (diatonicIndex({ ...b.chord.root, octave: 4 }) -
              diatonicIndex({ ...a.chord.root, octave: 4 }) +
              7) %
            7;
          return steps === 3 || steps === 4;
        })
        .map((b) => [a, b] as const),
    );
    const [first, second] = rng.pick(pairs);
    const block = (c: Parameters<typeof chordPitches>[0]) =>
      `(${chordPitches(c, { octave: 4 })
        .map((p) => formatPitch(p))
        .join(' ')})/2`;
    const source: LevelFourSource = {
      kind: 'score',
      score: parseScore(`treble | 4/4 | ${block(first.chord)} ${block(second.chord)}`),
    };
    const { tone, all } = commonTone(source);
    return {
      source,
      choices: options(
        `note:${tone}`,
        all.map((name) => `note:${name}`),
        rng,
      ),
    };
  }
  if (topic === 'sonata-key-plan') {
    const key = keyFromFifths(rng.pick(SONATA_FIFTHS), rng.pick(['major', 'minor'] as const));
    const id = (k: Key) => `key:${k.mode}:${formatNoteName(k.tonic)}`;
    const subdominant = keyFromFifths(keyFifths(key) - 1, key.mode);
    return {
      source: { kind: 'key', key },
      choices: rng.shuffle([id(secondaryKey(key)), id(subdominant), id(parallelKey(key)), id(key)]),
    };
  }
  if (topic === 'sonata-section') {
    const asked = params.sections ?? SONATA_SECTIONS;
    const section = rng.pick([...asked]);
    const key = keyFromFifths(rng.pick(SONATA_FIFTHS), rng.pick(['major', 'minor'] as const));
    const source: LevelFourSource =
      section === 'development'
        ? {
            kind: 'sonata',
            key,
            material: 'motifs',
            keys: rng
              .shuffle([
                relativeKey(keyFromFifths(keyFifths(key) + 1, key.mode)),
                relativeKey(keyFromFifths(keyFifths(key) - 1, key.mode)),
                relativeKey(key),
              ])
              .slice(0, 3),
          }
        : {
            kind: 'sonata',
            key,
            material: 'themes',
            keys: [key, section === 'exposition' ? secondaryKey(key) : key],
          };
    return {
      source,
      choices: rng.shuffle(SONATA_SECTIONS.map((value) => `section:${value}`)),
    };
  }
  if (topic === 'partial-interval') {
    const [lower, upper] = rng.pick(PARTIAL_PAIRS);
    return {
      source: { kind: 'partials', lower, upper },
      choices: rng.shuffle(['P8', 'P5', 'P4', 'P12'].map((value) => `interval:${value}`)),
    };
  }
  const base = rng.pick([200, 220, 240, 260, 280, 300]);
  const tuning = rng.pick(['pure', 'equal'] as const);
  return {
    source: { kind: 'frequency', base, tuning },
    choices: rng.shuffle(
      [3 / 2, EQUAL_FIFTH, 4 / 3, 2].map((ratio) => `hz:${String(frequencyTenths(base, ratio))}`),
    ),
  };
}
