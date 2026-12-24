import type { Messages, TextLocale } from '@harmonia/i18n';
import {
  capitalizeFirst,
  createI18n,
  engineLanguage,
  notationSystem,
  textLocale,
} from '@harmonia/i18n';
import type { Pitch } from '@harmonia/theory';
import {
  buildScale,
  chordBass,
  chordPitches,
  chordTones,
  diatonicIndex,
  durationValue,
  equals,
  intervalBetween,
  intervalName,
  keyFromFifths,
  keyName,
  keySignature,
  LETTERS,
  midi,
  parseInterval,
  parsePitch,
  pitchName,
  sameNoteName,
  scaleTypeName,
  semitones,
  transposeBy,
} from '@harmonia/theory';
import type { Key, NoteName } from '@harmonia/theory';
import {
  chordAnswerPitches,
  chordFromId,
  chordReferencePitch,
  chordTargets,
  isChordItem,
  resolvedChord,
} from './chords.ts';
import { expectedAnswer } from './evaluate.ts';
import { choiceLabel, knowledgeDefinition, knowledgeFactLabel } from './feedback.ts';
import { intervalReadingPitches, isIntervalReadingItem } from './interval-reading.ts';
import { knowledgeChoiceFact, matchAnswerValues, orderAnswerValues } from './knowledge.ts';
import { answerPitch, inputTarget, isPitchInput } from './pitch-input.ts';
import { sourcePitch } from './staff-keyboard.ts';
import {
  isKeySignatureItem,
  isScaleItem,
  MVP_SCALE_TYPES,
  scaleAnswerPitches,
  scaleChoiceId,
  scalePitches,
  signatureAnswerId,
  signatureAnswerNotes,
  signatureKey,
  tonalityFromId,
} from './tonality.ts';
import type {
  ChordItem,
  ExerciseClef,
  Evaluation,
  ExerciseItem,
  IntervalItem,
  KeySignatureItem,
  KnowledgeItem,
  NoteItem,
  PitchInputItem,
  ScaleItem,
} from './types.ts';

/** Zwei gleich gebaute Klangbeispiele: die gewählte und die richtige Antwort. */
export interface DiagnosisComparison {
  readonly chosen: ExerciseItem;
  readonly correct: ExerciseItem;
  readonly chosenLabel: string;
  readonly correctLabel: string;
}
/**
 * Rückmeldung zur gewählten falschen Antwort (ADR 0094). `exerciseFeedback` begründet die Lösung,
 * die Diagnose den Unterschied zur eigenen Antwort. Sie ändert keine Wertung und erscheint nur,
 * wenn sich der Unterschied aus Aufgabe und Antwort sicher ableiten lässt.
 */
export interface AnswerDiagnosis {
  readonly message?: string;
  readonly comparison?: DiagnosisComparison;
}

type DiagnosisKey = `diagnosis.${keyof Messages['diagnosis']}`;
type Values = Readonly<Record<string, string | number>>;
interface Finding {
  readonly key: DiagnosisKey | 'diagnosis.scalePosition';
  readonly values?: Values;
}
const engines = new Map<string, ReturnType<typeof createI18n>>();
function text(
  locale: TextLocale,
  key:
    | Finding['key']
    | `exercise.${'halfSteps' | 'diatonicCount' | 'signatureCount' | 'signatureEmpty' | 'up' | 'down'}`
    | `glossary:${'sharp' | 'flat'}_${'one' | 'other'}`,
  values: Values = {},
): string {
  let engine = engines.get(textLocale(locale));
  if (!engine) {
    engine = createI18n(textLocale(locale));
    engines.set(textLocale(locale), engine);
  }
  const translate = engine.t as unknown as (key: string, values: Values) => string;
  return translate(key, values);
}
function name(pitch: Pitch, locale: TextLocale): string {
  return pitchName(pitch, {
    system: notationSystem(locale),
    octave: notationSystem(locale) === 'de' ? 'helmholtz' : 'scientific',
  });
}
function plainName(note: NoteName, locale: TextLocale): string {
  return pitchName({ ...note, octave: 4 }, { system: notationSystem(locale), octave: 'none' });
}
const halfSteps = (count: number, locale: TextLocale) =>
  text(locale, 'exercise.halfSteps', { count });
