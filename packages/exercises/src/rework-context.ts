// Anwendungsquellen der Nacharbeit nach dem Erstdurchgang der Stufen 3–4 (M5 N5).
// Antworten folgen aus der sichtbaren Quelle, nie aus Metadaten.
import type { ChordType, Key, NoteName, Pitch, Rng } from '@harmonia/theory';
import {
  chord,
  chordPitches,
  chordTones,
  diatonicIndex,
  diatonicSevenths,
  formatNoteName,
  formatPitch,
  formatTimeSignature,
  identifyChord,
  intervalBetween,
  keyFifths,
  keyFromFifths,
  midi,
  parseInterval,
  parsePitch,
  sameNoteName,
  semitones,
  transposeBy,
} from '@harmonia/theory';
import type { Score, VoiceEvent } from '@harmonia/notation';
import { eventPitches, parseScore, validateScore } from '@harmonia/notation';
import { options } from './parameters.ts';

export const REWORK_CONTEXT_TOPICS = [
  'diatonic-seventh',
  'instrument-family',
  'two-five-one',
  'guide-tone',
  'system-note',
  'syncopation-stress',
  'hemiola',
  'chord-doubling',
  'voice-range',
  'modulation-confirm',
] as const;
export type ReworkContextTopic = (typeof REWORK_CONTEXT_TOPICS)[number];
export function isReworkContextTopic(topic: string): topic is ReworkContextTopic {
  return (REWORK_CONTEXT_TOPICS as readonly string[]).includes(topic);
}

/** Instrumente mit Grenzfällen der Familienzuordnung (Karte „Wie der Ton entsteht“). */
export const INSTRUMENTS = [
  'metal-flute',
  'saxophone',
  'horn',
  'xylophone',
  'double-bass-pizzicato',
  'timpani',
] as const;
export type InstrumentId = (typeof INSTRUMENTS)[number];
export type SoundProduction = 'edge' | 'reed' | 'lips' | 'struck' | 'string';
export type InstrumentFamily = 'strings' | 'woodwinds' | 'brass' | 'percussion';
/** Art der Klangerzeugung je Instrument; die Quelle beschreibt sie im Text. */
export const PRODUCTION: Readonly<Record<InstrumentId, SoundProduction>> = {
  'metal-flute': 'edge',
  saxophone: 'reed',
  horn: 'lips',
  xylophone: 'struck',
  'double-bass-pizzicato': 'string',
  timpani: 'struck',
};
/** Orchesterfamilie aus der Klangerzeugung, nicht aus dem Material. */
export const FAMILY: Readonly<Record<SoundProduction, InstrumentFamily>> = {
  edge: 'woodwinds',
  reed: 'woodwinds',
  lips: 'brass',
  struck: 'percussion',
  string: 'strings',
};

export interface ProgressionChord {
  readonly root: NoteName;
  readonly type: ChordType;
}
export type SatbVoiceName = 'soprano' | 'alto' | 'tenor' | 'bass';
export type ReworkSource =
  | {
      readonly kind: 'score';
      readonly score: Score;
      readonly target?: number;
      readonly key?: Key;
    }
  | {
      readonly kind: 'progression';
      readonly key: Key;
      readonly chords: readonly ProgressionChord[];
      /** Nur `two-five-one`: Position des ausgelassenen Akkords. */
      readonly missing?: number;
      /** Nur `guide-tone`: liegen bleibender Ton oder Auflösung der Septime. */
      readonly ask?: 'held' | 'resolved';
    }
  | { readonly kind: 'instrument'; readonly instrument: InstrumentId };

