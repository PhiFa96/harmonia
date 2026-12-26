import { sourcePitch } from './staff-keyboard.ts';
import { assessChoir, type ChoirItem } from './choir.ts';
import { checkSatb, satbAnswer } from './voice-leading.ts';
import type { ContextItem } from './context.ts';
import {
  contextPrompt,
  contextChoiceLabel,
  contextExplanation,
  contextHint,
} from './context-text.ts';
import type { TextLocale, Messages } from '@harmonia/i18n';
import {
  capitalizeFirst,
  createI18n,
  engineLanguage,
  textLocale,
  notationSystem,
} from '@harmonia/i18n';
import type { Duration, NoteName, Pitch } from '@harmonia/theory';
import { octaveName, octaveNamePitch } from './octave-names.ts';
import { grandStaffTarget } from '@harmonia/notation';
import { answerPitch, inputTarget, isPitchInput } from './pitch-input.ts';
import { listeningAnswer } from './listening.ts';
import {
  isVoiceItem,
  voiceDeviations,
  voiceIntervalName,
  intervalPhrase,
  voiceOctaveShifted,
  voiceAnswerId,
  voiceAnswerValues,
  voiceTargets,
} from './voice.ts';
import { isHistoryTopic } from './knowledge.ts';
import { cadenceAnswer, functionAnswer, functionChoiceLabel } from './harmony-exercises.ts';
import { dictationDurationId, dictationInputValues, isDictationItem } from './dictation.ts';
import {
  diatonicIndex,
  equals,
  intervalBetween,
  intervalName,
  parseInterval,
  parsePitch,
  pitchName,
  semitones,
  keyName,
  keyFromFifths,
  keySignature,
  midi,
  fromMidi,
  scaleTypeName,
  SHARP_ORDER,
  FLAT_ORDER,
  chordName,
  chordIntervals,
  chordPitches,
  inversionName,
  durationName,
  formatTimeSignature,
  durationValue,
  fraction,
  duration,
  fractionEquals,
  beats,
  parseTimeSignature,
  scaleIntervals,
} from '@harmonia/theory';
import {
  isKnowledgeItem,
  measureGapFact,
  questionFact,
  knowledgeChoiceFact,
  knowledgeFactId,
  orderedValues,
  orderValueId,
  matchAnswerValues,
  orderAnswerValues,
} from './knowledge.ts';
import type {
  KnowledgeFact,
  KnowledgeExerciseItem,
  ListeningItem,
  OrderValue,
  RhythmValue,
} from './types.ts';
import { expectedAnswer } from './evaluate.ts';
import type { Evaluation, ExerciseFeedback, ExerciseHint, ExerciseItem } from './types.ts';
import {
  isKeySignatureItem,
  isScaleItem,
  scalePitches,
  signatureKey,
  tonalityFromId,
  MVP_SCALE_TYPES,
  scaleChoiceId,
  scaleAnswerPitches,
  signatureAnswerNotes,
} from './tonality.ts';
import type { ChordItem, KeySignatureItem, ScaleItem, RhythmItem } from './types.ts';
import {
  chordAnswerPitches,
  chordFromId,
  chordTargets,
  isChordItem,
  resolvedChord,
} from './chords.ts';
import {
  assessRhythm,
  isRhythmItem,
  meterFromId,
  SUBDIVISION_BEAT_DISTRACTORS,
  rhythmAnswerTaps,
  rhythmBeat,
  rhythmBeatCount,
  rhythmMeter,
  rhythmOnsets,
  rhythmTolerance,
  pickupAnswer,
  pickupFirstDuration,
} from './rhythm.ts';
import {
  isIntervalReadingItem,
  intervalReadingAnswer,
  intervalReadingNumber,
  intervalReadingPitches,
  intervalReadingPath,
  intervalReadingSemitones,
} from './interval-reading.ts';

const translations = new Map<string, ReturnType<typeof createI18n>>();
type TextKey =
  | `exercise.${keyof Messages['exercise']}`
  | `freePlay.${keyof Messages['freePlay']}`
  | 'exercise.staffOffset'
  | 'exercise.noteSteps'
  | 'exercise.halfSteps'
  | 'exercise.diatonicCount'
  | 'exercise.rhythmOnsetCount'
  | 'exercise.rhythmSteadyBeatCount'
  | 'exercise.knowledgePositions'
  | 'practice.correctTitle'
  | 'practice.wrongTitle'
  | 'glossary:semitone_one'
  | 'glossary:wholeTone_one'
  | 'glossary:trebleClef_one'
  | 'glossary:bassClef_one'
  | 'glossary:major'
  | 'glossary:minor'
  | 'glossary:sharp_one'
  | 'glossary:sharp_other'
  | 'glossary:flat_one'
  | 'glossary:flat_other';
type AccidentalKey =
  | 'glossary:doubleFlat_one'
  | 'glossary:flat_one'
  | 'glossary:natural_one'
  | 'glossary:sharp_one'
  | 'glossary:doubleSharp_one';