const mod7 = (value: number) => ((value % 7) + 7) % 7;
/** Abstand der Stammtöne ohne Oktave, 0 bis 6 aufwärts vom richtigen zum gewählten Ton. */
const letterSteps = (from: NoteName, to: NoteName) =>
  mod7(diatonicIndex({ ...to, octave: 4 }) - diatonicIndex({ ...from, octave: 4 }));

function noteFinding(item: NoteItem, answer: string, locale: TextLocale): Finding | undefined {
  if (item.question === 'staff-position') return undefined;
  const labels = {
    chosen: choiceLabel(item, answer, locale),
    correct: choiceLabel(item, expectedAnswer(item), locale),
  };
  const read = (id: string): NoteName & { octave?: number } => {
    if (!id.includes(':')) return parsePitch(id);
    const [letter, alter] = id.split(':');
    return { letter: letter as NoteName['letter'], alter: Number(alter) };
  };
  const chosen = read(answer),
    correct = read(expectedAnswer(item));
  if (sameNoteName(chosen, correct)) return { key: 'diagnosis.noteOctave', values: labels };
  if (item.presentation === 'octave-name') return undefined;
  if (chosen.letter === correct.letter)
    return item.presentation === 'natural'
      ? undefined
      : { key: 'diagnosis.noteAccidental', values: labels };
  const steps = letterSteps(correct, chosen);
  // Dieselbe Stelle heißt im Violinschlüssel zwei Stammtöne tiefer als im Bassschlüssel.
  if (item.clef === 'bass' && steps === 5 && chosen.alter === correct.alter)
    return {
      key: 'diagnosis.noteClef',
      values: { chosen: plainName(chosen, locale), correct: plainName(correct, locale) },
    };
  if (chosen.octave !== undefined && correct.octave !== undefined) {
    const distance = Math.abs(diatonicIndex(chosen as Pitch) - diatonicIndex(correct as Pitch));
    if (distance === 1) return { key: 'diagnosis.noteNeighbour', values: labels };
    if (distance === 2) return { key: 'diagnosis.noteThird', values: labels };
    return clefPathFinding(item, labels.correct, locale);
  }
  if (steps === 1 || steps === 6) return { key: 'diagnosis.noteNeighbour', values: labels };
  if (steps === 2 || steps === 5) return { key: 'diagnosis.noteThird', values: labels };
  return clefPathFinding(item, labels.correct, locale);
}
/** Ton, dessen Linie der Schlüssel selbst festlegt. */
const CLEF_NOTES: Readonly<Record<ExerciseClef, Pitch>> = {
  treble: { letter: 'G', alter: 0, octave: 4 },
  bass: { letter: 'F', alter: 0, octave: 3 },
};
/** Weit daneben hilft kein Vergleich mit der eigenen Antwort, sondern ein sicherer Weg zur Note. */
function clefPathFinding(item: NoteItem, correct: string, locale: TextLocale): Finding {
  const start = diatonicIndex(CLEF_NOTES[item.clef]),
    end = diatonicIndex(item.pitch);
  if (start === end) return { key: 'diagnosis.noteOnClefLine', values: { correct } };
  const path = Array.from(
    { length: Math.abs(end - start) + 1 },
    (_, index) => LETTERS[mod7(start + Math.sign(end - start) * index)],
  )
    .flatMap((letter) => (letter ? [plainName({ letter, alter: 0 }, locale)] : []))
    .join(' – ');
  return {
    key: item.clef === 'treble' ? 'diagnosis.noteFromTreble' : 'diagnosis.noteFromBass',
    values: { path, correct },
  };
}