function required<T>(value: T | undefined): T {
  if (value === undefined) throw new RangeError('Kontextquelle fehlt');
  return value;
}
function validScore(source: ReworkSource, staves: number): Score {
  if (
    source.kind !== 'score' ||
    validateScore(source.score).length ||
    source.score.staves.length !== staves
  )
    throw new RangeError(`Gültige Notenquelle mit ${String(staves)} Notensystemen erwartet`);
  return source.score;
}
const pcName = (name: NoteName) => formatNoteName({ letter: name.letter, alter: name.alter });
const BEATS: Readonly<Record<string, number>> = { whole: 4, half: 2, quarter: 1, eighth: 0.5 };
function length(event: VoiceEvent): number {
  const base = BEATS[event.duration.value];
  if (base === undefined || event.duration.tuplet) throw new RangeError('Einfacher Notenwert');
  return base * (2 - 0.5 ** event.duration.dots);
}
/** Einsätze und Dauern einer einstimmigen Zeile über alle Takte, gebundene Töne zusammengefasst. */
function sounding(score: Score, staff = 0): { at: number; length: number; pitch: Pitch }[] {
  const tones: { at: number; length: number; pitch: Pitch; tied: boolean }[] = [];
  let at = 0;
  for (const measure of required(score.staves[staff]).measures) {
    if (measure.voices.length !== 1) throw new RangeError('Eine Stimme je Notensystem erwartet');
    for (const event of required(measure.voices[0]).events) {
      const d = length(event);
      if (event.kind === 'note') {
        const last = tones.at(-1);
        if (last?.tied && last.at + last.length === at && midi(last.pitch) === midi(event.pitch)) {
          last.length += d;
          last.tied = event.tie;
        } else tones.push({ at, length: d, pitch: event.pitch, tied: event.tie });
      } else if (event.kind !== 'rest') throw new RangeError('Einzeltöne erwartet');
      at += d;
    }
  }
  return tones.map(({ at: start, length: d, pitch }) => ({ at: start, length: d, pitch }));
}

// ---------- Stufe 3 ----------

const ROMAN_SEVENTHS = ['Imaj7', 'ii7', 'iii7', 'IVmaj7', 'V7', 'vi7', 'viiø7'] as const;
export const romanSeventh = (degree: number) => required(ROMAN_SEVENTHS[degree - 1]);
/** Stufe des notierten Vierklangs in der angegebenen Durtonart. */
export function diatonicSeventhDegree(source: ReworkSource): number {
  const score = validScore(source, 1);
  if (source.kind !== 'score' || source.key?.mode !== 'major')
    throw new RangeError('Durtonart fehlt');
  const pitches = score.staves.flatMap((s) =>
    s.measures.flatMap((m) => m.voices.flatMap((v) => v.events.flatMap(eventPitches))),
  );
  const matches = identifyChord(pitches, { extended: true }).filter(
    (m) => !m.omitted.length && m.chord.inversion === 0,
  );
  const found = matches.length === 1 ? required(matches[0]).chord : undefined;
  if (!found || pitches.length !== 4) throw new RangeError('Septakkord in Grundstellung erwartet');
  const degree = diatonicSevenths(source.key).find(
    (d) => sameNoteName(d.chord.root, found.root) && d.chord.type === found.type,
  );
  if (!degree) throw new RangeError('Kein leitereigener Vierklang');
  return degree.degree;
}

export function instrumentFamily(source: ReworkSource): InstrumentFamily {
  if (source.kind !== 'instrument' || !INSTRUMENTS.includes(source.instrument))
    throw new RangeError('Instrument fehlt');
  return FAMILY[PRODUCTION[source.instrument]];
}