function translate(
  locale: TextLocale,
  key: TextKey | AccidentalKey,
  values: Readonly<Record<string, string | number>> = {},
): string {
  let instance = translations.get(textLocale(locale));
  if (!instance) {
    instance = createI18n(textLocale(locale));
    translations.set(textLocale(locale), instance);
  }
  return instance.t(key, values);
}
function noteName(pitch: Pitch, locale: TextLocale, octave = true): string {
  return pitchName(pitch, {
    system: notationSystem(locale),
    octave: octave ? (notationSystem(locale) === 'de' ? 'helmholtz' : 'scientific') : 'none',
  });
}
export function signatureNoteLabel(note: NoteName, locale: TextLocale): string {
  return noteName({ ...note, octave: 4 }, locale, false);
}
export function pitchInputLabel(pitch: Pitch, locale: TextLocale): string {
  return noteName(pitch, locale);
}
/** Name einer Taste; `prefer` wählt für schwarze Tasten zwischen Kreuz (cis) und Be (des). */
export function pitchInputMidiLabel(
  value: number,
  locale: TextLocale,
  prefer: 'sharp' | 'flat' = 'sharp',
): string {
  return pitchInputLabel(fromMidi(value, prefer), locale);
}
/** Weg von einem Ton zum nächsten beim freien Spielen, z. B. „Große Terz nach oben“ */
export function noteMoveText(from: Pitch, to: Pitch, locale: TextLocale): string {
  const distance = midi(to) - midi(from);
  if (distance === 0)
    return translate(locale, equals(from, to) ? 'freePlay.repeated' : 'freePlay.renamed');
  // Halb- und Ganzton zählt man an den Tasten ab, unabhängig von der Schreibweise.
  if (Math.abs(distance) <= 2)
    return translate(locale, distance > 0 ? 'freePlay.stepUp' : 'freePlay.stepDown', {
      step: translate(
        locale,
        Math.abs(distance) === 1 ? 'glossary:semitone_one' : 'glossary:wholeTone_one',
      ),
    });
  let name: string;
  try {
    name = intervalPhrase(intervalBetween(from, to), engineLanguage(locale));
  } catch {
    // Für mehr als doppelt übermäßige oder verminderte Intervalle gibt es keinen gebräuchlichen Namen.
    return '';
  }
  return capitalizeFirst(
    translate(locale, distance > 0 ? 'freePlay.up' : 'freePlay.down', { interval: name }),
  );
}
export function choiceLabel(item: ExerciseItem, answer: string, locale: TextLocale): string {
  if (item.type === 'CHOIR_PART') return translate(locale, 'exercise.choirAnswer');
  if (item.type === 'VOICE_LEADING')
    return satbAnswer(item, answer)
      ? translate(locale, 'exercise.satbAnswer')
      : translate(locale, 'exercise.unknownAnswer');
  if (item.type === 'CADENCE_IDENTIFY') {
    const kind = answer.slice(8);
    const keys: Readonly<Record<string, TextKey>> = {
      authentic: 'exercise.cadence_authentic',
      plagal: 'exercise.cadence_plagal',
      half: 'exercise.cadence_half',
      deceptive: 'exercise.cadence_deceptive',
    };
    const key = keys[kind];
    return item.choices.includes(answer) && key
      ? translate(locale, key)
      : translate(locale, 'exercise.unknownAnswer');
  }
  if (item.type === 'FUNCTION_ANALYSIS')
    return item.choices.includes(answer)
      ? functionChoiceLabel(item, answer)
      : translate(locale, 'exercise.unknownAnswer');
  if (item.type === 'CONTEXT_CHOICE') return contextChoiceLabel(item, answer, locale);
  if (item.type === 'LISTENING_CHOICE') {
    if (!item.choices.includes(answer)) return translate(locale, 'exercise.unknownAnswer');
    if (answer.startsWith('listening:option:'))
      return translate(
        locale,
        item.question === 'rhythm-completion'
          ? 'exercise.listeningCell'
          : 'exercise.listeningOption',
        { count: Number(answer.split(':')[2]) },
      );
    if (answer.startsWith('listening:subdivision:'))
      return translate(locale, 'exercise.listeningSubdivision', {
        count: Number(answer.split(':')[2]),
      });
    if (answer.startsWith('listening:position:'))
      return translate(locale, 'exercise.listeningPosition', {
        count: Number(answer.split(':')[2]),
      });
    if (answer.startsWith('listening:scale:'))
      return translate(
        locale,
        answer.endsWith('naturalMinor')
          ? 'exercise.listeningMinorScale'
          : 'exercise.listeningMajorScale',
      );
    if (answer.startsWith('listening:pulse:'))
      return translate(locale, 'exercise.listeningPulseCount', {
        count: Number(answer.split(':')[2]),
      });
    const keys: Readonly<Record<string, TextKey>> = {
      'listening:same': 'exercise.listeningSame',
      'listening:different': 'exercise.listeningDifferent',
      'listening:up': 'exercise.listeningUp',
      'listening:down': 'exercise.listeningDown',
      'listening:repeat': 'exercise.listeningRepeat',
      'listening:one-at-a-time': 'exercise.listeningSingle',
      'listening:together': 'exercise.listeningTogether',
      'listening:date': 'exercise.listeningDate',
      'listening:place': 'exercise.listeningPlace',
    };
    return translate(locale, keys[answer] ?? 'exercise.unknownAnswer');
  }
  if (!item.choices.includes(answer)) return translate(locale, 'exercise.unknownAnswer');
  if (isIntervalReadingItem(item)) {
    if (item.question === 'semitones')
      return translate(locale, 'exercise.halfSteps', {
        count: Number(answer.slice('interval-semitones:'.length)),
      });
    if (item.question === 'quality')
      return intervalName(parseInterval(answer), {
        ...engineLanguage(locale),
        showDirection: false,
      });
    const numberKeys = [
      'intervalNumber1',
      'intervalNumber2',
      'intervalNumber3',
      'intervalNumber4',
      'intervalNumber5',
      'intervalNumber6',
      'intervalNumber7',
      'intervalNumber8',
    ] as const;
    if (item.question === 'number') {
      const number = Number(answer.slice('interval-number:'.length));
      const key = numberKeys[number - 1];
      return key
        ? translate(locale, 'exercise.intervalNumberOption', {
            number,
            name: translate(locale, `exercise.${key}`),
          })
        : translate(locale, 'exercise.unknownAnswer');
    }
    const keys: Readonly<Record<string, TextKey>> = {
      'interval-direction:up': 'exercise.intervalDirectionUp',
      'interval-direction:down': 'exercise.intervalDirectionDown',
      'interval-direction:same': 'exercise.intervalDirectionSame',
      'interval-motion:repeat': 'exercise.intervalMotionRepeat',
      'interval-motion:step': 'exercise.intervalMotionStep',
      'interval-motion:leap': 'exercise.intervalMotionLeap',
      'interval-perfect:yes': 'exercise.intervalPerfectYes',
      'interval-perfect:no': 'exercise.intervalPerfectNo',
    };
    const key = keys[answer];
    return key ? translate(locale, key) : translate(locale, 'exercise.unknownAnswer');
  }
  if (isKnowledgeItem(item)) {
    if (item.type === 'ORDER') {
      const value = item.values.find((value) => orderValueId(value) === answer);
      return value ? orderValueLabel(value, locale) : translate(locale, 'exercise.unknownAnswer');
    }
    const fact = knowledgeChoiceFact(item, answer);
    return fact
      ? item.type === 'MATCH'
        ? knowledgeDefinition(fact, locale)
        : knowledgeFactLabel(fact, locale)
      : translate(locale, 'exercise.unknownAnswer');
  }
  if (isRhythmItem(item)) {
    if (item.type === 'METER_IDENTIFY' && item.presentation === 'pickup')
      return translate(
        locale,
        answer === 'pickup:yes' ? 'exercise.pickupYes' : 'exercise.pickupNo',
      );
    if (answer === 'beat:6:eighth' || answer === 'beat:3:eighth')
      return translate(locale, 'exercise.meterOption', {
        count: SUBDIVISION_BEAT_DISTRACTORS[answer],
        beatOf: durationPhrase(duration('eighth'), locale),
      });
    const meter = meterFromId(answer),
      value = {
        ...item,
        score: {
          ...item.score,
          staves: item.score.staves.map((staff) => ({ ...staff, timeSignature: meter })),
        },
      };
    return translate(locale, 'exercise.meterOption', rhythmValues(value, locale));
  }
  if (isChordItem(item)) {
    const name = chordName(chordFromId(answer), engineLanguage(locale));
    // Auch ein Sextakkord ist ein Dreiklang: Bei gemischten Umkehrungen die Grundstellung nennen.
    return answer.endsWith(':0') && item.choices.some((choice) => !choice.endsWith(':0'))
      ? translate(locale, 'exercise.chordRootPositionOption', { name })
      : name;
  }
  if (isScaleItem(item)) {
    const type = MVP_SCALE_TYPES.find((type) => scaleChoiceId(type) === answer);
    return type
      ? scaleTypeName(type, engineLanguage(locale).language)
      : translate(locale, 'exercise.unknownAnswer');
  }
  if (isKeySignatureItem(item)) return keyName(tonalityFromId(answer), engineLanguage(locale));
  if (item.type !== 'NOTE_NAME')
    return intervalName(parseInterval(answer), { ...engineLanguage(locale), showDirection: false });
  if (item.question === 'staff-position') {
    const [kind, n] = answer.split(':');
    const index = Number(n);
    const ordinal =
      textLocale(locale) === 'de'
        ? `${String(index)}.`
        : `${String(index)}${['th', 'st', 'nd', 'rd'][index] ?? 'th'}`;
    return translate(locale, kind === 'line' ? 'exercise.staffLine' : 'exercise.staffSpace', {
      ordinal,
    });
  }
  if (item.presentation === 'octave-name')
    return octaveName(item, locale, false, parsePitch(answer));
  if (item.includeOctave) return noteName(parsePitch(answer), locale);
  const [letter, alter] = answer.split(':');
  const pitch = { ...item.pitch, letter: letter as Pitch['letter'], alter: Number(alter) };
  return noteName(pitch, locale, false);
}
/**
 * Lesbare Fassung jeder Antwort-ID, auch für freie Eingaben ohne Auswahlmöglichkeiten
 * (Notenschreiben, Klaviatur, Zuordnen, Ordnen, Diktat, Mittippen, Singen/Nachspielen).
 * Auswahlantworten verwenden unverändert `choiceLabel`. Ungültige IDs bleiben „unbekannt“.
 */
