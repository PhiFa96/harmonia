import { layoutScore, scoreTimeline } from '@harmonia/notation';
import type { Score } from '@harmonia/notation';
import type { TextLocale, Messages } from '@harmonia/i18n';
import {
  capitalizeFirst,
  createI18n,
  engineLanguage,
  textLocale,
  notationSystem,
} from '@harmonia/i18n';
import {
  chord,
  chordName,
  chordSymbol,
  chordTones,
  identifyChord,
  intervalName,
  scaleTypeName,
  diatonicIndex,
  diatonicTriads,
  durationName,
  key,
  keyFromFifths,
  keyName,
  keySignature,
  parseInterval,
  parseNoteName,
  parsePitch,
  pitchName,
  formatNoteName,
  formatPitch,
} from '@harmonia/theory';
import type { Key, NoteName } from '@harmonia/theory';
import type { ContextItem } from './context.ts';
import { contextAnswer, sourcePitches } from './context.ts';
import { counterpointContextFindings } from './advanced-context.ts';
import { counterpointCantusEnding } from './counterpoint-context.ts';
import type { ChurchMode } from './level-three-context.ts';
import {
  CHURCH_MODES,
  leadingTone,
  modeSteps,
  phraseEndings,
  secondKey,
} from './level-three-context.ts';
import {
  EQUAL_FIFTH,
  chordExtension,
  commonTone,
  frequencyTenths,
  secondaryKey,
  secondaryRoman,
  secondaryTarget,
  simultaneousNote,
} from './level-four-context.ts';
import type { ProgressionChord, SatbVoiceName } from './rework-context.ts';
import {
  PRODUCTION,
  SATB_RANGES,
  diatonicSeventhDegree,
  doubledRole,
  guideTone,
  missingChord,
  modulationOutcome,
  romanSeventh,
  satbPitches,
  syncopationStress,
  systemNote,
  twoFiveOne,
  voiceOutOfRange,
} from './rework-context.ts';
const engines = new Map<string, ReturnType<typeof createI18n>>();
function t(
  locale: TextLocale,
  k:
    | `exercise.${keyof Messages['exercise']}`
    | 'glossary:trebleClef_one'
    | 'glossary:bassClef_one'
    | 'glossary:altoClef_one'
    | 'glossary:tenorClef_one',
  values: Record<string, string | number> = {},
) {
  let i = engines.get(textLocale(locale));
  if (!i) {
    i = createI18n(textLocale(locale));
    engines.set(textLocale(locale), i);
  }
  const translate = i.t as unknown as (
    key: string,
    values: Record<string, string | number>,
  ) => string;
  return translate(k, values);
}
const named = (name: string, locale: TextLocale, octave = true) =>
  pitchName(parsePitch(name), {
    system: notationSystem(locale),
    octave: octave ? (notationSystem(locale) === 'de' ? 'helmholtz' : 'scientific') : 'none',
  });