const TWO_FIVE_ONE: readonly { readonly degree: number; readonly type: ChordType }[] = [
  { degree: 2, type: 'minor7' },
  { degree: 5, type: 'dominant7' },
  { degree: 1, type: 'major7' },
];
/** Leitereigene Septakkorde der Stufen II, V und I einer Durtonart. */
export function twoFiveOne(tonalKey: Key): ProgressionChord[] {
  const sevenths = diatonicSevenths(tonalKey);
  return TWO_FIVE_ONE.map(({ degree, type }) => {
    const found = required(sevenths[degree - 1]).chord;
    if (found.type !== type) throw new RangeError('Keine II–V–I-Folge');
    return { root: found.root, type: found.type };
  });
}
export const symbolId = (c: ProgressionChord) => `symbol:${pcName(c.root)}:${c.type}`;
function progressionOf(source: ReworkSource) {
  if (source.kind !== 'progression' || source.key.mode !== 'major')
    throw new RangeError('Akkordfolge in Dur erwartet');
  return source;
}
export function missingChord(source: ReworkSource): ProgressionChord {
  const p = progressionOf(source);
  const expected = twoFiveOne(p.key);
  if (
    p.chords.length !== 3 ||
    p.missing === undefined ||
    !p.chords.every((c, i) => i === p.missing || symbolId(c) === symbolId(required(expected[i])))
  )
    throw new RangeError('II–V–I mit einer Lücke erwartet');
  return required(expected[p.missing]);
}

// ---------- Stufe 4: Jazz ----------

/** Der liegen bleibende Ton (Terz von II = Septime von V) oder das Ziel der Septime von II. */
export function guideTone(source: ReworkSource): { tone: string; from: string[]; to: string[] } {
  const p = progressionOf(source);
  const [ii, v] = p.chords;
  if (!ii || !v || ii.type !== 'minor7' || v.type !== 'dominant7' || p.chords.length !== 2)
    throw new RangeError('II⁷–V⁷ erwartet');
  const from = chordTones(ii),
    to = chordTones(v);
  const fourth = intervalBetween({ ...ii.root, octave: 4 }, { ...v.root, octave: 4 });
  if (semitones(fourth) !== 5 && semitones(fourth) !== -7) throw new RangeError('Quartfall fehlt');
  if (p.ask === 'held') {
    const seventh = required(to[3]);
    if (!sameNoteName(seventh, required(from[1]))) throw new RangeError('Kein liegender Ton');
    return { tone: pcName(seventh), from: from.map(pcName), to: to.map(pcName) };
  }
  const resolved = transposeBy({ ...required(from[3]), octave: 5 }, parseInterval('-m2'));
  if (!sameNoteName(resolved, required(to[1]))) throw new RangeError('Septime löst nicht auf');
  return { tone: pcName(resolved), from: from.map(pcName), to: to.map(pcName) };
}

// ---------- Stufe 4: Notation und Rhythmus ----------

/** Ton im oberen Notensystem, der zusammen mit dem Zielton des unteren einsetzt. */
export function systemNote(source: ReworkSource): { upper: Pitch; beat: number } {
  const score = validScore(source, 2);
  const target = source.kind === 'score' ? source.target : undefined;
  const lower = sounding(score, 1),
    upper = sounding(score, 0);
  if (target === undefined || !lower[target]) throw new RangeError('Zielton fehlt');
  const at = required(lower[target]).at;
  const match = upper.find((tone) => tone.at === at);
  if (!match) throw new RangeError('Kein gleichzeitiger Einsatz');
  return { upper: match.pitch, beat: (at % 4) + 1 };
}

export type SyncopationStress = 'beat3' | 'barline' | 'none';
/** Betonte Stelle, über die ein nach dem Schlag einsetzender Ton im 4/4-Takt gehalten wird. */
export function syncopationStress(source: ReworkSource): { stress: SyncopationStress; at: number } {
  const score = validScore(source, 1);
  const staff = required(score.staves[0]);
  if (formatTimeSignature(staff.timeSignature) !== '4/4' || staff.measures.some((m) => m.changes))
    throw new RangeError('4/4 ohne Wechsel erwartet');
  const held = sounding(score).filter((tone) => tone.at % 1 !== 0 && tone.length > 0.5);
  if (held.length > 1) throw new RangeError('Höchstens ein gehaltener Ton nach dem Schlag');
  const tone = held[0];
  if (!tone) return { stress: 'none', at: 0 };
  const end = tone.at + tone.length;
  const bar = Math.floor(tone.at / 4) * 4;
  if (tone.at < bar + 2 && end > bar + 2) return { stress: 'beat3', at: tone.at };
  if (end > bar + 4) return { stress: 'barline', at: tone.at };
  throw new RangeError('Ton reicht über keinen Schwerpunkt');
}