export function answerLabel(item: ExerciseItem, answer: string, locale: TextLocale): string {
  const unknown = () => translate(locale, 'exercise.unknownAnswer');
  const names = (pitches: readonly Pitch[], separator: string) =>
    pitches.map((pitch) => pitchInputLabel(pitch, locale)).join(separator);
  if (isPitchInput(item)) {
    const pitch = answerPitch(item, answer);
    if (!pitch) return unknown();
    // Eine Taste hat keine Schreibweise; trifft sie das Ziel, gilt dessen Schreibweise.
    const target = inputTarget(item);
    return pitchInputLabel(
      item.type === 'KEY_FIND' && midi(target) === midi(pitch) ? target : pitch,
      locale,
    );
  }
  if (item.type === 'CHORD_BUILD') {
    const pitches = chordAnswerPitches(item, answer);
    return pitches?.every((pitch): pitch is Pitch => pitch !== null)
      ? names(pitches, ', ')
      : unknown();
  }
  if (item.type === 'SCALE_BUILD') {
    const pitches = scaleAnswerPitches(item, answer);
    return pitches?.every((pitch): pitch is Pitch => pitch !== null)
      ? names(pitches, ' → ')
      : unknown();
  }
  if (item.type === 'KEYSIG_BUILD') {
    const notes = signatureAnswerNotes(answer);
    if (!notes) return unknown();
    return (
      notes.map((note) => signatureNoteLabel(note, locale)).join(' → ') ||
      translate(locale, 'exercise.signatureEmpty')
    );
  }
  if (isDictationItem(item)) {
    const values = dictationInputValues(item, answer);
    if (!values?.length) return unknown();
    if (item.type === 'MELODY_DICTATION') return names(values.map(parsePitch), ' → ');
    const durations = values.map((value) =>
      item.inputDurations.find((entry) => dictationDurationId(entry) === value),
    );
    return durations.every((entry) => entry !== undefined)
      ? durations.map((entry) => durationName(entry, engineLanguage(locale))).join(' → ')
      : unknown();
  }
  if (item.type === 'RHYTHM_TAP') {
    const taps = rhythmAnswerTaps(item, answer);
    if (!taps) return unknown();
    // Pulsaufgaben zeigen keine Notenwerte, sondern gleichmäßige Schläge (mindestens zwei).
    const count = translate(
      locale,
      item.presentation === 'pulse' && taps.length > 1
        ? 'exercise.rhythmSteadyBeatCount'
        : 'exercise.rhythmOnsetCount',
      { count: taps.length },
    );
    return taps.length ? `${count}: ${taps.join(', ')} ms` : count;
  }
  if (isVoiceItem(item)) {
    const targets = voiceTargets(item);
    if (answer === voiceAnswerId(targets)) return names(targets, ' → ');
    const values = voiceAnswerValues(answer, targets.length);
    return values
      ? values.map((value) => pitchInputMidiLabel(Math.round(value / 100), locale)).join(' → ')
      : unknown();
  }
  if (item.type === 'MATCH') {
    const values = matchAnswerValues(item, answer);
    if (!values) return unknown();
    return item.facts
      .map((fact, index) => {
        const id = values[index],
          chosen = id ? knowledgeChoiceFact(item, id) : undefined;
        return `${knowledgeFactLabel(fact, locale)} – ${chosen ? knowledgeDefinition(chosen, locale) : '—'}`;
      })
      .join(' · ');
  }
  if (item.type === 'ORDER') {
    const values = orderAnswerValues(item, answer);
    if (!values) return unknown();
    return values
      .map((id) => item.values.find((value) => orderValueId(value) === id))
      .map((value) => (value ? orderValueLabel(value, locale) : unknown()))
      .join(' → ');
  }
  return choiceLabel(item, answer, locale);
}
export function choirKeyName(item: ChoirItem, locale: TextLocale): string {
  return keyName(keyFromFifths(item.params.fifths ?? 0), engineLanguage(locale));
}
export function exercisePrompt(item: ExerciseItem, locale: TextLocale): string {
  if (item.type === 'CHOIR_PART')
    return translate(locale, 'exercise.choirPrompt', {
      voice: translate(locale, `exercise.choirPart_${item.params.voice}`),
      key: choirKeyName(item, locale),
    });
  if (item.type === 'VOICE_LEADING')
    return translate(locale, 'exercise.question_VOICE_LEADING', {
      mode: translate(locale, `exercise.satbMode_${item.params.mode}`),
      key: keyName(keyFromFifths(item.fifths), engineLanguage(locale)),
    });
  if (item.type === 'CADENCE_IDENTIFY' || item.type === 'FUNCTION_ANALYSIS')
    return translate(
      locale,
      item.type === 'FUNCTION_ANALYSIS' && item.notation === 'function'
        ? 'exercise.question_FUNCTION_ANALYSIS_function'
        : `exercise.question_${item.type}`,
      { key: keyName(item.key, engineLanguage(locale)) },
    );
  if (isDictationItem(item))
    return translate(locale, `exercise.question_${item.type}`, { count: item.pitches.length });
  if (isVoiceItem(item))
    return translate(locale, `exercise.question_${item.type}`, {
      interval: voiceIntervalName(item, engineLanguage(locale), true),
    });
  if (item.type === 'NOTE_NAME' && item.question === 'staff-position')
    return translate(locale, 'exercise.question_staffPosition');
  if (item.type === 'NOTE_NAME' && item.presentation === 'natural')
    return translate(locale, 'exercise.question_natural');
  if (item.type === 'KEY_FIND' && item.presentation === 'step') {
    const delta = midi(inputTarget(item)) - midi(sourcePitch(item.score));
    return translate(locale, delta > 0 ? 'exercise.keyStepUp' : 'exercise.keyStepDown', {
      distance: translate(
        locale,
        Math.abs(delta) === 1
          ? 'exercise.knowledgeKeyboard_semitone'
          : 'exercise.knowledgeKeyboard_wholeTone',
      ),
    });
  }
  if (item.type === 'CONTEXT_CHOICE') return contextPrompt(item, locale);
  if (item.type === 'NOTE_NAME' && item.presentation === 'octave-name')
    return translate(locale, 'exercise.question_octaveName', {
      name: octaveName(item, locale),
      system: translate(
        locale,
        item.sourceSystem === 'helmholtz'
          ? 'exercise.scientificSystem'
          : 'exercise.helmholtzSystem',
      ),
    });
  if (item.type === 'KEY_FIND' && item.presentation === 'grand-staff')
    return translate(locale, 'exercise.question_grandStaff');
  if (item.type === 'LISTENING_CHOICE')
    return translate(locale, `exercise.question_listening_${item.question}`);
  if (isIntervalReadingItem(item))
    return translate(locale, `exercise.question_interval_${item.question}`);
  if (item.type === 'KNOWLEDGE_MC' && item.barlineGlyph)
    return translate(locale, 'exercise.question_barlineSymbol');
  if (item.type === 'KNOWLEDGE_MC' && item.presentation)
    return translate(
      locale,
      item.presentation === 'symbol'
        ? 'exercise.question_durationSymbol'
        : 'exercise.question_measureGap',
      knowledgeValues(item, locale),
    );
  if (isKnowledgeItem(item))
    return translate(locale, `exercise.question_${item.type}`, knowledgeValues(item, locale));
  if (isRhythmItem(item))
    return translate(
      locale,
      item.presentation === 'pulse'
        ? 'exercise.question_PULSE_TAP'
        : item.presentation === 'pickup'
          ? 'exercise.question_PICKUP_IDENTIFY'
          : `exercise.question_${item.type}`,
      rhythmValues(item, locale),
    );
  if (isChordItem(item) && item.diatonic)
    return translate(
      locale,
      item.diatonic.key.mode === 'minor'
        ? 'exercise.question_CHORD_DIATONIC_minor'
        : 'exercise.question_CHORD_DIATONIC',
      {
        key: keyName(item.diatonic.key, engineLanguage(locale)),
        degree: item.diatonic.degree,
        bass: noteName(item.bass, locale),
      },
    );
  if (isChordItem(item))
    return translate(
      locale,
      item.type === 'CHORD_BUILD'
        ? isSeventhChord(item)
          ? 'exercise.question_CHORD_BUILD_SEVENTH'
          : 'exercise.question_CHORD_BUILD'
        : item.presentation === 'aural'
          ? isSeventhChord(item)
            ? 'exercise.question_CHORD_AURAL_SEVENTH'
            : item.choices.every((choice) => choice.endsWith(':0'))
              ? 'exercise.question_CHORD_AURAL_ROOT'
              : 'exercise.question_CHORD_AURAL'
          : 'exercise.question_CHORD_IDENTIFY',
      {
        name: chordQuestionName(item, locale),
        bass: noteName(item.bass, locale),
        root: noteName({ ...item.chord.root, octave: 4 }, locale, false),
      },
    );
  if (isScaleItem(item))
    return translate(locale, `exercise.question_${item.type}`, {
      tonic: noteName(item.tonic, locale),
      type: scaleTypeName(item.scaleType, engineLanguage(locale).language),
      scale: translate(locale, `exercise.scaleNoun_${item.scaleType}`),
      direction: translate(
        locale,
        item.direction === 'ascending' ? 'exercise.scaleAscending' : 'exercise.scaleDescending',
      ),
    });
  if (isKeySignatureItem(item))
    return translate(locale, `exercise.question_${item.type}`, {
      key: keyName(item.key, engineLanguage(locale)),
      mode: translate(locale, item.key.mode === 'major' ? 'glossary:major' : 'glossary:minor'),
    });
  return translate(
    locale,
    item.type === 'NOTE_NAME' && item.includeOctave
      ? 'exercise.question_NOTE_NAME_octave'
      : item.type === 'KEY_FIND' && item.presentation === 'score'
        ? 'exercise.question_KEY_FIND_score'
        : item.type === 'KEY_FIND' && item.presentation === 'name'
          ? 'exercise.question_KEY_FIND_name'
          : `exercise.question_${item.type}`,
    'pitch' in item
      ? {
          note: noteName(
            item.pitch,
            locale,
            !(item.type === 'KEY_FIND' && item.presentation === 'name'),
          ),
        }
      : item.type === 'INTERVAL_BUILD'
        ? {
            interval: directedIntervalName(item.from, item.to, locale),
            from: noteName(item.from, locale),
          }
        : {},
  );
}
/** Nennt auch die Richtung aufwärts; ohne sie wäre „reine Quinte von c¹“ zweideutig. */
function directedIntervalName(from: Pitch, to: Pitch, locale: TextLocale): string {
  const interval = intervalName(intervalBetween(from, to), engineLanguage(locale));
  return midi(to) > midi(from)
    ? translate(locale, 'exercise.intervalAscending', { interval })
    : interval;
}
function reference(
  item: Exclude<ExerciseItem, KnowledgeExerciseItem | ListeningItem | ContextItem>,
) {
  return item.clef === 'treble'
    ? { pitch: { letter: 'G', alter: 0, octave: 4 } as const, line: 2 }
    : { pitch: { letter: 'F', alter: 0, octave: 3 } as const, line: 4 };
}
function noteExplanation(
  item: Extract<ExerciseItem, { readonly pitch: Pitch }>,
  locale: TextLocale,
): string {
  const anchor = reference(item);
  const distance = diatonicIndex(item.pitch) - diatonicIndex(anchor.pitch);
  const steps =
    distance === 0
      ? translate(locale, 'exercise.atReference')
      : translate(locale, 'exercise.noteSteps', {
          count: Math.abs(distance),
          direction: translate(locale, distance > 0 ? 'exercise.up' : 'exercise.down'),
        });
  return translate(locale, 'exercise.noteExplanation', {
    clef: translate(locale, `glossary:${item.clef === 'treble' ? 'trebleClef' : 'bassClef'}_one`),
    reference: noteName(anchor.pitch, locale),
    line: anchor.line,
    steps,
    alteration: alterationText(item.pitch, locale),
    answer: noteName(item.pitch, locale, item.type === 'NOTE_NAME' && item.includeOctave === true),
  });
}
export function exerciseFeedback(
  item: ExerciseItem,
  result: Evaluation,
  locale: TextLocale,
): ExerciseFeedback {
  if (item.type === 'CHOIR_PART')
    return {
      title: translate(locale, 'exercise.type_CHOIR_PART'),
      message: translate(locale, 'exercise.choirSummary', {
        count: assessChoir(item, result.answer).notes.filter((n) => n.passed).length,
        total: 8,
      }),
    };
  if (item.type === 'VOICE_LEADING') {
    const report = checkSatb(item, result.answer);
    return {
      title: translate(locale, 'exercise.type_VOICE_LEADING'),
      message: translate(
        locale,
        report.passed
          ? 'exercise.satbPass'
          : report.complete
            ? 'exercise.satbFail'
            : 'exercise.satbInvalid',
        { count: report.issues.length },
      ),
    };
  }
  let message: string;
  if (isVoiceItem(item)) {
    message = translate(
      locale,
      result.correct && voiceOctaveShifted(item, result.answer)
        ? 'exercise.voiceOctaveShift'
        : 'exercise.voiceExplanation',
      {
        notes: voiceTargets(item)
          .map((pitch) => noteName(pitch, locale))
          .join(' → '),
        tolerance: item.toleranceCents,
      },
    );
    const deviations = voiceDeviations(item, result.answer);
    if (deviations)
      message = `${message} ${translate(locale, 'exercise.voiceDeviation', {
        deviations: deviations
          .map(
            (cents) =>
              `${cents > 0 ? '+' : cents < 0 ? '\u2212' : '\u00b1'}${String(Math.abs(cents))}`,
          )
          .join(', '),
      })}`;
  } else if (item.type === 'CADENCE_IDENTIFY')
    message = translate(locale, 'exercise.cadenceExplanation', {
      answer: choiceLabel(item, cadenceAnswer(item), locale),
      key: keyName(item.key, engineLanguage(locale)),
    });
  else if (item.type === 'FUNCTION_ANALYSIS')
    message = translate(locale, 'exercise.functionExplanation', {
      answer: choiceLabel(item, functionAnswer(item), locale),
      key: keyName(item.key, engineLanguage(locale)),
    });
  else if (isDictationItem(item))
    message = translate(locale, 'exercise.dictationExplanation', {
      answer:
        item.type === 'MELODY_DICTATION'
          ? item.pitches.map((pitch) => noteName(pitch, locale)).join(' → ')
          : item.durations.map((value) => durationName(value, engineLanguage(locale))).join(' · '),
    });
  else if (item.type === 'CONTEXT_CHOICE') message = contextExplanation(item, locale);
  else if (
    item.type === 'NOTE_NAME' &&
    (item.question === 'staff-position' || item.presentation === 'natural')
  ) {
    message = translate(
      locale,
      item.question ? 'exercise.staffPositionExplanation' : 'exercise.naturalExplanation',
      { answer: choiceLabel(item, expectedAnswer(item), locale) },
    );
  } else if (item.type === 'KEY_FIND' && item.presentation === 'step') {
    message = translate(locale, 'exercise.keyStepExplanation', {
      start: noteName(sourcePitch(item.score), locale),
      answer: noteName(inputTarget(item), locale),
    });
  } else if (item.type === 'NOTE_NAME' && item.presentation === 'octave-name') {
    const pitch = octaveNamePitch(item);
    message = translate(locale, 'exercise.octaveNameExplanation', {
      source: octaveName(item, locale),
      answer: octaveName(item, locale, false),
      octave: pitch.octave,
    });
  } else if (item.type === 'LISTENING_CHOICE') {
    message = translate(locale, `exercise.listeningExplanation_${item.question}`, {
      answer: choiceLabel(item, listeningAnswer(item), locale),
    });
  } else if (isIntervalReadingItem(item)) {
    const [from, to] = intervalReadingPitches(item);
    const key =
      item.question === 'number' && intervalReadingNumber(item) === 1
        ? 'exercise.intervalReadingExplanation_number_unison'
        : (`exercise.intervalReadingExplanation_${item.question}` as const);
    message = translate(locale, key, {
      from: noteName(from, locale),
      to: noteName(to, locale),
      count: intervalReadingNumber(item),
      path: intervalReadingPath(item)
        .map((pitch) => noteName(pitch, locale))
        .join(' → '),
      answer:
        item.question === 'quality'
          ? intervalPhrase(parseInterval(intervalReadingAnswer(item)), engineLanguage(locale), true)
          : choiceLabel(item, intervalReadingAnswer(item), locale),
      distance: translate(locale, 'exercise.halfSteps', { count: intervalReadingSemitones(item) }),
    });
  } else if (isKnowledgeItem(item)) {
    message =
      item.type === 'KNOWLEDGE_MC' && item.gap
        ? translate(locale, 'exercise.measureGapExplanation', knowledgeValues(item, locale))
        : item.type === 'ORDER'
          ? translate(locale, 'exercise.orderExplanation', knowledgeValues(item, locale))
          : (item.type === 'MATCH' ? item.facts : [questionFact(item)])
              .map((fact) =>
                translate(locale, 'exercise.knowledgeExplanation', {
                  term: knowledgeFactLabel(fact, locale),
                  definition: knowledgeDefinition(fact, locale),
                }),
              )
              .join('\n');
  } else if (isRhythmItem(item)) {
    if (item.type === 'METER_IDENTIFY')
      message =
        item.presentation === 'pickup'
          ? translate(locale, 'exercise.pickupExplanation', {
              meter: formatTimeSignature(rhythmMeter(item)),
              first: new Intl.NumberFormat(textLocale(locale)).format(
                (pickupFirstDuration(item).num * 4) / pickupFirstDuration(item).den,
              ),
              capacity: rhythmBeatCount(item),
              answer: choiceLabel(item, pickupAnswer(item), locale),
            })
          : translate(locale, 'exercise.meterExplanation', rhythmValues(item, locale));
    else {
      const assessment = assessRhythm(item, rhythmAnswerTaps(item, result.answer) ?? []);
      message = translate(
        locale,
        item.presentation === 'pulse' ? 'exercise.pulseExplanation' : 'exercise.rhythmExplanation',
        {
          matched: assessment.matched,
          total: assessment.targets.length,
          missing: assessment.missing,
          extra: assessment.extras.length,
          tolerance: assessment.toleranceMs,
          pattern: tapPattern(item, locale),
        },
      );
    }
  } else if (isChordItem(item))
    message = translate(locale, chordExplanationKey(item), chordExplanationValues(item, locale));
  else if (isScaleItem(item)) {
    message = translate(locale, 'exercise.scaleExplanation', {
      tonic: noteName(item.tonic, locale),
      scale: translate(locale, `exercise.scaleNoun_${item.scaleType}`),
      direction: translate(
        locale,
        item.direction === 'ascending' ? 'exercise.scaleAscending' : 'exercise.scaleDescending',
      ),
      notes: scalePitches(item)
        .map((pitch) => noteName(pitch, locale))
        .join(' → '),
      pattern: scalePattern(item),
    });
    if (item.scaleType === 'melodicMinor' && item.direction === 'descending')
      message += ` ${translate(locale, 'exercise.melodicDescending')}`;
  } else if (isKeySignatureItem(item))
    message = translate(locale, 'exercise.signatureExplanation', {
      key: keyName(signatureKey(item), engineLanguage(locale)),
      signature: signatureText(item, locale),
      notes:
        keySignature(signatureKey(item))
          .map((note) => noteName({ ...note, octave: 4 }, locale, false))
          .join(' → ') || translate(locale, 'exercise.signatureEmpty'),
    });
  else if (item.type === 'KEY_FIND')
    message = translate(
      locale,
      item.presentation === 'name' ? 'exercise.keyNameExplanation' : 'exercise.keyExplanation',
      {
        note: noteName(inputTarget(item), locale, item.presentation !== 'name'),
        natural: noteName({ ...inputTarget(item), alter: 0 }, locale, item.presentation !== 'name'),
        alteration: alterationText(inputTarget(item), locale),
      },
    );
  else if ('pitch' in item) {
    message = noteExplanation(item, locale);
    if (item.type === 'NOTE_PLACE')
      message += ` ${translate(locale, 'exercise.writtenPitch', { note: noteName(item.pitch, locale) })}`;
  } else {
    const interval = intervalBetween(item.from, item.to);
    const language = engineLanguage(locale);
    const answer = intervalPhrase(interval, language);
    message = translate(locale, 'exercise.intervalExplanation', {
      from: noteName(item.from, locale),
      to: noteName(item.to, locale),
      diatonic: translate(locale, 'exercise.diatonicCount', { count: interval.number }),
      distance: translate(locale, 'exercise.halfSteps', { count: Math.abs(semitones(interval)) }),
      answer,
    });
    if (item.type === 'INTERVAL_BUILD')
      message += ` ${translate(locale, 'exercise.writtenPitch', { note: noteName(item.to, locale) })}`;
  }
  return {
    title: translate(locale, result.correct ? 'practice.correctTitle' : 'practice.wrongTitle'),
    message,
  };
}