function intervalDiagnosis(
  item: IntervalItem,
  answer: string,
  locale: TextLocale,
): AnswerDiagnosis | undefined {
  if (isIntervalReadingItem(item) && item.question !== 'quality') {
    const number = (id: string) => Number(id.slice(id.lastIndexOf(':') + 1));
    const difference = number(answer) - number(expectedAnswer(item));
    const key =
      item.question === 'number'
        ? difference === -1
          ? 'diagnosis.numberShort'
          : difference === 1
            ? 'diagnosis.numberLong'
            : undefined
        : item.question === 'semitones'
          ? difference === -1
            ? 'diagnosis.semitonesShort'
            : difference === 1
              ? 'diagnosis.semitonesLong'
              : undefined
          : undefined;
    return key ? { message: text(locale, key) } : undefined;
  }
  const [from, to] = isIntervalReadingItem(item)
    ? intervalReadingPitches(item)
    : ([item.from, item.to] as const);
  const chosen = parseInterval(answer),
    correct = parseInterval(expectedAnswer(item));
  const label = (id: string) => choiceLabel(item, id, locale);
  const distances = {
    chosen: capitalizeFirst(label(answer)),
    correct: capitalizeFirst(label(expectedAnswer(item))),
    chosenDistance: halfSteps(semitones(chosen), locale),
    correctDistance: halfSteps(semitones(correct), locale),
  };
  const difference = semitones(correct) - semitones(chosen);
  const finding: Finding =
    item.type === 'INTERVAL_IDENTIFY_AURAL' && difference !== 0
      ? {
          key: difference > 0 ? 'diagnosis.auralLarger' : 'diagnosis.auralSmaller',
          values: { ...distances, difference: halfSteps(Math.abs(difference), locale) },
        }
      : chosen.number === correct.number
        ? { key: 'diagnosis.intervalQuality', values: distances }
        : {
            key: difference === 0 ? 'diagnosis.intervalSpelling' : 'diagnosis.intervalNumber',
            values: {
              ...distances,
              from: name(from, locale),
              to: name(to, locale),
              count: text(locale, 'exercise.diatonicCount', { count: correct.number }),
              chosenCount: text(locale, 'exercise.diatonicCount', { count: chosen.number }),
            },
          };
  const message = text(locale, finding.key, finding.values);
  if (difference === 0) return { message };
  const down =
    midi(to) < midi(from) || (midi(to) === midi(from) && item.playback === 'melodic-down');
  const target = playable(() => transposeBy(from, { ...chosen, direction: down ? -1 : 1 }));
  return {
    message,
    ...(target
      ? {
          comparison: {
            chosen: { ...item, from, to: target },
            correct: { ...item, from, to },
            chosenLabel: label(answer),
            correctLabel: label(expectedAnswer(item)),
          },
        }
      : {}),
  };
}
/** Außerhalb der Klaviatur oder der Schreibweisen gibt es keinen Hörvergleich. */
function playable(build: () => Pitch): Pitch | undefined {
  try {
    const pitch = build();
    return midi(pitch) >= 21 && midi(pitch) <= 108 ? pitch : undefined;
  } catch (error) {
    if (error instanceof RangeError) return undefined;
    throw error;
  }
}