export function contextValues(
  item: ContextItem,
  locale: TextLocale,
): Record<string, string | number> {
  const source = item.source;
  if (source.kind === 'score')
    return {
      findings:
        item.topic === 'counterpoint-check'
          ? counterpointContextFindings(source.score)
              .map((finding) =>
                t(locale, 'exercise.counterpointFinding', {
                  measure: finding.at + 1,
                  rule: t(locale, `exercise.counterpointRule_${finding.rule}`),
                }),
              )
              .join(' ') || t(locale, 'exercise.counterpointNoFinding')
          : '',
      ...(item.topic === 'signature-note' ? signatureNoteValues(item, locale) : {}),
      target: (source.target ?? 0) + 1,
      focus: source.focus
        ? named(
            `${source.focus.letter}${source.focus.alter === 1 ? '#' : source.focus.alter === -1 ? 'b' : ''}${String(source.focus.octave)}`,
            locale,
          )
        : '',
      role: t(locale, `exercise.contextRole_${source.role ?? 'root'}`),
      ...levelThreeScoreValues(item, locale),
      ...levelFourScoreValues(item, locale),
      ...reworkScoreValues(item, locale),
    };
  if (source.kind === 'edition') return {};
  if (source.kind === 'progression') return progressionValues(item, locale);
  if (source.kind === 'instrument')
    return {
      production: t(locale, `exercise.contextProduction_${PRODUCTION[source.instrument]}`),
    };
  if (source.kind === 'sonata') {
    const name = (value: (typeof source.keys)[number]) => keyName(value, engineLanguage(locale));
    return {
      key: name(source.key),
      first: source.keys[0] ? name(source.keys[0]) : '',
      second: source.keys[1] ? name(source.keys[1]) : '',
      keys: listFormat(locale).format(source.keys.map(name)),
    };
  }
  if (source.kind === 'partials') {
    const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
    const g = gcd(source.upper, source.lower);
    return {
      lower: source.lower,
      upper: source.upper,
      ratio: `${String(source.upper / g)}:${String(source.lower / g)}`,
    };
  }
  if (source.kind === 'frequency')
    return {
      base: hertz(source.base * 10, locale),
      pure: hertz(frequencyTenths(source.base, 3 / 2), locale),
      equal: hertz(frequencyTenths(source.base, EQUAL_FIFTH), locale),
    };
  if (source.kind === 'key')
    return {
      ...(item.topic === 'common-chord'
        ? { second: keyName(secondKey(source), engineLanguage(locale)) }
        : {}),
      ...(item.topic === 'sonata-key-plan'
        ? { answerKey: keyName(secondaryKey(source.key), engineLanguage(locale)) }
        : {}),
      key: keyName(source.key, engineLanguage(locale)),
      degree: source.degree ?? 1,
      ...(item.topic === 'diatonic-triad'
        ? { notes: diatonicTriadNotes(source.key, source.degree ?? 1, locale) }
        : {}),
      direction: t(locale, source.direction === -1 ? 'exercise.down' : 'exercise.up'),
    };
  return {
    year: source.year,
    secondYear: source.secondYear ?? source.year,
    feature: t(locale, `exercise.contextFeature_${source.feature}`),
    medium: t(locale, `exercise.contextMedium_${source.medium}`),
  };
}
/** Vorzeichnung und gemeinter Ton; beide aus der gezeigten Quelle bestimmt. */
function signatureNoteValues(item: ContextItem, locale: TextLocale): Record<string, string> {
  if (item.source.kind !== 'score') return {};
  const fifths = item.source.score.staves[0]?.keySignature.fifths ?? 0;
  return {
    signature:
      keySignature(keyFromFifths(fifths))
        .map((tone) => named(`${formatNoteName(tone)}4`, locale, false))
        .join(', ') || t(locale, 'exercise.contextSignatureEmpty'),
    note: contextChoiceLabel(item, contextAnswer(item), locale),
  };
}
function diatonicTriadNotes(key: Key, degree: number, locale: TextLocale): string {
  const triad = diatonicTriads(key)[degree - 1];
  if (!triad) throw new RangeError('Stufe 1–7 erwartet');
  return triad.notes.map((tone) => named(`${formatNoteName(tone)}4`, locale, false)).join(' – ');
}
/** Werte der Stufe-3-Quellen (M5 N-D3); jeweils aus der sichtbaren Quelle bestimmt. */
function levelThreeScoreValues(
  item: ContextItem,
  locale: TextLocale,
): Record<string, string | number> {
  if (item.source.kind !== 'score') return {};
  const shownPitch = (pitch: Parameters<typeof formatPitch>[0]) =>
    named(formatPitch(pitch), locale, false);
  if (item.topic === 'mode-identify') {
    const first = item.source.score.staves[0]?.measures[0]?.voices[0]?.events[0];
    const mode = contextAnswer(item).slice(5) as ChurchMode;
    return {
      tonic: first?.kind === 'note' ? shownPitch(first.pitch) : '',
      pattern: CHURCH_MODES.includes(mode) ? modeSteps(mode).join('–') : '',
    };
  }
  if (item.topic === 'leading-tone-target')
    return { altered: shownPitch(leadingTone(item.source).altered) };
  if (item.topic === 'period-ending') {
    const [end1, end2] = phraseEndings(item.source);
    return { end1: shownPitch(end1), end2: shownPitch(end2) };
  }
  return {};
}
const hertz = (tenths: number, locale: TextLocale) =>
  new Intl.NumberFormat(textLocale(locale), { maximumFractionDigits: 1 }).format(tenths / 10);
const listFormat = (locale: TextLocale) =>
  new Intl.ListFormat(textLocale(locale), { style: 'long', type: 'conjunction' });