export type Grouping = '3+3' | '2+2+2';
/** Gruppierung von sechs Vierteln in zwei 3/4-Takten aus den tatsächlichen Toneinsätzen. */
export function hemiolaGrouping(source: ReworkSource): Grouping {
  const score = validScore(source, 1);
  const staff = required(score.staves[0]);
  const measures = staff.measures;
  if (formatTimeSignature(staff.timeSignature) !== '3/4' || measures.some((m) => m.changes))
    throw new RangeError('3/4 ohne Wechsel erwartet');
  const tones = sounding(score);
  const total = tones.reduce((sum, tone) => Math.max(sum, tone.at + tone.length), 0);
  if (measures.length !== 2 || total !== 6) throw new RangeError('Zwei 3/4-Takte erwartet');
  const starts = tones.map((tone) => tone.at);
  if (tones.length === 3 && tones.every((tone, i) => tone.at === i * 2 && tone.length === 2))
    return '2+2+2';
  if (
    starts.includes(0) &&
    starts.includes(3) &&
    tones.every((t) => t.at + t.length <= 3 || t.at >= 3)
  )
    return '3+3';
  throw new RangeError('Gruppierung außerhalb des Modells');
}

// ---------- Stufe 4: vierstimmige Akkorde ----------

export const SATB_RANGES: Readonly<Record<SatbVoiceName, readonly [string, string]>> = {
  soprano: ['C4', 'G5'],
  alto: ['G3', 'D5'],
  tenor: ['C3', 'G4'],
  bass: ['E2', 'C4'],
};
const VOICES: readonly SatbVoiceName[] = ['soprano', 'alto', 'tenor', 'bass'];
/** Sopran und Alt im oberen, Tenor und Bass im unteren Notensystem, je ein Akkord. */
export function satbPitches(source: ReworkSource): Record<SatbVoiceName, Pitch> {
  const score = validScore(source, 2);
  const chordOf = (staff: number) => {
    const events = required(score.staves[staff]).measures.flatMap((m) => {
      if (m.voices.length !== 1) throw new RangeError('Eine Stimme je Notensystem');
      return required(m.voices[0]).events;
    });
    const event = events[0];
    if (events.length !== 1 || event?.kind !== 'chord' || event.notes.length !== 2)
      throw new RangeError('Je ein Zweiklang erwartet');
    const [low, high] = [...event.notes.map((n) => n.pitch)].sort((a, b) => midi(a) - midi(b));
    return [required(low), required(high)] as const;
  };
  const [alto, soprano] = chordOf(0),
    [bass, tenor] = chordOf(1);
  return { soprano, alto, tenor, bass };
}
export type ChordRole = 'root' | 'third' | 'fifth';
/** Verdoppelter Akkordton eines vollständigen Dreiklangs in Grundstellung. */
export function doubledRole(source: ReworkSource): ChordRole {
  const voices = satbPitches(source);
  const pitches = VOICES.map((v) => voices[v]);
  const matches = identifyChord(pitches).filter(
    (m) => !m.omitted.length && m.chord.inversion === 0,
  );
  const found = matches.length === 1 ? required(matches[0]).chord : undefined;
  if (!found || !['major', 'minor'].includes(found.type))
    throw new RangeError('Vollständiger Dur- oder Molldreiklang in Grundstellung erwartet');
  const tones = chordTones(found);
  const counts = tones.map((tone) => pitches.filter((p) => sameNoteName(p, tone)).length);
  const index = counts.indexOf(2);
  if (index < 0 || counts.filter((c) => c === 2).length !== 1)
    throw new RangeError('Genau ein verdoppelter Ton erwartet');
  return required((['root', 'third', 'fifth'] as const)[index]);
}
const inRange = (voice: SatbVoiceName, p: Pitch) => {
  const [low, high] = SATB_RANGES[voice];
  return midi(p) >= midi(parsePitch(low)) && midi(p) <= midi(parsePitch(high));
};
/** Die eine Stimme außerhalb ihres Umfangs. */
export function voiceOutOfRange(source: ReworkSource): SatbVoiceName {
  const voices = satbPitches(source);
  const outside = VOICES.filter((v) => !inRange(v, voices[v]));
  if (outside.length !== 1) throw new RangeError('Genau eine Stimme außerhalb erwartet');
  return required(outside[0]);
}