/** FNV-1a mit Nachmischung; nur für eine feste, positionsunabhängige Auswahl. */
function stableHash(text: string): number {
  let hash = 0x811c9dc5;
  for (let index = 0; index < text.length; index += 1)
    hash = Math.imul(hash ^ text.charCodeAt(index), 0x01000193);
  hash = Math.imul(hash ^ (hash >>> 16), 0x85ebca6b);
  return (hash ^ (hash >>> 13)) >>> 0;
}

/**
 * Lösung und ein Ablenker in Anzeigereihenfolge. Der Ablenker folgt fest aus der Aufgabe, aber
 * nicht aus seiner Position: Mit der ersten falschen Option stünde die Lösung sonst meist hinten.
 */
function narrowChoices(item: { readonly choices: readonly string[] }, answer: string): string[] {
  const { choices } = item;
  const others = choices.filter((choice) => choice !== answer);
  const distractor = others[stableHash(JSON.stringify(item)) % Math.max(1, others.length)];
  return choices.filter((choice) => choice === distractor || choice === answer);
}

function hasRevealingMeterGrouping(item: RhythmItem): boolean {
  const meter = rhythmMeter(item);
  const grouping = meter.grouping.join('+');
  const answer = expectedAnswer(item);
  return item.choices.every(
    (choice) =>
      choice === answer ||
      Object.hasOwn(SUBDIVISION_BEAT_DISTRACTORS, choice) ||
      meterFromId(choice).grouping.join('+') !== grouping,
  );
}