/** Werte der Stufe-4-Quellen (M5 N-D4); jeweils aus der sichtbaren Quelle bestimmt. */
function levelFourScoreValues(
  item: ContextItem,
  locale: TextLocale,
): Record<string, string | number> {
  if (item.source.kind !== 'score') return {};
  const shown = (pitch: Parameters<typeof formatPitch>[0], octave = false) =>
    named(formatPitch(pitch), locale, octave);
  const noteOnly = (name: NoteName) =>
    pitchName({ ...name, octave: 4 }, { system: notationSystem(locale), octave: 'none' });
  if (item.topic === 'simultaneous-note') {
    const { upper, beat } = simultaneousNote(item.source);
    return { upper: shown(upper, true), beat };
  }
  if (item.topic === 'chord-extension') {
    const { root, added } = chordExtension(item.source);
    return { root: shown(root), added: shown(added) };
  }
  if (item.topic === 'secondary-dominant') {
    const value = secondaryTarget(item.source);
    return {
      key: keyName(key(value.tonic, 'major'), engineLanguage(locale)),
      dominant: noteOnly(value.dominant),
      target: noteOnly(value.target),
      roman: secondaryRoman(value.degree),
    };
  }
  if (item.topic === 'common-tone')
    return { tone: noteOnly(parseNoteName(commonTone(item.source).tone)) };
  return {};
}
const symbolText = (c: ProgressionChord, locale: TextLocale) =>
  chordSymbol(chord(c.root, c.type), { system: notationSystem(locale) === 'de' ? 'de' : 'intl' });
