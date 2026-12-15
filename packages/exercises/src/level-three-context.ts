// Anwendungsquellen der Stufe 3 (M5 N-D3). Antworten folgen aus der sichtbaren Quelle, nie aus Metadaten.
import type { ChordType, Key, Pitch, Rng } from '@harmonia/theory';
import {
  buildScale,
  chord,
  chordPitches,
  diatonicIndex,
  diatonicTriads,
  formatNoteName,
  formatPitch,
  identifyChord,
  keyFifths,
  keyFromFifths,
  midi,
  parseNoteName,
  parsePitch,
  scaleIntervals,
  semitones,
} from '@harmonia/theory';
import type { Score } from '@harmonia/notation';
import { eventPitches, parseScore, validateScore } from '@harmonia/notation';
import { options } from './parameters.ts';

export const LEVEL_THREE_CONTEXT_TOPICS = [
  'mode-identify',
  'common-chord',
  'leading-tone-target',
  'motif-relation',
  'period-ending',
  'edition-evidence',
  'lead-sheet-symbol',
] as const;
export type LevelThreeContextTopic = (typeof LEVEL_THREE_CONTEXT_TOPICS)[number];
export function isLevelThreeContextTopic(topic: string): topic is LevelThreeContextTopic {
  return (LEVEL_THREE_CONTEXT_TOPICS as readonly string[]).includes(topic);
}

/** Kirchentonarten der Stufe 3. Ionisch und Äolisch sind ab Lektion 1 eingeführt. */
export const CHURCH_MODES = ['ionian', 'dorian', 'mixolydian', 'aeolian'] as const;
export type ChurchMode = (typeof CHURCH_MODES)[number];
const BASE_MODES: readonly ChurchMode[] = ['ionian', 'aeolian'];

export const EDITION_FINDINGS = ['bracketed', 'reported', 'unreported', 'corrected'] as const;
export type EditionFinding = (typeof EDITION_FINDINGS)[number];
const EDITION_ANSWERS: Readonly<Record<EditionFinding, string>> = {
  bracketed: 'edition:editorial',
  reported: 'edition:source-reading',
  unreported: 'edition:unresolved',
  corrected: 'edition:later-layer',
};

export type LevelThreeSource =
  | { readonly kind: 'score'; readonly score: Score }
  | { readonly kind: 'key'; readonly key: Key; readonly direction?: 1 | -1 }
  | { readonly kind: 'edition'; readonly finding: EditionFinding };

function required<T>(value: T | undefined): T {
  if (value === undefined) throw new RangeError('Kontextquelle fehlt');
  return value;
}
function scoreOf(source: LevelThreeSource): Score {
  if (source.kind !== 'score' || validateScore(source.score).length)
    throw new RangeError('Gültige Notenquelle erwartet');
  return source.score;
}
/** Tonhöhen je Takt der einzigen Stimme. */
function bars(source: LevelThreeSource): Pitch[][] {
  const staff = scoreOf(source).staves[0];
  if (scoreOf(source).staves.length !== 1 || !staff) throw new RangeError('Ein System erwartet');
  return staff.measures.map((measure) => {
    if (measure.voices.length !== 1) throw new RangeError('Eine Stimme erwartet');
    return required(measure.voices[0]).events.flatMap(eventPitches);
  });
}
const steps = (pitches: readonly Pitch[]) =>
  pitches.slice(1).map((pitch, index) => midi(pitch) - midi(required(pitches[index])));
const letterSteps = (pitches: readonly Pitch[]) =>
  pitches
    .slice(1)
    .map((pitch, index) => diatonicIndex(pitch) - diatonicIndex(required(pitches[index])));