// ---------- Stufe 4: Tonartwechsel ----------

export type TonalOutcome = 'modulation' | 'tonicization';
/** Schließt die Folge mit V⁷–I auf einer anderen Tonika als der Ausgangstonart, ist sie moduliert. */
export function modulationOutcome(source: ReworkSource): {
  outcome: TonalOutcome;
  final: NoteName;
} {
  const p = progressionOf(source);
  const last = p.chords.at(-1),
    before = p.chords.at(-2);
  if (!last || !before || last.type !== 'major' || before.type !== 'dominant7')
    throw new RangeError('Schluss V⁷–I erwartet');
  const fall = intervalBetween({ ...before.root, octave: 4 }, { ...last.root, octave: 4 });
  if (semitones(fall) !== 5 && semitones(fall) !== -7) throw new RangeError('Quintfall fehlt');
  const first = required(p.chords[0]);
  if (first.type !== 'major' || !sameNoteName(first.root, p.key.tonic))
    throw new RangeError('Beginn auf der Tonika erwartet');
  const tonicized = p.chords.some(
    (c, i) =>
      c.type === 'dominant7' &&
      i < p.chords.length - 2 &&
      !sameNoteName(transposeBy({ ...c.root, octave: 4 }, parseInterval('P4')), p.key.tonic),
  );
  if (!tonicized) throw new RangeError('Zwischendominante fehlt');
  return {
    outcome: sameNoteName(last.root, p.key.tonic) ? 'tonicization' : 'modulation',
    final: last.root,
  };
}

export function reworkContextAnswer(topic: ReworkContextTopic, source: ReworkSource): string {
  switch (topic) {
    case 'diatonic-seventh':
      return `roman:${String(diatonicSeventhDegree(source))}`;
    case 'instrument-family':
      return `family:${instrumentFamily(source)}`;
    case 'two-five-one':
      return symbolId(missingChord(source));
    case 'guide-tone':
      return `note:${guideTone(source).tone}`;
    case 'system-note':
      return `pitch:${formatPitch(systemNote(source).upper)}`;
    case 'syncopation-stress':
      return `stress:${syncopationStress(source).stress}`;
    case 'hemiola':
      return `grouping:${hemiolaGrouping(source)}`;
    case 'chord-doubling':
      return `role:${doubledRole(source)}`;
    case 'voice-range':
      return `voice:${voiceOutOfRange(source)}`;
    case 'modulation-confirm':
      return `tonal:${modulationOutcome(source).outcome}`;
  }
}

/** Klang der Akkordfolge nach der Wertung: Lücken mit dem fehlenden Akkord gefüllt, je eine ganze Note. */
export function progressionAudio(source: ReworkSource): Score {
  if (source.kind !== 'progression') throw new RangeError('Akkordfolge erwartet');
  const chords =
    source.missing === undefined
      ? source.chords
      : source.chords.map((c, i) => (i === source.missing ? missingChord(source) : c));
  const blocks = chords.map((c) => {
    const octave =
      diatonicIndex({ ...c.root, octave: 4 }) -
        diatonicIndex({ letter: 'C', alter: 0, octave: 4 }) >
      3
        ? 3
        : 4;
    return `${block(chordPitches(chord(c.root, c.type, 0), { octave }))}/1`;
  });
  return parseScore(`treble | 4/4 | ${blocks.join(' | ')}`);
}