/** Werte der Nacharbeitsquellen (M5 N5); jeweils aus der sichtbaren Quelle bestimmt. */
function reworkScoreValues(item: ContextItem, locale: TextLocale): Record<string, string | number> {
  if (item.source.kind !== 'score') return {};
  const shown = (pitch: Parameters<typeof formatPitch>[0], octave = true) =>
    named(formatPitch(pitch), locale, octave);
  const noteOnly = (name: NoteName) =>
    pitchName({ ...name, octave: 4 }, { system: notationSystem(locale), octave: 'none' });
  if (item.topic === 'diatonic-seventh' && item.source.key) {
    const degree = diatonicSeventhDegree(item.source);
    return {
      key: keyName(item.source.key, engineLanguage(locale)),
      degree,
      roman: romanSeventh(degree),
    };
  }
  if (item.topic === 'system-note') {
    const { upper, beat } = systemNote(item.source);
    return { upper: shown(upper), beat };
  }
  if (item.topic === 'syncopation-stress') {
    const { at } = syncopationStress(item.source);
    return { onset: `${String(Math.floor(at % 4) + 1)}+`, measure: Math.floor(at / 4) + 1 };
  }
  if (item.topic === 'chord-doubling' || item.topic === 'voice-range') {
    const voices = satbPitches(item.source);
    const all = (['bass', 'tenor', 'alto', 'soprano'] as const).map((v) => voices[v]);
    const [match] = identifyChord(all).filter((m) => !m.omitted.length);
    const values: Record<string, string | number> = {
      chord: match ? chordName(match.chord, engineLanguage(locale)) : '',
    };
    if (item.topic === 'chord-doubling') {
      const role = doubledRole(item.source);
      const tone = match
        ? chordTones(match.chord)[['root', 'third', 'fifth'].indexOf(role)]
        : undefined;
      return {
        ...values,
        tone: tone ? noteOnly(tone) : '',
        role: t(locale, `exercise.contextRoleArticle_${role}`),
      };
    }
    const voice: SatbVoiceName = voiceOutOfRange(item.source);
    const [low, high] = SATB_RANGES[voice];
    const range = (name: SatbVoiceName) =>
      `${named(SATB_RANGES[name][0], locale)}–${named(SATB_RANGES[name][1], locale)}`;
    return {
      voice: t(locale, `exercise.satb_${voice}`),
      pitch: shown(voices[voice]),
      low: named(low, locale),
      high: named(high, locale),
      soprano: range('soprano'),
      alto: range('alto'),
      tenor: range('tenor'),
      bass: range('bass'),
    };
  }
  return {};
}
function progressionValues(item: ContextItem, locale: TextLocale): Record<string, string | number> {
  const source = item.source;
  if (source.kind !== 'progression') return {};
  const keyText = keyName(source.key, engineLanguage(locale));
  const chords = source.chords.map((c, i) => (i === source.missing ? '?' : symbolText(c, locale)));
  const values: Record<string, string | number> = { key: keyText, chords: chords.join(' – ') };
  if (item.topic === 'two-five-one')
    return {
      ...values,
      answer: symbolText(missingChord(source), locale),
      full: twoFiveOne(source.key)
        .map((c) => symbolText(c, locale))
        .join(' – '),
    };
  if (item.topic === 'guide-tone') {
    const [first, second] = source.chords;
    return {
      ...values,
      first: first ? symbolText(first, locale) : '',
      second: second ? symbolText(second, locale) : '',
      tone: pitchName(
        { ...parseNoteName(guideTone(source).tone), octave: 4 },
        { system: notationSystem(locale), octave: 'none' },
      ),
    };
  }
  if (item.topic === 'modulation-confirm') {
    const { final } = modulationOutcome(source);
    return { ...values, final: keyName(key(final, 'major'), engineLanguage(locale)) };
  }
  return values;
}
/** Die Spezifikation erzeugt nur Grundstellung (M5-K4 C-2): Texte ohne Umkehrungsbezug. */
function rootPositionOnly(item: ContextItem) {
  return item.topic === 'chord-member' && item.source.kind === 'score' && item.source.rootPosition;
}
export function contextPrompt(item: ContextItem, locale: TextLocale) {
  const values = contextValues(item, locale);
  if (rootPositionOnly(item))
    return t(locale, 'exercise.contextQuestion_chord-member_root', values);
  // M5-K4 C-1: Der Hinweis auf natürliches Moll gehört nur zu Molltonarten.
  if (
    item.topic === 'diatonic-triad' &&
    item.source.kind === 'key' &&
    item.source.key.mode === 'minor'
  )
    return t(locale, 'exercise.contextQuestion_diatonic-triad_minor', values);
  if (item.source.kind === 'frequency' && item.source.tuning === 'equal')
    return t(locale, 'exercise.contextQuestion_tuning-frequency_equal', values);
  if (item.source.kind === 'progression' && item.source.ask === 'held')
    return t(locale, 'exercise.contextQuestion_guide-tone_held', values);
  return t(locale, `exercise.contextQuestion_${item.topic}`, values);
}
export function contextSourceText(item: ContextItem, locale: TextLocale) {
  const source = item.source;
  if (
    source.kind === 'score' &&
    item.topic.startsWith('counterpoint-') &&
    source.score.staves.length === 2
  )
    return [
      t(locale, 'exercise.counterpointParts'),
      ...(item.topic === 'counterpoint-check'
        ? [t(locale, 'exercise.counterpointCantusScope')]
        : []),
    ].join(' ');

  if (source.kind === 'edition') return t(locale, `exercise.contextEdition_${source.finding}`);
  if (source.kind === 'sonata')
    return t(locale, `exercise.contextSonata_${source.material}`, contextValues(item, locale));
  if (source.kind === 'partials')
    return t(locale, 'exercise.contextPartials', contextValues(item, locale));
  if (source.kind === 'frequency')
    return t(locale, 'exercise.contextFrequency', contextValues(item, locale));
  if (source.kind === 'progression')
    return t(locale, 'exercise.contextProgression', contextValues(item, locale));
  if (source.kind === 'instrument')
    return t(locale, `exercise.contextInstrument_${source.instrument}`);
  if (item.topic === 'common-chord' && source.kind === 'key')
    return t(locale, 'exercise.contextKeyPair', contextValues(item, locale));
  if (item.topic === 'jazz-roots' && source.kind === 'document')
    return t(
      locale,
      `exercise.contextSocial_${source.socialContext ?? 'neighbourhood'}`,
      contextValues(item, locale),
    );
  return t(
    locale,
    source.kind === 'score'
      ? 'exercise.contextScore'
      : source.kind === 'key'
        ? 'exercise.contextKey'
        : item.topic === 'period-context'
          ? 'exercise.contextDossier'
          : item.topic === 'source-comparison'
            ? (source.relation ?? 'same-event') === 'same-event' &&
              source.year === (source.secondYear ?? source.year)
              ? 'exercise.contextComparison_same-event_agree'
              : `exercise.contextComparison_${source.relation ?? 'same-event'}`
            : 'exercise.contextDocument',
    contextValues(item, locale),
  );
}
export function contextChoiceLabel(item: ContextItem, answer: string, locale: TextLocale): string {
  if (!item.choices.includes(answer)) return t(locale, 'exercise.unknownAnswer');
  const parts = answer.split(':'),
    kind = parts[0],
    value = parts[1] ?? '';
  if (kind === 'pitch') return named(value, locale);
  if (kind === 'transform' && ['T', 'I', 'R', 'RI'].includes(value))
    return t(locale, `exercise.analysisTransform_${value as 'T' | 'I' | 'R' | 'RI'}`);
  if (kind === 'motion' && ['contrary', 'similar', 'oblique', 'static'].includes(value))
    return t(
      locale,
      `exercise.analysisMotion_${value as 'contrary' | 'similar' | 'oblique' | 'static'}`,
    );
  if (kind === 'cardinality')
    return t(locale, 'exercise.analysisCardinality', { count: Number(value) });
  if (kind === 'vector')
    return t(locale, 'exercise.analysisVector', { vector: value.replaceAll(',', ', ') });
  if (kind === 'sections')
    return t(locale, 'exercise.analysisSections', { sections: Array.from(value).join('–') });
  if (kind === 'rotation') return t(locale, 'exercise.analysisRotation', { count: Number(value) });
  if (kind === 'mode' && (CHURCH_MODES as readonly string[]).includes(value))
    return scaleTypeName(value as ChurchMode, engineLanguage(locale).language);
  if (kind === 'chord' || kind === 'symbol') {
    const value2 = chord(
      parseNoteName(value),
      (parts[2] ?? 'major') as Parameters<typeof chord>[1],
    );
    return kind === 'chord'
      ? chordName(value2, engineLanguage(locale))
      : chordSymbol(value2, { system: notationSystem(locale) === 'de' ? 'de' : 'intl' });
  }
  if (kind === 'note')
    return pitchName(
      { ...parseNoteName(value), octave: 4 },
      { system: notationSystem(locale), octave: 'none' },
    );
  if (kind === 'interval')
    return intervalName(parseInterval(value), { ...engineLanguage(locale), showDirection: false });
  if (kind === 'quarters')
    return t(locale, 'exercise.contextFraction', { fraction: value.replace(/\/1$/u, '') });
  if (kind === 'pattern')
    return t(locale, 'exercise.contextPattern', { pattern: value.replaceAll(',', '–') });
  if (kind === 'degree') return t(locale, 'exercise.contextDegree', { count: Number(value) });
  if (kind === 'key')
    return keyName(
      key(parseNoteName(parts[2] ?? ''), value === 'major' ? 'major' : 'minor'),
      engineLanguage(locale),
    );
  if (kind === 'secondary')
    return t(locale, 'exercise.contextOption_secondary', { target: secondaryRoman(Number(value)) });
  if (kind === 'hz')
    return t(locale, 'exercise.contextOption_hertz', { value: hertz(Number(value), locale) });
  if (kind === 'roman') return romanSeventh(Number(value));
  if (kind === 'role' && ['root', 'third', 'fifth'].includes(value))
    return capitalizeFirst(
      t(locale, `exercise.contextRole_${value as 'root' | 'third' | 'fifth'}`),
    );
  if (kind === 'voice' && ['soprano', 'alto', 'tenor', 'bass'].includes(value))
    return t(locale, `exercise.satb_${value as SatbVoiceName}`);
  if (kind === 'family' && ['strings', 'woodwinds', 'brass', 'percussion'].includes(value))
    return t(
      locale,
      `exercise.knowledgeHistory_instrumentFamilies_${value as 'strings' | 'woodwinds' | 'brass' | 'percussion'}`,
    );
  if (kind === 'triad')
    return t(
      locale,
      `exercise.knowledgeTriad_${value as 'major' | 'minor' | 'diminished' | 'augmented'}`,
    );
  const labels: Readonly<Record<string, `exercise.${keyof Messages['exercise']}`>> = {
    'social:neighbourhood': 'exercise.contextSocialOption_neighbourhood',
    'social:migration': 'exercise.contextSocialOption_migration',
    'social:recording-business': 'exercise.contextSocialOption_recording-business',
    'boolean:yes': 'exercise.contextYes',
    'boolean:no': 'exercise.contextNo',
    'period:medieval': 'exercise.knowledgeHistory_periods_medieval',
    'period:renaissance': 'exercise.knowledgeHistory_periods_renaissance',
    'period:baroque': 'exercise.knowledgeHistory_periods_baroque',
    'period:classical': 'exercise.knowledgeHistory_periods_classical',
    'period:romantic': 'exercise.knowledgeHistory_periods_romantic',
    'period:since1900': 'exercise.knowledgeHistory_periods_since1900',
    'form:aba': 'exercise.contextOption_form-aba',
    'form:abc': 'exercise.contextOption_form-abc',
    'figure:5-3': 'exercise.contextOption_figure-5-3',
    'figure:6-3': 'exercise.contextOption_figure-6-3',
    'figure:6-4': 'exercise.contextOption_figure-6-4',
    'motif:repetition': 'exercise.contextOption_motif-repetition',
    'motif:shift': 'exercise.contextOption_motif-shift',
    'motif:variation': 'exercise.contextOption_motif-variation',
    'period:open-closed': 'exercise.contextOption_period-open-closed',
    'period:open-open': 'exercise.contextOption_period-open-open',
    'period:closed-open': 'exercise.contextOption_period-closed-open',
    'period:closed-closed': 'exercise.contextOption_period-closed-closed',
    'edition:editorial': 'exercise.contextOption_edition-editorial',
    'edition:source-reading': 'exercise.contextOption_edition-source-reading',
    'edition:unresolved': 'exercise.contextOption_edition-unresolved',
    'edition:later-layer': 'exercise.contextOption_edition-later-layer',
    'extension:9': 'exercise.contextOption_extension-9',
    'extension:b9': 'exercise.contextOption_extension-b9',
    'extension:#9': 'exercise.contextOption_extension-sharp9',
    'extension:b5': 'exercise.contextOption_extension-b5',
    'stress:beat3': 'exercise.contextOption_stress-beat3',
    'stress:barline': 'exercise.contextOption_stress-barline',
    'stress:none': 'exercise.contextOption_stress-none',
    'grouping:3+3': 'exercise.contextOption_grouping-3-3',
    'grouping:2+2+2': 'exercise.contextOption_grouping-2-2-2',
    'tonal:modulation': 'exercise.contextOption_tonal-modulation',
    'tonal:tonicization': 'exercise.contextOption_tonal-tonicization',
    'section:exposition': 'exercise.knowledgeHistory_sonata_exposition',
    'section:development': 'exercise.knowledgeHistory_sonata_development',
    'section:recapitulation': 'exercise.knowledgeHistory_sonata_recapitulation',
    ...(Object.fromEntries(
      [
        'recorded-performance',
        'advertised-event',
        'reported-view',
        'mediated-distribution',
        'invented-origin',
        'universal-style',
        'different-date-roles',
        'intention-performance',
        'unresolved-conflict',
        'agreement-not-proof',
      ].map((v) => [
        `${['different-date-roles', 'intention-performance', 'unresolved-conflict', 'agreement-not-proof'].includes(v) ? 'comparison' : 'evidence'}:${v}`,
        `exercise.contextOption_${v}`,
      ]),
    ) as Record<string, `exercise.${keyof Messages['exercise']}`>),
  };
  const label = labels[answer];
  return label ? t(locale, label) : t(locale, 'exercise.unknownAnswer');
}
function syncopationExplanation(score: Score, locale: TextLocale) {
  const offbeats = scoreTimeline(score, { bpm: 60 }).tones.filter(
    ({ onsetSeconds }) => onsetSeconds % 1 !== 0,
  );
  const crossing = offbeats.find(
    ({ onsetSeconds, durationSeconds }) =>
      onsetSeconds + durationSeconds > Math.floor(onsetSeconds) + 1 + 1e-9,
  );
  const onset = crossing ?? offbeats[0];
  if (!onset) return t(locale, 'exercise.contextSyncopationOnBeat');
  return t(
    locale,
    crossing ? 'exercise.contextSyncopationCrossed' : 'exercise.contextSyncopationEnded',
    {
      onset: `${String(Math.floor(onset.onsetSeconds) + 1)}+`,
      beat: Math.floor(onset.onsetSeconds) + 2,
    },
  );
}