/** Halbtonfolge eines Modus, aus der Engine-Tabelle der Intervalle vom Grundton. */
export function modeSteps(mode: ChurchMode): number[] {
  const fromTonic = [...scaleIntervals(mode).map(semitones), 12];
  return fromTonic.slice(1).map((value, index) => value - required(fromTonic[index]));
}
/** Leitereigene Dreiklänge als `chord:<Grundton>:<Art>`. */
function triadIds(key: Key): string[] {
  return diatonicTriads(key).map((t) => `chord:${formatNoteName(t.chord.root)}:${t.quality}`);
}
export function secondKey(source: LevelThreeSource): Key {
  if (source.kind !== 'key' || (source.direction !== 1 && source.direction !== -1))
    throw new RangeError('Zwei Quintnachbarn erwartet');
  return keyFromFifths(keyFifths(source.key) + source.direction, source.key.mode);
}
const C_MAJOR_LETTERS = new Set(
  buildScale(parsePitch('C4'), 'major').map((pitch) => `${pitch.letter}${String(pitch.alter)}`),
);
const isCMajorTone = (pitch: Pitch) => C_MAJOR_LETTERS.has(`${pitch.letter}${String(pitch.alter)}`);
/** Der einzige in C-Dur fremde Ton und sein Folgeton (Leittonauflösung). */
export function leadingTone(source: LevelThreeSource): { altered: Pitch; target: Pitch } {
  const pitches = bars(source).flat();
  const foreign = pitches.flatMap((pitch, index) => (isCMajorTone(pitch) ? [] : [index]));
  if (foreign.length !== 1) throw new RangeError('Genau ein neues Versetzungszeichen erwartet');
  const index = required(foreign[0]);
  const altered = required(pitches[index]),
    target = required(pitches[index + 1]);
  if (midi(target) - midi(altered) !== 1 || diatonicIndex(target) - diatonicIndex(altered) !== 1)
    throw new RangeError('Leitton muss sich einen kleinen Sekundschritt aufwärts auflösen');
  return { altered, target };
}
/** Schlusstöne beider Phrasen in C-Dur. */
export function phraseEndings(source: LevelThreeSource): [Pitch, Pitch] {
  const values = bars(source);
  if (values.length !== 2) throw new RangeError('Zwei Phrasen erwartet');
  const first = required(values[0]),
    second = required(values[1]);
  if (!first.every(isCMajorTone) || !second.every(isCMajorTone))
    throw new RangeError('Phrasen in C-Dur erwartet');
  return [required(first.at(-1)), required(second.at(-1))];
}

export function levelThreeContextAnswer(
  topic: LevelThreeContextTopic,
  source: LevelThreeSource,
  choices: readonly string[],
): string {
  switch (topic) {
    case 'mode-identify': {
      const pitches = bars(source).flat();
      if (pitches.length !== 8) throw new RangeError('Acht Tonleitertöne erwartet');
      const pattern = steps(pitches).join(',');
      const matches = CHURCH_MODES.filter((mode) => modeSteps(mode).join(',') === pattern);
      if (matches.length !== 1 || letterSteps(pitches).some((step) => step !== 1))
        throw new RangeError('Eindeutige Kirchentonleiter erwartet');
      return `mode:${required(matches[0])}`;
    }
    case 'common-chord': {
      if (source.kind !== 'key') throw new RangeError('Tonartquelle fehlt');
      const second = new Set(triadIds(secondKey(source)));
      const common = triadIds(source.key).filter((id) => second.has(id));
      const matches = choices.filter((id) => common.includes(id));
      if (matches.length !== 1) throw new RangeError('Genau ein gemeinsamer Akkord erforderlich');
      return required(matches[0]);
    }
    case 'leading-tone-target': {
      const { target } = leadingTone(source);
      return `note:${formatNoteName(target)}`;
    }
    case 'motif-relation': {
      const values = bars(source);
      const first = required(values[0]),
        second = required(values[1]);
      if (values.length !== 2 || first.length !== 4 || second.length !== 4)
        throw new RangeError('Zwei Takte mit je vier Tönen erwartet');
      if (
        first.every((pitch, index) => formatPitch(pitch) === formatPitch(required(second[index])))
      )
        return 'motif:repetition';
      return letterSteps(first).join(',') === letterSteps(second).join(',')
        ? 'motif:shift'
        : 'motif:variation';
    }
    case 'period-ending': {
      const [first, second] = phraseEndings(source);
      const closed = (pitch: Pitch) =>
        pitch.letter === 'C' && pitch.alter === 0 ? 'closed' : 'open';
      return `period:${closed(first)}-${closed(second)}`;
    }
    case 'edition-evidence': {
      if (source.kind !== 'edition' || !EDITION_FINDINGS.includes(source.finding))
        throw new RangeError('Editionsdossier erwartet');
      return EDITION_ANSWERS[source.finding];
    }
    case 'lead-sheet-symbol': {
      const values = bars(source).flat();
      const matches = identifyChord(values, { extended: true }).filter(
        (match) => !match.omitted.length && match.chord.inversion === 0,
      );
      if (values.length !== 4 || matches.length !== 1)
        throw new RangeError('Eindeutiger Vierklang in Grundstellung erwartet');
      const value = required(matches[0]).chord;
      return `symbol:${formatNoteName(value.root)}:${value.type}`;
    }
  }
}