/** Sprachneutraler Hinweis; erst die Oberfläche wählt die Sprache. Level 3 ist die erklärte Lösung. */
export function exerciseHints(item: ExerciseItem, level: 1 | 2 | 3): ExerciseHint {
  if (item.type === 'CHOIR_PART') return { level, key: 'exercise.choirHint', values: {} };
  if (item.type === 'CONTEXT_CHOICE') return { level, key: 'solution', values: {} };
  if (level === 3) return { level, key: 'solution', values: {} };
  if (
    item.type === 'NOTE_NAME' &&
    (item.question === 'staff-position' || item.presentation === 'natural')
  )
    return {
      level,
      key:
        level === 2
          ? 'exercise.choiceHint2'
          : item.question
            ? 'exercise.staffPositionHint'
            : 'exercise.naturalHint',
      values: {},
    };
  if (item.type === 'KEY_FIND' && item.presentation === 'step')
    return {
      level,
      key:
        level === 1
          ? 'exercise.keyStepHint1'
          : Math.abs(midi(inputTarget(item)) - midi(sourcePitch(item.score))) === 1
            ? 'exercise.keyStepHint2_semitone'
            : 'exercise.keyStepHint2',
      values: {},
    };
  if (level === 2 && item.choices.length === 2) {
    if (item.type === 'CHORD_IDENTIFY' && item.presentation === 'aural')
      return { level, key: 'exercise.chordListeningStrategy', values: {} };
    if (item.type === 'INTERVAL_IDENTIFY_VISUAL' && item.question === 'semitones')
      return { level, key: 'exercise.thirdStrategy', values: {} };
    if (item.type === 'INTERVAL_IDENTIFY_VISUAL' && item.question === 'perfect')
      return { level, key: 'exercise.perfectStrategy', values: {} };
    if (item.type === 'INTERVAL_IDENTIFY_AURAL')
      return { level, key: 'exercise.auralStrategy', values: {} };
    if (item.type === 'INTERVAL_IDENTIFY_VISUAL' && item.question === 'quality')
      return { level, key: 'exercise.thirdStrategy', values: {} };
    if (item.type === 'INTERVAL_IDENTIFY_VISUAL' && !item.question)
      return { level, key: 'exercise.visualHint1', values: {} };
    if (
      item.type === 'METER_IDENTIFY' &&
      item.presentation !== 'pickup' &&
      hasRevealingMeterGrouping(item)
    )
      return { level, key: 'exercise.meterHint1', values: {} };
    if (item.type === 'KNOWLEDGE_MC' && item.fact.topic === 'barlines')
      return { level, key: 'exercise.barlineStrategy', values: {} };
  }
  if (item.type === 'VOICE_LEADING')
    return { level, key: level === 1 ? 'exercise.satbHint1' : 'exercise.satbHint2', values: {} };
  if (item.type === 'FUNCTION_ANALYSIS' && item.notation === 'function' && level === 2)
    return { level, key: 'exercise.harmonyHint2_FUNCTION_ANALYSIS_function', values: {} };
  if (
    item.type === 'CADENCE_IDENTIFY' ||
    item.type === 'FUNCTION_ANALYSIS' ||
    isDictationItem(item)
  )
    return {
      level,
      key:
        level === 1 ? `exercise.harmonyHint1_${item.type}` : `exercise.harmonyHint2_${item.type}`,
      values: {},
    };
  if (isVoiceItem(item))
    return {
      level,
      key: level === 1 ? `exercise.voiceHint1_${item.type}` : `exercise.voiceHint2_${item.type}`,
      values: {},
    };
  if (item.type === 'LISTENING_CHOICE')
    return {
      level,
      key: level === 1 ? 'exercise.listeningHint1' : `exercise.listeningHint2_${item.question}`,
      values: {},
    };
  if (isIntervalReadingItem(item)) {
    if (item.question === 'quality')
      return {
        level,
        key: level === 1 ? 'exercise.intervalReadingHint_quality_1' : 'exercise.choiceHint2',
        values: {},
      };
    return {
      level,
      key: `exercise.intervalReadingHint_${item.question}_${level === 1 ? '1' : '2'}`,
      values: {},
    };
  }
  if (item.type === 'KNOWLEDGE_MC' && item.barlineGlyph)
    return {
      level,
      key: level === 1 ? 'exercise.barlineStrategy' : 'exercise.choiceHint2',
      values: {},
    };
  if (item.type === 'KNOWLEDGE_MC' && item.presentation)
    return {
      level,
      key:
        item.presentation === 'symbol'
          ? level === 1
            ? item.fact.topic === 'rests'
              ? 'exercise.durationSymbolHint1_rest'
              : 'exercise.durationSymbolHint1'
            : 'exercise.durationSymbolHint2'
          : level === 1
            ? 'exercise.measureGapHint1'
            : 'exercise.measureGapHint2',
      values: {},
    };
  if (isKnowledgeItem(item))
    return {
      level,
      key:
        level === 2
          ? `exercise.knowledgeHint2_${item.type}`
          : item.type === 'ORDER'
            ? item.topic === 'periods'
              ? 'exercise.knowledgeHint_ORDER_periods'
              : `exercise.knowledgeHint_${item.topic}`
            : `exercise.knowledgeHint_${item.type === 'MATCH' ? (item.facts[0]?.topic ?? 'accidentals') : item.fact.topic}`,
      values: {},
    };
  if (isRhythmItem(item)) {
    if (
      level === 2 &&
      item.type === 'METER_IDENTIFY' &&
      item.presentation !== 'pickup' &&
      hasRevealingMeterGrouping(item)
    )
      return { level, key: 'exercise.choiceHint2', values: {} };
    return {
      level,
      key:
        item.type === 'RHYTHM_TAP'
          ? item.presentation === 'pulse'
            ? level === 1
              ? 'exercise.pulseHint1'
              : 'exercise.pulseHint2'
            : level === 1
              ? 'exercise.rhythmHint1'
              : 'exercise.rhythmHint2'
          : item.presentation === 'pickup'
            ? level === 1
              ? 'exercise.pickupHint1'
              : 'exercise.pickupHint2'
            : level === 1
              ? 'exercise.meterHint1'
              : 'exercise.meterHint2',
      values: {},
    };
  }
  // Bei mehr als zwei Optionen würden Terz und Quinte die Lösung verraten (M5-K5 E-3/H-14).
  if (isChordItem(item) && level === 2 && item.type === 'CHORD_IDENTIFY' && item.choices.length > 2)
    return { level, key: 'exercise.choiceHint2', values: {} };
  if (isChordItem(item))
    return {
      level,
      key:
        level === 2
          ? isSeventhChord(item)
            ? 'exercise.chordSeventhHint2'
            : 'exercise.chordHint2'
          : item.type === 'CHORD_IDENTIFY' && item.presentation === 'aural'
            ? isSeventhChord(item)
              ? 'exercise.chordSeventhAuralHint1'
              : 'exercise.chordAuralHint1'
            : isSeventhChord(item)
              ? 'exercise.chordSeventhHint1'
              : 'exercise.chordHint1',
      values: {},
    };
  if (isScaleItem(item))
    return {
      level,
      key: level === 1 ? 'exercise.scaleHint1' : 'exercise.scaleHint2',
      values: { pattern: scalePattern(item) },
    };
  if (isKeySignatureItem(item))
    return {
      level,
      key: level === 1 ? 'exercise.signatureHint1' : 'exercise.signatureHint2',
      values: {},
    };
  if (item.type === 'NOTE_NAME' && item.presentation === 'octave-name')
    return {
      level,
      key: level === 1 ? 'exercise.octaveNameHint1' : 'exercise.octaveNameHint2',
      values: {},
    };
  if (item.type === 'KEY_FIND' && item.presentation === 'grand-staff')
    return {
      level,
      key: level === 1 ? 'exercise.grandStaffHint1' : 'exercise.grandStaffHint2',
      values: {},
    };
  if (item.type === 'KEY_FIND')
    return {
      level,
      key:
        level === 1
          ? item.presentation === 'name'
            ? 'exercise.keyNameHint1'
            : item.presentation === 'score'
              ? 'exercise.keyScoreHint1'
              : 'exercise.keyHint1'
          : item.presentation === 'score'
            ? // Der Name ist aus dem Notenbild zu lesen; der Hinweis nennt ihn nicht.
              item.pitch.alter === 0
              ? 'exercise.keyScoreHint2_natural'
              : 'exercise.keyScoreHint2'
            : item.pitch.alter === 0
              ? 'exercise.keyHint2_natural'
              : 'exercise.keyHint2',
      values: {},
    };
  if ('pitch' in item)
    return {
      level,
      key:
        level === 1
          ? item.type === 'NOTE_PLACE'
            ? item.pitch.alter === 0
              ? 'exercise.placeHint1_natural'
              : 'exercise.placeHint1'
            : item.pitch.alter === 0
              ? 'exercise.noteHint1_natural'
              : 'exercise.noteHint1'
          : 'exercise.noteHint2',
      values: level === 1 ? {} : { line: reference(item).line },
    };
  if (level === 2)
    return item.type === 'INTERVAL_BUILD'
      ? {
          level,
          key: 'exercise.buildHint2',
          values: { semitones: Math.abs(semitones(intervalBetween(item.from, item.to))) },
        }
      : { level, key: 'exercise.choiceHint2', values: {} };
  return {
    level,
    key: item.type === 'INTERVAL_IDENTIFY_AURAL' ? 'exercise.auralHint1' : 'exercise.visualHint1',
    values: {},
  };
}
export function hintText(item: ExerciseItem, hint: ExerciseHint, locale: TextLocale): string {
  if (item.type === 'CHOIR_PART') return translate(locale, 'exercise.choirHint');
  if (item.type === 'CONTEXT_CHOICE')
    return hint.level === 3
      ? contextExplanation(item, locale)
      : contextHint(item, hint.level, locale);
  // Beim Mittippen läse sich die Auswertung der Musterlösung wie das eigene Ergebnis (M5-K7 B11).
  if (hint.level === 3 && item.type === 'RHYTHM_TAP')
    return translate(
      locale,
      item.presentation === 'pulse' ? 'exercise.pulseSolution' : 'exercise.rhythmSolution',
      { pattern: tapPattern(item, locale) },
    );
  if (hint.level === 3)
    return exerciseFeedback(
      item,
      {
        answer: expectedAnswer(item),
        expected: expectedAnswer(item),
        validAnswer: true,
        correct: true,
      },
      locale,
    ).message;
  if (hint.key === 'solution') return '';
  if (hint.key === 'exercise.choiceHint2') {
    const choices = narrowChoices(item, expectedAnswer(item));
    if (choices.length < 2) return hintText(item, exerciseHints(item, 1), locale);
    const candidates = choices.map((choice) => choiceLabel(item, choice, locale)).join(' / ');
    return translate(locale, hint.key, { candidates });
  }
  if (
    item.type === 'VOICE_LEADING' ||
    item.type === 'LISTENING_CHOICE' ||
    item.type === 'CADENCE_IDENTIFY' ||
    item.type === 'FUNCTION_ANALYSIS' ||
    isDictationItem(item) ||
    isVoiceItem(item)
  )
    return translate(locale, hint.key, hint.values);
  if (isIntervalReadingItem(item)) return translate(locale, hint.key, hint.values);
  if (isKnowledgeItem(item)) return translate(locale, hint.key, knowledgeValues(item, locale));
  if (isRhythmItem(item)) {
    const values = rhythmValues(item, locale);
    if (hint.key === 'exercise.rhythmHint2')
      return translate(locale, hint.key, {
        ...values,
        onsets: translate(locale, 'exercise.rhythmOnsetCount', { count: values.total }),
        beats: translate(locale, 'exercise.rhythmSteadyBeatCount', { count: values.count }),
      });
    return translate(locale, hint.key, values);
  }

  if (isChordItem(item))
    return translate(locale, hint.key, hint.level === 2 ? chordHintValues(item, locale) : {});
  if (isScaleItem(item)) return translate(locale, hint.key, hint.values);
  if (isKeySignatureItem(item))
    return translate(
      locale,
      hint.key,
      hint.level === 1
        ? {
            sharps: SHARP_ORDER.map((note) => noteName({ ...note, octave: 4 }, locale, false)).join(
              ' → ',
            ),
            flats: FLAT_ORDER.map((note) => noteName({ ...note, octave: 4 }, locale, false)).join(
              ' → ',
            ),
          }
        : { signature: signatureText(item, locale) },
    );
  if (
    (item.type === 'NOTE_NAME' && item.presentation === 'octave-name') ||
    (item.type === 'KEY_FIND' && item.presentation === 'grand-staff')
  )
    return translate(locale, hint.key, hint.values);
  if (item.type === 'KEY_FIND' && item.presentation === 'step') return translate(locale, hint.key);
  if (item.type === 'KEY_FIND' && hint.level === 2)
    return translate(locale, hint.key, {
      natural: noteName({ ...inputTarget(item), alter: 0 }, locale, item.presentation !== 'name'),
      alteration: alterationText(item.pitch, locale),
    });
  if ('pitch' in item && hint.level === 2)
    return translate(locale, hint.key, {
      ...hint.values,
      reference: noteName(reference(item).pitch, locale),
    });
  if (hint.level === 2 && item.type === 'INTERVAL_BUILD')
    return translate(locale, 'exercise.buildHint2', {
      distance: translate(locale, 'exercise.halfSteps', {
        count: Number(hint.values['semitones']),
      }),
    });
  return translate(locale, hint.key, hint.values);
}