function chordFinding(item: ChordItem, answer: string, locale: TextLocale): Finding {
  const chosen = chordFromId(answer),
    correct = resolvedChord(item);
  const list = (notes: readonly NoteName[]) =>
    notes.map((note) => plainName(note, locale)).join(', ');
  if (sameNoteName(chosen.root, correct.root)) {
    if (chosen.type === correct.type)
      return {
        key: 'diagnosis.chordInversion',
        values: {
          chosen: plainName(chordBass(chosen), locale),
          correct: plainName(chordBass(correct), locale),
        },
      };
    const chosenTones = chordTones(chosen),
      correctTones = chordTones(correct);
    return {
      key: 'diagnosis.chordTones',
      values: {
        chosen: list(chosenTones.filter((a) => !correctTones.some((b) => sameNoteName(a, b)))),
        correct: list(correctTones.filter((a) => !chosenTones.some((b) => sameNoteName(a, b)))),
      },
    };
  }
  const values = {
    chosen: plainName(chosen.root, locale),
    correct: plainName(correct.root, locale),
  };
  return correct.inversion > 0 && sameNoteName(chosen.root, chordBass(correct))
    ? { key: 'diagnosis.chordBassAsRoot', values }
    : { key: 'diagnosis.chordRoot', values };
}
/** Beide Akkorde über demselben klingenden Grundton, damit nur Art oder Lage wechselt. */
function chordComparison(
  item: ChordItem,
  answer: string,
  locale: TextLocale,
): DiagnosisComparison | undefined {
  const chosen = chordFromId(answer),
    correct = resolvedChord(item);
  if (!sameNoteName(chosen.root, correct.root)) return undefined;
  const reference = chordReferencePitch(item);
  const pitches = [reference.octave - 1, reference.octave]
    .map((octave) => chordPitches(chosen, { octave }))
    .find((candidate) => candidate.some((pitch) => equals(pitch, reference)));
  const bass = pitches?.[0];
  if (!pitches || !bass || pitches.some((pitch) => midi(pitch) < 21 || midi(pitch) > 108))
    return undefined;
  return {
    chosen: { ...item, chord: chosen, bass, pitches },
    correct: item,
    chosenLabel: choiceLabel(item, answer, locale),
    correctLabel: choiceLabel(item, expectedAnswer(item), locale),
  };
}
function chordBuildFinding(
  item: ChordItem,
  answer: string,
  locale: TextLocale,
): Finding | undefined {
  const entered = (chordAnswerPitches(item, answer) ?? []).filter((pitch) => pitch !== null);
  const targets = chordTargets(item);
  const missing = targets.filter((target) => !entered.some((pitch) => equals(pitch, target)));
  const foreign = entered.filter((pitch) => !targets.some((target) => equals(pitch, target)));
  const list = (pitches: readonly Pitch[]) => pitches.map((p) => name(p, locale)).join(', ');
  if (!missing.length) return undefined;
  if (!foreign.length)
    return { key: 'diagnosis.buildDuplicate', values: { correct: list(missing) } };
  for (const pitch of foreign) {
    const values = { chosen: name(pitch, locale) };
    const respelled = missing.find((target) => diatonicIndex(target) === diatonicIndex(pitch));
    if (respelled)
      return {
        key: 'diagnosis.buildAccidental',
        values: { ...values, correct: name(respelled, locale) },
      };
    const displaced = missing.find((target) => sameNoteName(target, pitch));
    if (displaced)
      return {
        key: 'diagnosis.noteOctave',
        values: { ...values, correct: name(displaced, locale) },
      };
  }
  return {
    key: 'diagnosis.buildForeign',
    values: { chosen: list(foreign), correct: list(missing) },
  };
}

function scaleDiagnosis(
  item: ScaleItem,
  answer: string,
  locale: TextLocale,
): AnswerDiagnosis | undefined {
  const language = engineLanguage(locale).language;
  const targets = scalePitches(item);
  const build = (type: ScaleItem['scaleType']) =>
    buildScale(item.tonic, type, { direction: item.direction, includeOctave: true });
  if (item.type === 'SCALE_IDENTIFY') {
    const chosen = MVP_SCALE_TYPES.find((type) => scaleChoiceId(type) === answer);
    if (!chosen) return undefined;
    const other = build(chosen);
    const differing = targets.flatMap((pitch, index) => {
      const counterpart = other[index];
      return counterpart && !equals(pitch, counterpart) ? [[counterpart, pitch] as const] : [];
    });
    if (!differing.length) return undefined;
    const list = (side: 0 | 1) => differing.map((pair) => name(pair[side], locale)).join(', ');
    return {
      message: text(locale, 'diagnosis.scaleTones', { chosen: list(0), correct: list(1) }),
      comparison: {
        chosen: { ...item, scaleType: chosen, pitches: other },
        correct: item,
        chosenLabel: scaleTypeName(chosen, language),
        correctLabel: scaleTypeName(item.scaleType, language),
      },
    };
  }
  const entered = scaleAnswerPitches(item, answer);
  if (!entered) return undefined;
  const same = (pitches: readonly Pitch[]) =>
    pitches.every((pitch, index) => {
      const value = entered[index];
      return !!value && equals(pitch, value);
    });
  const type = MVP_SCALE_TYPES.find((type) => type !== item.scaleType && same(build(type)));
  if (type)
    return {
      message: text(locale, 'diagnosis.scaleType', {
        chosen: scaleTypeName(type, language),
        correct: scaleTypeName(item.scaleType, language),
      }),
    };
  const index = targets.findIndex((pitch, i) => {
    const value = entered[i];
    return !value || !equals(pitch, value);
  });
  const chosen = entered[index],
    correct = targets[index];
  if (index < 1 || !chosen || !correct) return undefined;
  return {
    message: text(locale, 'diagnosis.scalePosition', {
      count: index,
      chosen: name(chosen, locale),
      correct: name(correct, locale),
    }),
  };
}