export interface LevelThreeParams {
  readonly scaleModes?: readonly ChurchMode[];
}
export interface LevelThreeGenerated {
  readonly source: LevelThreeSource;
  readonly choices: readonly string[];
}
const MODE_TONICS = ['C4', 'D4', 'F4', 'G4', 'A4'] as const;
/** Tonleiter mit höchstens zwei Vorzeichen, damit die Lesbarkeit nicht die Modusfrage überlagert. */
function modeScale(mode: ChurchMode, rng: Rng): Pitch[] {
  const candidates = MODE_TONICS.map((tonic) =>
    buildScale(parsePitch(tonic), mode, { includeOctave: true }),
  ).filter((scale) => scale.filter((pitch) => pitch.alter !== 0).length <= 2);
  return rng.pick(candidates);
}
function melody(
  barsOfPitches: readonly (readonly string[])[],
  last: 'quarter' | 'half' = 'quarter',
) {
  return parseScore(
    `treble | 4/4 | ${barsOfPitches
      .map((bar) =>
        bar
          .map((pitch, index) =>
            last === 'half' && index === bar.length - 1 ? `${pitch}/2` : `${pitch}/4`,
          )
          .join(' '),
      )
      .join(' | ')}`,
  );
}
const MOTIFS = [
  ['C4', 'D4', 'E4', 'C4'],
  ['E4', 'G4', 'F4', 'D4'],
  ['G4', 'E4', 'F4', 'D4'],
  ['D4', 'F4', 'E4', 'C4'],
] as const;
function shiftDiatonic(pitches: readonly string[], by: number): string[] {
  const scale = buildScale(parsePitch('C3'), 'major').concat(
    buildScale(parsePitch('C4'), 'major'),
    buildScale(parsePitch('C5'), 'major'),
  );
  return pitches.map((name) => {
    const index = scale.findIndex((pitch) => formatPitch(pitch) === name);
    return formatPitch(required(scale[index + by]));
  });
}
const LEADING_TONES = {
  G: ['A4', 'F#4', 'G4'],
  A: ['B4', 'G#4', 'A4'],
  D: ['E4', 'C#4', 'D4'],
  E: ['F4', 'D#4', 'E4'],
} as const;
const PHRASE_OPEN = ['D4', 'G4'] as const;
const LEAD_SHEET_TYPES: readonly ChordType[] = ['major7', 'dominant7', 'minor7', 'halfDiminished7'];