function alterationText(pitch: Pitch, locale: TextLocale): string {
  switch (pitch.alter) {
    case -2:
      return translate(locale, 'exercise.alter_-2');
    case -1:
      return translate(locale, 'exercise.alter_-1');
    case 0:
      return translate(locale, 'exercise.alter_0');
    case 1:
      return translate(locale, 'exercise.alter_1');
    case 2:
      return translate(locale, 'exercise.alter_2');
    default:
      throw new RangeError('Nicht unterstütztes Vorzeichen');
  }
}

/** Positionen statt Tonnamen: Vor dem Prüfen darf der Screenreader die Lösung nicht vorwegnehmen. */
export function exerciseDescription(item: ExerciseItem, locale: TextLocale): string {
  if (item.type === 'CHOIR_PART') return exercisePrompt(item, locale);
  if (item.type === 'VOICE_LEADING')
    return exercisePrompt(item, locale) + ' ' + item.functions.join(' → ');
  if (item.type === 'CADENCE_IDENTIFY' || isDictationItem(item))
    return exercisePrompt(item, locale);
  if (isVoiceItem(item)) return exercisePrompt(item, locale);
  if (item.type === 'CONTEXT_CHOICE') return contextPrompt(item, locale);
  if (item.type === 'LISTENING_CHOICE') return exercisePrompt(item, locale);
  if (item.type === 'KNOWLEDGE_MC' && item.barlineGlyph)
    return translate(locale, `exercise.barlineShape_${item.barlineGlyph}`);
  if (item.type === 'KNOWLEDGE_MC' && item.presentation === 'symbol' && 'duration' in item.fact)
    return durationSymbolDescription(
      { kind: item.fact.topic === 'rests' ? 'rest' : 'note', duration: item.fact.duration },
      locale,
    );
  if (item.type === 'KNOWLEDGE_MC' && item.gap)
    return translate(locale, 'exercise.measureGapDescription', knowledgeValues(item, locale));
  if (isKnowledgeItem(item)) return exercisePrompt(item, locale);
  if (isRhythmItem(item) && item.presentation === 'pulse')
    return translate(locale, 'exercise.pulseDescription', rhythmValues(item, locale));
  if (isRhythmItem(item) && item.presentation === 'pickup')
    return translate(locale, 'exercise.pickupDescription', {
      meter: formatTimeSignature(rhythmMeter(item)),
      events: (item.score.staves[0]?.measures[0]?.voices[0]?.events ?? [])
        .map((event, index) =>
          translate(locale, 'exercise.rhythmEvent', {
            index: index + 1,
            kind: translate(locale, 'exercise.rhythmNote'),
            duration: durationName(event.duration, engineLanguage(locale)),
          }),
        )
        .join(' '),
    });
  if (isRhythmItem(item))
    return translate(locale, 'exercise.rhythmDescription', {
      meter: formatTimeSignature(rhythmMeter(item)),
      events: (item.score.staves[0]?.measures[0]?.voices[0]?.events ?? [])
        .map((event, index) =>
          translate(locale, 'exercise.rhythmEvent', {
            index: index + 1,
            kind: translate(
              locale,
              event.kind === 'rest' ? 'exercise.rhythmRest' : 'exercise.rhythmNote',
            ),
            duration: durationName(event.duration, {
              ...engineLanguage(locale),
              kind: event.kind === 'rest' ? 'rest' : 'note',
            }),
          }),
        )
        .join(' '),
    });
  if (isKeySignatureItem(item))
    return translate(locale, 'exercise.signatureDescription', {
      signature: signatureText(item, locale),
      notes:
        keySignature(signatureKey(item))
          .map((note) => noteName({ ...note, octave: 4 }, locale, false))
          .join(' → ') || translate(locale, 'exercise.signatureEmpty'),
    });
  if (item.type === 'NOTE_NAME' && item.presentation === 'octave-name')
    return exercisePrompt(item, locale);
  if (item.type === 'KEY_FIND' && item.presentation === 'step')
    return translate(locale, 'exercise.keyStepDescription', {
      start: noteName(sourcePitch(item.score), locale),
    });
  if (
    item.type === 'NOTE_NAME' &&
    (item.question === 'staff-position' || item.presentation === 'natural')
  ) {
    const first = sourcePitch(item.score);
    const offset = translate(locale, 'exercise.staffOffset', {
      count: diatonicIndex(first) - diatonicIndex(parsePitch('E4')),
    });
    if (item.question === 'staff-position')
      return translate(locale, 'exercise.staffPositionDescription', { offset });
    return translate(locale, 'exercise.naturalDescription', {
      offset,
      sign: translate(locale, first.alter === 1 ? 'glossary:sharp_one' : 'glossary:flat_one'),
    });
  }
  const grand =
    item.type === 'KEY_FIND' && item.presentation === 'grand-staff'
      ? grandStaffTarget(item.score)
      : undefined;
  const clef = grand
    ? grand.clef
    : isIntervalReadingItem(item)
      ? (item.score.staves[0]?.clef ?? item.clef)
      : item.clef;
  const bottom: Pitch =
    clef === 'treble' ? { letter: 'E', alter: 0, octave: 4 } : { letter: 'G', alter: 0, octave: 2 };
  const pitches = grand
    ? [grand.pitch]
    : isIntervalReadingItem(item)
      ? intervalReadingPitches(item)
      : item.type === 'FUNCTION_ANALYSIS'
        ? // Wie bei der Akkorderkennung: nur Positionen, kein Stufen- oder Tonname vor der Antwort.
          chordPitches(item.chord, { octave: 4 })
        : isChordItem(item)
          ? item.type === 'CHORD_BUILD'
            ? [item.bass]
            : item.pitches
          : isScaleItem(item)
            ? item.type === 'SCALE_BUILD'
              ? [item.tonic]
              : item.pitches
            : item.type === 'NOTE_PLACE'
              ? []
              : 'pitch' in item
                ? [item.pitch]
                : item.type === 'INTERVAL_BUILD'
                  ? [item.from]
                  : [item.from, item.to];
  const notes = pitches
    .map((pitch, index) => {
      const steps = diatonicIndex(pitch) - diatonicIndex(bottom);
      return translate(locale, steps === 0 ? 'exercise.positionBottom' : 'exercise.positionSteps', {
        index: index + 1,
        count: Math.abs(steps),
        alteration: alterationText(pitch, locale),
        steps: translate(locale, 'exercise.noteSteps', {
          count: Math.abs(steps),
          direction: translate(locale, steps > 0 ? 'exercise.up' : 'exercise.down'),
        }),
      });
    })
    .join(' ');
  const description = translate(locale, 'exercise.notationDescription', {
    clef: capitalizeFirst(
      translate(locale, clef === 'treble' ? 'glossary:trebleClef_one' : 'glossary:bassClef_one'),
    ),
    notes,
  });
  return grand
    ? translate(locale, 'exercise.grandStaffDescription', {
        description,
        silent: translate(
          locale,
          grand.clef === 'treble' ? 'glossary:bassClef_one' : 'glossary:trebleClef_one',
        ),
      })
    : description;
}
export function knowledgeFactLabel(fact: KnowledgeFact, locale: TextLocale): string {
  if (isHistoryTopic(fact.topic) && 'kind' in fact)
    return translate(locale, `exercise.knowledgeHistory_${fact.topic}_${fact.kind}` as TextKey);
  switch (fact.topic) {
    case 'barlines':
      return translate(locale, `exercise.knowledge_barlines_${fact.kind}`);
    case 'pulse':
      return translate(locale, `exercise.knowledge_pulse_${fact.kind}`);
    case 'tempo':
      return translate(locale, `exercise.knowledge_tempo_${fact.kind}`);
    case 'beatGroup':
      return translate(locale, `exercise.knowledge_beatGroup_${fact.kind}`);
    case 'keyboard':
      return translate(locale, `exercise.knowledgeKeyboard_${fact.kind}`);
    case 'accidentals': {
      const keys = [
        'glossary:doubleFlat_one',
        'glossary:flat_one',
        'glossary:natural_one',
        'glossary:sharp_one',
        'glossary:doubleSharp_one',
      ] as const;
      return translate(locale, keys[fact.alter + 2] ?? 'glossary:natural_one');
    }
    case 'noteValues':
    case 'rests':
      return durationName(fact.duration, {
        ...engineLanguage(locale),
        kind: fact.topic === 'rests' ? 'rest' : 'note',
      });
    case 'intervals':
      return intervalName(fact.interval, { ...engineLanguage(locale), showDirection: false });
    case 'triads':
      return translate(locale, `exercise.knowledgeTriad_${fact.triad}`);
    case 'scales':
      return scaleTypeName(fact.scale, engineLanguage(locale).language);
    case 'meters':
      return fact.meter;
  }
  throw new RangeError('Unbekannter Wissensbegriff');
}
export function knowledgeDefinition(fact: KnowledgeFact, locale: TextLocale): string {
  if (isHistoryTopic(fact.topic) && 'kind' in fact)
    return translate(
      locale,
      `exercise.knowledgeHistoryDefinition_${fact.topic}_${fact.kind}` as TextKey,
    );
  switch (fact.topic) {
    case 'barlines':
      return translate(locale, `exercise.knowledgeDefinition_barlines_${fact.kind}`);
    case 'pulse':
      return translate(locale, `exercise.knowledgeDefinition_pulse_${fact.kind}`);
    case 'tempo':
      return translate(locale, `exercise.knowledgeDefinition_tempo_${fact.kind}`);
    case 'beatGroup':
      return translate(locale, `exercise.knowledgeDefinition_beatGroup_${fact.kind}`);
    case 'keyboard':
      return translate(locale, `exercise.knowledgeKeyboardDefinition_${fact.kind}`);
    case 'accidentals':
      return translate(
        locale,
        fact.alter === 0
          ? 'exercise.knowledgeNatural'
          : fact.alter > 0
            ? 'exercise.knowledgeRaises'
            : 'exercise.knowledgeLowers',
        { distance: translate(locale, 'exercise.halfSteps', { count: Math.abs(fact.alter) }) },
      );
    case 'rests':
    case 'noteValues': {
      const value = durationValue(fact.duration);
      return translate(
        locale,
        fact.topic === 'rests' ? 'exercise.knowledgeRestDuration' : 'exercise.knowledgeDuration',
        {
          value: `${String(value.num)}/${String(value.den)}`,
        },
      );
    }
    case 'intervals':
      return translate(locale, 'exercise.knowledgeInterval', {
        positions: translate(locale, 'exercise.knowledgePositions', {
          count: fact.interval.number,
        }),
        distance: translate(locale, 'exercise.halfSteps', { count: semitones(fact.interval) }),
      });
    case 'triads':
      return translate(locale, 'exercise.knowledgeTriad', {
        pattern: chordIntervals(fact.triad).map(semitones).join(' – '),
      });
    case 'scales': {
      const offsets = [...scaleIntervals(fact.scale).map(semitones), 12];
      return translate(locale, 'exercise.knowledgeScale', {
        pattern: offsets
          .slice(1)
          .map((value, i) => value - (offsets[i] ?? 0))
          .join(' – '),
      });
    }
    case 'meters': {
      const meter = parseTimeSignature(fact.meter),
        values = ['whole', 'half', 'quarter', 'eighth', 'sixteenth'] as const;
      const beatValue = beats(meter)[0];
      const beat = values
        .flatMap((value) => [duration(value), duration(value, 1)])
        .find((value) => beatValue && fractionEquals(durationValue(value), beatValue));
      if (!beat) throw new RangeError('Unbekannter Grundschlag');
      return translate(locale, 'exercise.knowledgeMeter', {
        count: beats(meter).length,
        beatOf: durationPhrase(beat, locale),
        groups: meter.grouping.join(' + '),
      });
    }
  }
  throw new RangeError('Unbekannter Wissensbegriff');
}
export function orderValueLabel(value: OrderValue, locale: TextLocale): string {
  if (value.kind === 'period')
    return knowledgeFactLabel({ topic: 'periods', kind: value.period }, locale);
  return value.kind === 'pitch'
    ? noteName(value.pitch, locale)
    : durationName(value.duration, engineLanguage(locale));
}
function knowledgeValues(item: KnowledgeExerciseItem, locale: TextLocale) {
  if (item.type === 'ORDER') {
    const sorted = orderedValues(item).map((value) => orderValueLabel(value, locale));
    return {
      first: sorted[0] ?? '',
      sequence: sorted.join(' → '),
      rule: translate(locale, `exercise.orderRule_${item.topic}`),
      direction: translate(locale, `exercise.order_${item.topic}_${item.direction}`),
    };
  }
  if (item.type === 'MATCH') {
    const fact = item.facts[0];
    return {
      term: fact ? knowledgeFactLabel(fact, locale) : '',
      definition: fact ? knowledgeDefinition(fact, locale) : '',
    };
  }
  if (item.gap) {
    const fact = measureGapFact(item.gap);
    if (!('duration' in fact)) throw new RangeError('Dauer fehlt');
    const missing = durationValue(fact.duration);
    // Viertel-Einheiten für den ausdrücklich eingeführten Vier-Viertel-Takt.
    const n = missing.num * 4,
      d = missing.den;
    const value = (num: number) => {
      const f = fraction(num, d);
      return f.den === 1 ? String(f.num) : `${String(f.num)}/${String(f.den)}`;
    };
    return {
      kind: translate(
        locale,
        item.gap.missingKind === 'rest' ? 'exercise.rhythmRest' : 'exercise.rhythmNote',
      ),
      used: value(4 * d - n),
      missing: value(n),
      answer: knowledgeFactLabel(fact, locale),
      events: item.gap.events
        .map(
          (event, index) =>
            `${String(index + 1)}: ${durationName(event.duration, { ...engineLanguage(locale), kind: event.kind })}`,
        )
        .join('; '),
    };
  }
  const candidates = narrowChoices(item, knowledgeFactId(item.fact))
    .map((id) => knowledgeChoiceFact(item, id))
    .filter((fact): fact is KnowledgeFact => !!fact);
  return {
    kind: translate(
      locale,
      item.fact.topic === 'rests' ? 'exercise.rhythmRest' : 'exercise.rhythmNote',
    ),
    definition: knowledgeDefinition(item.fact, locale),
    candidates: candidates.map((fact) => knowledgeFactLabel(fact, locale)).join(' / '),
  };
}
/** Notenwert mit Artikel nach „im Wert“ bzw. „the value of“: „einer punktierten Viertelnote“. */
function durationPhrase(value: Duration, locale: TextLocale): string {
  const language = engineLanguage(locale),
    name = durationName(value, language);
  return language.language === 'en'
    ? `${/^[aeiou]/u.test(name) ? 'an' : 'a'} ${name}`
    : `einer ${name.replace(/\b([a-zäöü]+e)\b/gu, '$1n')}`;
}
function tapPattern(item: RhythmItem, locale: TextLocale): string {
  return translate(
    locale,
    item.presentation === 'pulse' ? 'exercise.pulsePattern' : 'exercise.rhythmPattern',
    { times: rhythmOnsets(item).join(', ') },
  );
}
function rhythmValues(item: RhythmItem, locale: TextLocale) {
  const meter = rhythmMeter(item);
  return {
    meter: formatTimeSignature(meter),
    count: rhythmBeatCount(item),
    beat: durationName(rhythmBeat(item), engineLanguage(locale)),
    beatOf: durationPhrase(rhythmBeat(item), locale),
    bpm: item.bpm,
    groups: meter.grouping.join(' + '),
    division: meter.grouping[0] === 3 ? 3 : 2,
    total: rhythmOnsets(item).length,
    tolerance: rhythmTolerance(item),
  };
}
function isSeventhChord(item: ChordItem): boolean {
  return chordIntervals(item.chord.type).length === 4;
}
/**
 * Der Name eröffnet Erklärung und Hinweis 3 (M5-K5 E-1). Ein Adjektiv am Anfang wird
 * großgeschrieben („Verminderter Dreiklang auf C“). Tonartnamen wie „c-Moll-Dreiklang“
 * behalten ihre Schreibung, weil der Kleinbuchstabe im Deutschen Moll kennzeichnet.
 */