export function contextExplanation(item: ContextItem, locale: TextLocale) {
  const ending =
    item.topic === 'counterpoint-check' && item.source.kind === 'score'
      ? counterpointCantusEnding(item.source.score)
      : undefined;
  const explanation = [
    item.topic === 'syncopation' && item.source.kind === 'score' && item.source.explainSyncopation
      ? syncopationExplanation(item.source.score, locale)
      : rootPositionOnly(item)
        ? t(locale, 'exercise.contextExplain_chord-member_root', contextValues(item, locale))
        : item.source.kind === 'partials' && item.source.lower === 1
          ? t(
              locale,
              'exercise.contextExplain_partial-interval_fundamental',
              contextValues(item, locale),
            )
          : item.source.kind === 'partials' &&
              `${String(item.source.upper)}:${String(item.source.lower)}` !==
                contextValues(item, locale)['ratio']
            ? t(
                locale,
                'exercise.contextExplain_partial-interval_reduced',
                contextValues(item, locale),
              )
            : t(locale, reworkExplanationKey(item), contextValues(item, locale)),
    ...(ending
      ? [
          t(locale, `exercise.counterpointCantus_${ending.kind}`, {
            from: named(formatPitch(ending.from), locale),
            to: named(formatPitch(ending.to), locale),
          }),
        ]
      : []),
  ].join(' ');
  return t(locale, 'exercise.contextResult', {
    explanation,
    answer: contextChoiceLabel(item, contextAnswer(item), locale),
  });
}
function reworkExplanationKey(item: ContextItem): `exercise.${keyof Messages['exercise']}` {
  const source = item.source;
  if (source.kind === 'progression' && item.topic === 'guide-tone')
    return source.ask === 'held'
      ? 'exercise.contextExplain_guide-tone_held'
      : 'exercise.contextExplain_guide-tone';
  if (source.kind === 'progression' && item.topic === 'modulation-confirm')
    return `exercise.contextExplain_modulation-confirm_${modulationOutcome(source).outcome}`;
  if (item.topic === 'syncopation-stress' && source.kind === 'score')
    return `exercise.contextExplain_syncopation-stress_${syncopationStress(source).stress}`;
  if (item.topic === 'hemiola')
    return contextAnswer(item) === 'grouping:2+2+2'
      ? 'exercise.contextExplain_hemiola_hemiola'
      : 'exercise.contextExplain_hemiola';
  if (item.topic === 'chord-root' && source.kind === 'score') {
    const [only] = identifyChord(sourcePitches(item)).filter((m) => !m.omitted.length);
    if (only?.chord.inversion === 0) return 'exercise.contextExplain_chord-root_root';
  }
  if (item.topic === 'source-comparison' && source.kind === 'document')
    return source.relation === 'same-event'
      ? source.year === source.secondYear
        ? 'exercise.contextExplain_source-comparison_agree'
        : 'exercise.contextExplain_source-comparison'
      : `exercise.contextExplain_source-comparison_${source.relation ?? 'work-recording'}`;
  // Die beiden Quellen mit eigenen Varianten sind oben abgefangen.
  if (item.topic === 'signature-note' && source.kind === 'score') {
    if (!source.score.staves[0]?.keySignature.fifths)
      return 'exercise.contextExplain_signature-note_empty';
    if (sourcePitches(item)[0]?.alter === 0)
      return 'exercise.contextExplain_signature-note_natural';
  }
  return `exercise.contextExplain_${item.topic}` as `exercise.${keyof Messages['exercise']}`;
}
export function contextHint(item: ContextItem, level: 1 | 2, locale: TextLocale) {
  if (rootPositionOnly(item))
    return t(
      locale,
      level === 1
        ? 'exercise.contextHint1_chord-member_root'
        : 'exercise.contextHint2_chord-member_root',
      contextValues(item, locale),
    );
  if (level === 2 && item.topic === 'diatonic-triad' && item.source.kind === 'key')
    return t(
      locale,
      item.source.key.mode === 'minor'
        ? 'exercise.contextHint2_diatonic-triad_minor'
        : 'exercise.contextHint2_diatonic-triad',
      contextValues(item, locale),
    );
  if (
    level === 2 &&
    item.topic === 'source-comparison' &&
    item.source.kind === 'document' &&
    item.source.relation &&
    item.source.relation !== 'same-event'
  )
    return t(
      locale,
      `exercise.contextHint2_source-comparison_${item.source.relation}`,
      contextValues(item, locale),
    );
  if (level === 2 && item.topic === 'relative-key' && item.source.kind === 'key')
    return t(
      locale,
      item.source.key.mode === 'minor'
        ? 'exercise.contextHint2_relative-key_minor'
        : 'exercise.contextHint2_relative-key',
      contextValues(item, locale),
    );
  if (level === 2 && item.topic === 'popular-source' && item.source.kind === 'document')
    return t(
      locale,
      `exercise.contextHint2_popular-source_${item.source.medium}`,
      contextValues(item, locale),
    );
  if (level === 1 && item.source.kind === 'frequency' && item.source.tuning === 'equal')
    return t(locale, 'exercise.contextHint1_tuning-frequency_equal', contextValues(item, locale));
  return t(
    locale,
    `exercise.contextHint${String(level) as '1' | '2'}_${item.topic}` as `exercise.${keyof Messages['exercise']}`,
    contextValues(item, locale),
  );
}