export function generateLevelThreeContext(
  topic: LevelThreeContextTopic,
  params: LevelThreeParams,
  rng: Rng,
): LevelThreeGenerated {
  if (topic === 'mode-identify') {
    const asked = params.scaleModes ?? CHURCH_MODES;
    const mode = rng.pick([...asked]);
    const scale = modeScale(mode, rng).map((pitch) => formatPitch(pitch));
    const source: LevelThreeSource = {
      kind: 'score',
      score: melody([scale.slice(0, 4), scale.slice(4)]),
    };
    const available = CHURCH_MODES.filter(
      (value) => asked.includes(value) || BASE_MODES.includes(value),
    ).map((value) => `mode:${value}`);
    return { source, choices: options(`mode:${mode}`, available, rng) };
  }
  if (topic === 'common-chord') {
    const key = keyFromFifths(rng.int(-2, 2));
    const source: LevelThreeSource = { kind: 'key', key, direction: rng.pick([1, -1] as const) };
    const first = triadIds(key),
      second = triadIds(secondKey(source));
    const common = first.filter((id) => second.includes(id));
    const single = [...first, ...second].filter(
      (id) => !common.includes(id) && !id.endsWith(':diminished'),
    );
    const answer = rng.pick(common);
    return { source, choices: rng.shuffle([answer, ...rng.shuffle(single).slice(0, 3)]) };
  }
  if (topic === 'leading-tone-target') {
    const target = rng.pick(Object.keys(LEADING_TONES) as (keyof typeof LEADING_TONES)[]);
    const opening = rng.pick([
      ['C4', 'E4', 'G4'],
      ['E4', 'D4', 'C4'],
      ['G4', 'F4', 'E4'],
    ]);
    const source: LevelThreeSource = {
      kind: 'score',
      score: melody([opening, [...LEADING_TONES[target]]], 'half'),
    };
    return {
      source,
      choices: options(
        `note:${target}`,
        Object.keys(LEADING_TONES).map((value) => `note:${value}`),
        rng,
      ),
    };
  }
  if (topic === 'motif-relation') {
    const motif = rng.pick(MOTIFS);
    const relation = rng.pick(['repetition', 'shift', 'variation'] as const);
    const second =
      relation === 'repetition'
        ? [...motif]
        : relation === 'shift'
          ? shiftDiatonic(motif, rng.pick([1, 2, 3]))
          : [...motif.slice(0, 3), shiftDiatonic([required(motif[3])], rng.pick([2, -2]))[0] ?? ''];
    const source: LevelThreeSource = { kind: 'score', score: melody([[...motif], second]) };
    return {
      source,
      choices: options(
        `motif:${relation}`,
        ['repetition', 'shift', 'variation'].map((value) => `motif:${value}`),
        rng,
      ),
    };
  }
  if (topic === 'period-ending') {
    const motif = rng.pick([
      ['C4', 'E4', 'G4'],
      ['E4', 'D4', 'C4'],
      ['G4', 'A4', 'G4'],
    ]);
    const shape = rng.pick(['open-closed', 'open-open', 'closed-open', 'closed-closed'] as const);
    const ending = (state: string) => (state === 'closed' ? 'C4' : rng.pick(PHRASE_OPEN));
    const [firstState = 'open', secondState = 'closed'] = shape.split('-');
    const source: LevelThreeSource = {
      kind: 'score',
      score: melody(
        [
          [...motif.slice(0, 2), ending(firstState)],
          [...motif.slice(0, 2), ending(secondState)],
        ],
        'half',
      ),
    };
    return {
      source,
      choices: options(
        `period:${shape}`,
        ['open-closed', 'open-open', 'closed-open', 'closed-closed'].map((v) => `period:${v}`),
        rng,
      ),
    };
  }
  if (topic === 'edition-evidence') {
    const finding = rng.pick(EDITION_FINDINGS);
    return {
      source: { kind: 'edition', finding },
      choices: options(EDITION_ANSWERS[finding], Object.values(EDITION_ANSWERS), rng),
    };
  }
  const root = parseNoteName(rng.pick(['C', 'D', 'G', 'A']));
  const type = rng.pick([...LEAD_SHEET_TYPES]);
  const pitches = chordPitches(chord(root, type, 0), { octave: 4 }).map((p) => formatPitch(p));
  const source: LevelThreeSource = {
    kind: 'score',
    score: parseScore(`treble | 4/4 | (${pitches.join(' ')})/1`),
  };
  const name = formatNoteName(root);
  return {
    source,
    choices: options(
      `symbol:${name}:${type}`,
      LEAD_SHEET_TYPES.map((value) => `symbol:${name}:${value}`),
      rng,
    ),
  };
}