// ---------- Erzeugung ----------

export interface ReworkGenerated {
  readonly source: ReworkSource;
  readonly choices: readonly string[];
}
const MAJOR_FIFTHS = [-2, -1, 0, 1, 2] as const;
const signature = (k: Key) => (keyFifths(k) === 0 ? '' : ` key:${formatNoteName(k.tonic)} |`);
const block = (pitches: readonly Pitch[]) => `(${pitches.map((p) => formatPitch(p)).join(' ')})`;

/** Alle Lagen eines Dreiklangs in Grundstellung mit geordneten Stimmen und üblichen Abständen. */
function voicings(root: NoteName, type: 'major' | 'minor') {
  const tones = chordTones({ root, type });
  const candidates: Pitch[] = [];
  for (let octave = 1; octave <= 6; octave++)
    for (const tone of tones) candidates.push({ ...tone, octave });
  const low = midi(parsePitch('C2')),
    high = midi(parsePitch('C6'));
  const pool = candidates.filter((p) => midi(p) >= low && midi(p) <= high);
  const result: Record<SatbVoiceName, Pitch>[] = [];
  for (const bass of pool.filter((p) => sameNoteName(p, required(tones[0]))))
    for (const tenor of pool)
      for (const alto of pool)
        for (const soprano of pool) {
          const m = [bass, tenor, alto, soprano].map(midi);
          const [b, t, a, s] = m as [number, number, number, number];
          if (!(b < t && t < a && a < s) || s - a > 12 || a - t > 12) continue;
          if (
            !tones.every((tone) => [bass, tenor, alto, soprano].some((p) => sameNoteName(p, tone)))
          )
            continue;
          result.push({ soprano, alto, tenor, bass });
        }
  return result;
}
const VOICING_ROOTS = [
  ['C', 'major'],
  ['D', 'minor'],
  ['F', 'major'],
  ['G', 'major'],
  ['A', 'minor'],
] as const;
function satbScore(v: Record<SatbVoiceName, Pitch>) {
  return parseScore(
    `treble | 4/4 | ${block([v.alto, v.soprano])}/1\nbass | 4/4 | ${block([v.bass, v.tenor])}/1`,
  );
}

const SYSTEM_UPPER = [
  ['4', '4', '4', '4'],
  ['2', '4', '4'],
  ['4', '4', '2'],
  ['8', '8', '4', '2'],
] as const;
const SYSTEM_LOWER = [
  ['2', '2'],
  ['4', '4', '2'],
  ['2', '4', '4'],
] as const;
const quarterValue = (text: string) => ({ '2': 2, '4': 1, '8': 0.5 })[text] ?? 0;
const starts = (rhythm: readonly string[]) =>
  rhythm.map((_, i) => rhythm.slice(0, i).reduce((sum, value) => sum + quarterValue(value), 0));
const line = (pitches: readonly string[], rhythm: readonly string[]) =>
  pitches.map((p, i) => `${p}/${required(rhythm[i])}`).join(' ');

const SYNCOPATION_PATTERNS: Readonly<Record<SyncopationStress, readonly string[]>> = {
  beat3: ['A/4 B/8 C/8~ C/4 D/4 | E/1', 'A/8 B/8 C/8 D/8~ D/4 E/4 | F/1'],
  barline: ['A/4 B/4 C/4 D/8 E/8~ | E/4 F/4 G/2', 'A/2 B/4 C/8 D/8~ | D/2 E/2'],
  none: ['A/4 B/8 C/8 D/4 E/4 | F/1', 'A/4 B/4 C/4 D/8 E/8 | F/4 G/4 A/2'],
};
const HEMIOLA_PATTERNS: Readonly<Record<Grouping, readonly string[]>> = {
  '2+2+2': ['A/2 B/4~ | B/4 C/2'],
  '3+3': ['A/2 B/4 | C/2 D/4', 'A/2. | B/2.', 'A/4 B/4 C/4 | D/2 E/4'],
};
const MELODY = ['C5', 'B4', 'A4', 'G4', 'F4', 'E4', 'D4'] as const;
function fillLetters(pattern: string, rng: Rng) {
  const pitches = rng.shuffle([...MELODY]);
  const letters = [...new Set(pattern.match(/[A-G](?=\/)/gu) ?? [])];
  return pattern.replace(/[A-G](?=\/)/gu, (letter) => required(pitches[letters.indexOf(letter)]));
}