/** Beschreibt die gedruckten Zeichen und Positionen, ohne die Zieltonnamen vorwegzunehmen. */
export function contextNotationDescription(item: ContextItem, locale: TextLocale): string {
  if (item.source.kind !== 'score') return contextSourceText(item, locale);
  const score = item.source.score,
    layout = layoutScore(score);
  if (!score.staves.length) throw new RangeError('System fehlt');
  return score.staves
    .map((staff, staffIndex) => {
      const bottom = parsePitch({ treble: 'E4', bass: 'G2', alto: 'F3', tenor: 'D3' }[staff.clef]);
      const notes = staff.measures
        .flatMap((m, measure) =>
          m.voices.flatMap((v, voice) =>
            v.events.map((e, event) => {
              const pitches =
                e.kind === 'note'
                  ? [e.pitch]
                  : e.kind === 'chord'
                    ? e.notes.map((n) => n.pitch)
                    : [];
              const positions = pitches
                .map((p, index) => {
                  const printed = layout.items.find(
                    (i) =>
                      i.kind === 'glyph' &&
                      i.role === 'accidental' &&
                      i.ref !== undefined &&
                      (i.ref.staff ?? 0) === staffIndex &&
                      (i.ref.voice ?? 0) === voice &&
                      i.ref.measure === measure &&
                      i.ref.event === event &&
                      (i.ref.note ?? 0) === index,
                  );
                  const names: Readonly<
                    Record<string, 'sharp' | 'flat' | 'natural' | 'doubleSharp' | 'doubleFlat'>
                  > = {
                    accidentalSharp: 'sharp',
                    accidentalFlat: 'flat',
                    accidentalNatural: 'natural',
                    accidentalDoubleSharp: 'doubleSharp',
                    accidentalDoubleFlat: 'doubleFlat',
                  };
                  const sign =
                    printed?.kind === 'glyph' ? (names[printed.glyph] ?? 'none') : 'none';
                  return t(locale, 'exercise.contextPosition', {
                    index: index + 1,
                    steps: diatonicIndex(p) - diatonicIndex(bottom),
                    sign: t(locale, `exercise.contextSign_${sign}`),
                  });
                })
                .join(' ');
              const described = t(locale, 'exercise.contextEvent', {
                measure: measure + 1,
                index: event + 1,
                duration: durationName(e.duration, {
                  ...engineLanguage(locale),
                  kind: e.kind === 'rest' ? 'rest' : 'note',
                }),
                positions,
              });
              // M5 N-D4: Bei zwei Stimmen im Takt nennt die Beschreibung die Stimme.
              return m.voices.length === 2
                ? t(
                    locale,
                    voice === 0 ? 'exercise.contextVoiceUpper' : 'exercise.contextVoiceLower',
                    { event: described },
                  )
                : described;
            }),
          ),
        )
        .join(' ');
      const description = t(locale, 'exercise.notationDescription', {
        clef: capitalizeFirst(t(locale, `glossary:${staff.clef}Clef_one`)),
        // Ohne die Vorzeichnung wäre diese Frage mit der Beschreibung allein nicht lösbar.
        notes:
          item.topic === 'signature-note'
            ? `${capitalizeFirst(t(locale, 'exercise.contextSignature', contextValues(item, locale)))} ${notes}`
            : notes,
      });
      return score.staves.length === 1
        ? description
        : t(locale, 'exercise.contextStaffDescription', { index: staffIndex + 1, description });
    })
    .join(' ');
}