function signatureLabel(key: Key, locale: TextLocale): string {
  const notes = keySignature(key);
  const first = notes[0];
  if (!first) return text(locale, 'exercise.signatureEmpty');
  return text(locale, 'exercise.signatureCount', {
    count: notes.length,
    sign: text(
      locale,
      `glossary:${first.alter > 0 ? 'sharp' : 'flat'}_${notes.length === 1 ? 'one' : 'other'}`,
    ),
  });
}
function signatureFinding(
  item: KeySignatureItem,
  answer: string,
  locale: TextLocale,
): Finding | undefined {
  const correct = signatureKey(item);
  const label = (key: Key) => keyName(key, engineLanguage(locale));
  if (item.type === 'KEYSIG_IDENTIFY') {
    const chosen = tonalityFromId(answer);
    return {
      key: 'diagnosis.signatureCompare',
      values: {
        chosen: label(chosen),
        chosenSignature: signatureLabel(chosen, locale),
        correctSignature: signatureLabel(correct, locale),
      },
    };
  }
  const entered = signatureAnswerNotes(answer);
  if (!entered) return undefined;
  const target = keySignature(correct);
  const sorted = (notes: readonly NoteName[]) =>
    notes
      .map((note) => `${note.letter}${String(note.alter)}`)
      .sort()
      .join();
  if (sorted(entered) === sorted(target))
    return {
      key: 'diagnosis.signatureOrder',
      values: { correct: target.map((note) => plainName(note, locale)).join(', ') },
    };
  // Eine vollständige andere Vorzeichnung: zuerst die Varianttonart mit demselben Grundton nennen.
  const fifths = entered.length * (entered[0]?.alter ?? 0);
  const sameMode = keyFromFifths(fifths, correct.mode);
  if (signatureAnswerId(keySignature(sameMode)) !== answer) return undefined;
  const otherMode = keyFromFifths(fifths, correct.mode === 'major' ? 'minor' : 'major');
  return {
    key: 'diagnosis.signatureOther',
    values: {
      chosen: label(sameNoteName(otherMode.tonic, correct.tonic) ? otherMode : sameMode),
      correct: label(correct),
    },
  };
}

function pitchInputFinding(
  item: PitchInputItem,
  answer: string,
  locale: TextLocale,
): Finding | undefined {
  const chosen = answerPitch(item, answer),
    correct = inputTarget(item);
  if (!chosen) return undefined;
  const values = { chosen: name(chosen, locale), correct: name(correct, locale) };
  const distance = midi(chosen) - midi(correct);
  if (item.type === 'KEY_FIND') {
    if (item.presentation === 'step') {
      const source = midi(sourcePitch(item.score));
      const gone = midi(chosen) - source,
        asked = midi(correct) - source;
      if (gone === -asked) return { key: 'diagnosis.stepDirection' };
      if (gone !== 0 && Math.sign(gone) === Math.sign(asked))
        return {
          key: 'diagnosis.stepSize',
          values: {
            chosen: halfSteps(Math.abs(gone), locale),
            correct: halfSteps(Math.abs(asked), locale),
          },
        };
      return undefined;
    }
    if (distance % 12 === 0) return { key: 'diagnosis.keyOctave' };
    const natural = { ...correct, alter: 0 };
    if (correct.alter !== 0 && midi(chosen) === midi(natural))
      return {
        key: 'diagnosis.keyNatural',
        values: {
          natural: plainName(natural, locale),
          distance: halfSteps(Math.abs(correct.alter), locale),
          direction: text(locale, correct.alter > 0 ? 'exercise.up' : 'exercise.down'),
        },
      };
    if (correct.alter !== 0 && midi(chosen) === midi(natural) - correct.alter)
      return {
        key: 'diagnosis.keyDirection',
        values: { natural: plainName(natural, locale) },
      };
    if (Math.abs(distance) === 1)
      return { key: distance < 0 ? 'diagnosis.keyRight' : 'diagnosis.keyLeft' };
    return undefined;
  }
  if (diatonicIndex(chosen) === diatonicIndex(correct))
    return { key: 'diagnosis.buildAccidental', values };
  if (sameNoteName(chosen, correct)) return { key: 'diagnosis.noteOctave', values };
  if (distance === 0) return { key: 'diagnosis.buildSpelling', values };
  if (item.type === 'INTERVAL_BUILD') {
    try {
      const built = intervalBetween(item.from, chosen),
        asked = intervalBetween(item.from, correct);
      if (built.number > 8) return undefined;
      const label = (value: typeof built) =>
        intervalName(value, { ...engineLanguage(locale), showDirection: false });
      if (built.direction !== asked.direction && midi(chosen) !== midi(item.from))
        return { key: 'diagnosis.buildDirection' };
      return {
        key: 'diagnosis.buildInterval',
        values: { chosen: label(built), correct: label(asked) },
      };
    } catch (error) {
      // Mehr als doppelt veränderte Intervalle haben keinen Namen.
      if (error instanceof RangeError) return undefined;
      throw error;
    }
  }
  const steps = diatonicIndex(chosen) - diatonicIndex(correct);
  if (Math.abs(steps) === 1) return { key: 'diagnosis.noteNeighbour', values };
  if (Math.abs(steps) === 2) return { key: 'diagnosis.noteThird', values };
  return undefined;
}