function sentenceStartChordName(name: string): string {
  return /^\S*-/u.test(name) ? name : capitalizeFirst(name);
}
/**
 * Unbestimmter Artikel vor einem englischen Akkordnamen (M5-K6 H-7). Die Namen beginnen mit
 * dem Grundton; A, E und F werden mit Vokal gesprochen („an F-sharp …“).
 */
function englishArticle(name: string): string {
  return /^[AEF]/u.test(name) ? 'an' : 'a';
}
/** Englische Schreibaufgaben nennen den Akkord mit Artikel („Write a C minor triad …“). */
function chordQuestionName(item: ChordItem, locale: TextLocale): string {
  const language = engineLanguage(locale),
    name = chordName(item.chord, language);
  return item.type === 'CHORD_BUILD' && language.language === 'en'
    ? `${englishArticle(name)} ${name}`
    : name;
}
/** Erkennungsaufgaben erklären ohne den Satz zu geschriebenen Antworten (M5-K5 H-12). */
function chordExplanationKey(item: ChordItem): TextKey {
  if (item.type === 'CHORD_IDENTIFY')
    return isSeventhChord(item)
      ? 'exercise.chordSeventhIdentifyExplanation'
      : 'exercise.chordIdentifyExplanation';
  return isSeventhChord(item) ? 'exercise.chordSeventhExplanation' : 'exercise.chordExplanation';
}
function chordExplanationValues(item: ChordItem, locale: TextLocale) {
  const value = resolvedChord(item),
    intervals = chordIntervals(value.type),
    third = intervals[1],
    fifth = intervals[2];
  if (!third || !fifth) throw new RangeError('Dreiklangintervalle fehlen');
  return {
    name: sentenceStartChordName(chordName(value, engineLanguage(locale))),
    root: noteName({ ...value.root, octave: 4 }, locale, false),
    bass: noteName(
      item.type === 'CHORD_BUILD'
        ? item.bass
        : ([...item.pitches].sort((a, b) => midi(a) - midi(b))[0] ?? item.bass),
      locale,
    ),
    notes: chordTargets(item)
      .map((pitch) => noteName(pitch, locale))
      .join(' · '),
    third: intervalName(third, engineLanguage(locale)),
    fifth: intervalName(fifth, engineLanguage(locale)),
    extension: intervals[3] ? `, ${intervalName(intervals[3], engineLanguage(locale))}` : '',
    inversion: inversionName(
      value.inversion,
      engineLanguage(locale).language,
      intervals.length === 4 ? 4 : 3,
    ),
  };
}
/** Hinweis 2 nennt Terz und Quinte im Englischen mit Artikel („a minor third“). */
function chordHintValues(item: ChordItem, locale: TextLocale) {
  const values = chordExplanationValues(item, locale),
    [, third, fifth] = chordIntervals(resolvedChord(item).type);
  if (!third || !fifth || isSeventhChord(item) || engineLanguage(locale).language !== 'en')
    return values;
  return {
    ...values,
    third: intervalPhrase(third, engineLanguage(locale)),
    fifth: intervalPhrase(fifth, engineLanguage(locale)),
  };
}
function scalePattern(item: ScaleItem): string {
  const pitches = scalePitches(item);
  return pitches
    .slice(1)
    .map((pitch, index) => Math.abs(midi(pitch) - midi(pitches[index] ?? item.tonic)))
    .join('–');
}
function signatureText(item: KeySignatureItem, locale: TextLocale): string {
  const notes = keySignature(signatureKey(item));
  const first = notes[0];
  if (!first) return translate(locale, 'exercise.signatureEmpty');
  return translate(locale, 'exercise.signatureCount', {
    count: notes.length,
    sign: translate(
      locale,
      first.alter > 0
        ? notes.length === 1
          ? 'glossary:sharp_one'
          : 'glossary:sharp_other'
        : notes.length === 1
          ? 'glossary:flat_one'
          : 'glossary:flat_other',
    ),
  });
}

/** Beschreibt die Form, ohne den zu erkennenden Wert zu verraten. */
export function durationSymbolDescription(value: RhythmValue, locale: TextLocale): string {
  const name = value.duration.value;
  if (
    !['whole', 'half', 'quarter', 'eighth', 'sixteenth'].includes(name) ||
    value.duration.dots ||
    value.duration.tuplet
  )
    throw new RangeError('Nicht unterstütztes Dauerzeichen');
  return translate(
    locale,
    `exercise.durationShape_${value.kind}_${name as 'whole' | 'half' | 'quarter' | 'eighth' | 'sixteenth'}`,
  );
}