export function generateReworkContext(topic: ReworkContextTopic, rng: Rng): ReworkGenerated {
  if (topic === 'diatonic-seventh') {
    const k = keyFromFifths(rng.pick(MAJOR_FIFTHS));
    const degree = rng.int(1, 7);
    const found = required(diatonicSevenths(k)[degree - 1]).chord;
    const octave =
      diatonicIndex({ ...found.root, octave: 4 }) -
        diatonicIndex({ letter: 'C', alter: 0, octave: 4 }) >
      4
        ? 3
        : 4;
    const source: ReworkSource = {
      kind: 'score',
      key: k,
      score: parseScore(
        `treble |${signature(k)} 4/4 | ${block(chordPitches(found, { octave }))}/1`,
      ),
    };
    return {
      source,
      choices: options(
        `roman:${String(degree)}`,
        [1, 2, 3, 4, 5, 6, 7].map((d) => `roman:${String(d)}`),
        rng,
      ),
    };
  }
  if (topic === 'instrument-family') {
    const instrument = rng.pick([...INSTRUMENTS]);
    return {
      source: { kind: 'instrument', instrument },
      choices: rng.shuffle(
        (['strings', 'woodwinds', 'brass', 'percussion'] as const).map((f) => `family:${f}`),
      ),
    };
  }
  if (topic === 'two-five-one') {
    const k = keyFromFifths(rng.pick(MAJOR_FIFTHS));
    const chords = twoFiveOne(k);
    const missing = rng.int(0, 2);
    const answer = required(chords[missing]);
    const pool = [
      ...(['minor7', 'dominant7', 'major7', 'halfDiminished7'] as const).map((type) =>
        symbolId({ root: answer.root, type }),
      ),
      ...chords
        .filter((_, i) => i !== missing)
        .map((c) => symbolId({ root: c.root, type: answer.type })),
    ];
    return {
      source: { kind: 'progression', key: k, chords, missing },
      choices: options(symbolId(answer), pool, rng),
    };
  }
  if (topic === 'guide-tone') {
    const k = keyFromFifths(rng.pick(MAJOR_FIFTHS));
    const [ii, v] = twoFiveOne(k);
    const ask = rng.pick(['held', 'resolved'] as const);
    const source: ReworkSource = {
      kind: 'progression',
      key: k,
      chords: [required(ii), required(v)],
      ask,
    };
    const { tone, from, to } = guideTone(source);
    return {
      source,
      choices: options(
        `note:${tone}`,
        (ask === 'held' ? from : to).map((n) => `note:${n}`),
        rng,
      ),
    };
  }
  if (topic === 'system-note') {
    const upperRhythm = rng.pick(SYSTEM_UPPER),
      lowerRhythm = rng.pick(SYSTEM_LOWER);
    const upper = rng.shuffle(['G4', 'A4', 'B4', 'C5', 'D5', 'E5']).slice(0, upperRhythm.length),
      lower = rng.shuffle(['C3', 'D3', 'E3', 'F3', 'G3']).slice(0, lowerRhythm.length);
    const upperStarts = starts(upperRhythm);
    const targets = starts(lowerRhythm).flatMap((at, i) =>
      i > 0 && upperStarts.includes(at) ? [i] : [],
    );
    const target = rng.pick(targets);
    const source: ReworkSource = {
      kind: 'score',
      target,
      score: parseScore(
        `treble | 4/4 | ${line(upper, upperRhythm)}\nbass | 4/4 | ${line(lower, lowerRhythm)}`,
      ),
    };
    const answer = reworkContextAnswer(topic, source);
    return {
      source,
      choices: options(
        answer,
        upper.map((p) => `pitch:${p}`),
        rng,
      ),
    };
  }
  if (topic === 'syncopation-stress') {
    const stress = rng.pick(['beat3', 'barline', 'none'] as const);
    const pattern = fillLetters(rng.pick(SYNCOPATION_PATTERNS[stress]), rng);
    return {
      source: { kind: 'score', score: parseScore(`treble | 4/4 | ${pattern}`) },
      choices: rng.shuffle(['stress:beat3', 'stress:barline', 'stress:none']),
    };
  }
  if (topic === 'hemiola') {
    const grouping = rng.pick(['3+3', '2+2+2'] as const);
    const pattern = fillLetters(rng.pick(HEMIOLA_PATTERNS[grouping]), rng);
    return {
      source: { kind: 'score', score: parseScore(`treble | 3/4 | ${pattern}`) },
      choices: ['grouping:3+3', 'grouping:2+2+2'],
    };
  }
  if (topic === 'chord-doubling') {
    const [rootText, type] = rng.pick(VOICING_ROOTS);
    const root = { letter: rootText, alter: 0 } as NoteName;
    const role = rng.pick(['root', 'third', 'fifth'] as const);
    const tone = required(chordTones({ root, type })[['root', 'third', 'fifth'].indexOf(role)]);
    const all = voicings(root, type).filter(
      (v) =>
        VOICES.every((name) => inRange(name, v[name])) &&
        VOICES.filter((name) => sameNoteName(v[name], tone)).length === 2,
    );
    const source: ReworkSource = { kind: 'score', score: satbScore(rng.pick(all)) };
    return { source, choices: ['role:root', 'role:third', 'role:fifth'] };
  }
  if (topic === 'voice-range') {
    const voice = rng.pick([...VOICES]);
    const near = (v: Record<SatbVoiceName, Pitch>) => {
      const outside = VOICES.filter((name) => !inRange(name, v[name]));
      if (outside.length !== 1 || outside[0] !== voice) return false;
      const [low, high] = SATB_RANGES[voice];
      const p = midi(v[voice]);
      return p >= midi(parsePitch(low)) - 5 && p <= midi(parsePitch(high)) + 5;
    };
    // Nur Akkorde, die für diese Stimme eine knapp überschrittene Lage haben.
    const pools = VOICING_ROOTS.map(([rootText, type]) =>
      voicings({ letter: rootText, alter: 0 }, type).filter(near),
    ).filter((pool) => pool.length > 0);
    const source: ReworkSource = { kind: 'score', score: satbScore(rng.pick(rng.pick(pools))) };
    return { source, choices: VOICES.map((v) => `voice:${v}`) };
  }
  // modulation-confirm
  const k = keyFromFifths(rng.pick([-1, 0, 1] as const));
  const triad = (degree: number, type: ChordType): ProgressionChord => ({
    root: required(diatonicSevenths(k)[degree - 1]).chord.root,
    type,
  });
  const fifthAbove = (c: ProgressionChord, type: ChordType): ProgressionChord => {
    const p = transposeBy({ ...c.root, octave: 4 }, parseInterval('P5'));
    return { root: { letter: p.letter, alter: p.alter }, type };
  };
  const tonic = triad(1, 'major'),
    dominant = triad(5, 'major'),
    secondary = fifthAbove(dominant, 'dominant7');
  const outcome = rng.pick(['modulation', 'tonicization'] as const);
  const chords =
    outcome === 'tonicization'
      ? [tonic, secondary, dominant, triad(5, 'dominant7'), tonic]
      : [tonic, secondary, dominant, triad(6, 'minor'), secondary, dominant];
  return {
    source: { kind: 'progression', key: k, chords },
    choices: ['tonal:modulation', 'tonal:tonicization'],
  };
}