function knowledgeFinding(
  item: KnowledgeItem,
  answer: string,
  locale: TextLocale,
): Finding | undefined {
  const chosen = knowledgeChoiceFact(item, answer);
  if (!chosen) return undefined;
  if (item.gap) {
    const correct = knowledgeChoiceFact(item, expectedAnswer(item));
    if (!correct || !('duration' in chosen) || !('duration' in correct)) return undefined;
    const a = durationValue(chosen.duration),
      b = durationValue(correct.duration);
    const difference = a.num * b.den - b.num * a.den;
    if (difference === 0) return undefined;
    return { key: difference > 0 ? 'diagnosis.gapLong' : 'diagnosis.gapShort' };
  }
  return {
    key: 'diagnosis.knowledge',
    values: {
      term: capitalizeFirst(knowledgeFactLabel(chosen, locale)),
      definition: knowledgeDefinition(chosen, locale),
    },
  };
}

function finding(item: ExerciseItem, answer: string, locale: TextLocale): Finding | undefined {
  if (item.type === 'NOTE_NAME') return noteFinding(item, answer, locale);
  if (item.type === 'CHORD_IDENTIFY') return chordFinding(item, answer, locale);
  if (item.type === 'CHORD_BUILD') return chordBuildFinding(item, answer, locale);
  if (isKeySignatureItem(item)) return signatureFinding(item, answer, locale);
  if (isPitchInput(item)) return pitchInputFinding(item, answer, locale);
  if (item.type === 'KNOWLEDGE_MC') return knowledgeFinding(item, answer, locale);
  if (item.type === 'MATCH') {
    const values = matchAnswerValues(item, answer),
      expected = matchAnswerValues(item, expectedAnswer(item));
    if (!values || !expected) return undefined;
    return {
      key: 'diagnosis.match',
      values: {
        correct: values.filter((value, index) => value === expected[index]).length,
        total: values.length,
      },
    };
  }
  if (item.type === 'ORDER') {
    const values = orderAnswerValues(item, answer),
      expected = orderAnswerValues(item, expectedAnswer(item));
    return values && [...values].reverse().join() === expected?.join()
      ? { key: 'diagnosis.orderReversed' }
      : undefined;
  }
  return undefined;
}

export function diagnoseAnswer(
  item: ExerciseItem,
  result: Evaluation,
  locale: TextLocale,
): AnswerDiagnosis | undefined {
  if (result.correct || !result.validAnswer) return undefined;
  if (item.type === 'INTERVAL_IDENTIFY_AURAL' || item.type === 'INTERVAL_IDENTIFY_VISUAL')
    return intervalDiagnosis(item, result.answer, locale);
  if (isScaleItem(item)) return scaleDiagnosis(item, result.answer, locale);
  const found = finding(item, result.answer, locale);
  if (!found) return undefined;
  const comparison =
    isChordItem(item) && item.type === 'CHORD_IDENTIFY'
      ? chordComparison(item, result.answer, locale)
      : undefined;
  return {
    message: text(locale, found.key, found.values),
    ...(comparison ? { comparison } : {}),
  };
}
