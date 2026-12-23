// Quellenbezogene Fragen für Stufe 2. Antworten werden aus Noten, Brüchen und Quelldaten abgeleitet.
import type { Key, Pitch, Rng, Mode } from '@harmonia/theory';
import {
  addFractions,
  buildScale,
  chord,
  chordPitches,
  diatonicTriads,
  duration,
  durationValue,
  equals,
  formatInterval,
  formatNoteName,
  formatPitch,
  fraction,
  identifyChord,
  intervalBetween,
  invert,
  keyFifths,
  keyFromFifths,
  midi,
  multiplyFractions,
  parseInterval,
  parsePitch,
  relativeKey,
  signatureAlter,
  simplify,
  transposeBy,
  transpose,
  ZERO,
} from '@harmonia/theory';
import type { Score } from '@harmonia/notation';
import {
  eventPitches,
  keySignature,
  note,
  parseScore,
  rest,
  scoreTimeline,
  singleStaffScore,
  validateScore,
} from '@harmonia/notation';
import { options, pitchPool } from './parameters.ts';
import {
  ADVANCED_CONTEXT_TOPICS,
  advancedContextAnswer,
  generateAdvancedContext,
  isAdvancedContextTopic,
} from './advanced-context.ts';
import type { ChurchMode, EditionFinding } from './level-three-context.ts';
import type { InstrumentId, ProgressionChord } from './rework-context.ts';
import {
  REWORK_CONTEXT_TOPICS,
  generateReworkContext,
  isReworkContextTopic,
  reworkContextAnswer,
} from './rework-context.ts';
import type { FrequencyTuning, SonataSection } from './level-four-context.ts';
import {
  LEVEL_FOUR_CONTEXT_TOPICS,
  SONATA_SECTIONS,
  generateLevelFourContext,
  isLevelFourContextTopic,
  levelFourContextAnswer,
} from './level-four-context.ts';
import {
  CHURCH_MODES,
  LEVEL_THREE_CONTEXT_TOPICS,
  generateLevelThreeContext,
  isLevelThreeContextTopic,
  levelThreeContextAnswer,
} from './level-three-context.ts';

export const CONTEXT_TOPICS = [
  ...ADVANCED_CONTEXT_TOPICS,
  'accidental-scope',
  'signature-note',
  'enharmonic-spelling',
  'dotted-duration',
  'tied-duration',
  'crossbar-duration',
  'syncopation',
  'triplet-duration',
  'interval-inversion',
  'interval-reduction',
  'scale-pattern',
  'scale-degree',
  'fifth-neighbour',
  'relative-key',
  'chord-member',
  'chord-root',
  'diatonic-triad',
  'period-context',
  'jazz-source',
  'jazz-roots',
  'popular-source',
  'source-comparison',
  'form-return',
  'clarinet-transposition',
  'parallel-fifths',
  'figured-bass',
  'clef-reading',
  ...LEVEL_THREE_CONTEXT_TOPICS,
  ...LEVEL_FOUR_CONTEXT_TOPICS,
  ...REWORK_CONTEXT_TOPICS,
] as const;
export type ContextTopic = (typeof CONTEXT_TOPICS)[number];
/**
 * Werkjahre und Merkmale der Lehrdossiers. Jedes Merkmal passt zu jedem Jahr seiner Epoche, und
 * jedes Jahr liegt mindestens 25 Jahre von den Grenzen der Übersicht entfernt.
 */
export const PERIOD_DOSSIERS = [
  { years: [1150, 1250, 1320], features: ['monophony', 'secular-song', 'chant-polyphony'] },
  { years: [1480, 1520, 1550], features: ['imitation', 'part-song', 'mass-setting'] },
  { years: [1650, 1690, 1720], features: ['continuo', 'opera', 'dance-suite'] },
  { years: [1775, 1780, 1790], features: ['phrases', 'string-quartet', 'public-symphony'] },
  { years: [1845, 1850, 1870], features: ['chromaticism', 'character-piece', 'programme-music'] },
  { years: [1955, 1965, 1980], features: ['electronics', 'twelve-tone', 'instruments-tape'] },
] as const;
export type PeriodFeature = (typeof PERIOD_DOSSIERS)[number]['features'][number];
/** Ursprüngliche Lehrdossiers mit einem Merkmal je Werkjahr. */
const SINGLE_DOSSIER_YEARS: readonly number[] = [1250, 1550, 1720, 1780, 1850, 1950];
const PERIOD_YEARS: readonly number[] = PERIOD_DOSSIERS.flatMap((entry) => [...entry.years]);
export interface ContextParams {
  readonly topics: readonly ContextTopic[];
  readonly years?: readonly number[];
  /** Nur `period-context`: je Epoche drei Merkmale statt eines Merkmals je Werkjahr (ADR 0092). */
  readonly features?: 'varied';
  readonly modes?: readonly Mode[];
  readonly rootPosition?: boolean;
  readonly rhythmNotation?: 'visible-beats';
  /** Nur `mode-identify`: gefragte Modi; Ionisch und Äolisch bleiben stets Antwortmöglichkeiten. */
  readonly scaleModes?: readonly ChurchMode[];
  readonly sections?: readonly SonataSection[];
}
export type ContextSource =
  | {
      readonly kind: 'score';
      readonly score: Score;
      readonly target?: number;
      readonly role?: 'root' | 'third' | 'fifth';
      readonly focus?: Pitch;
      readonly explainSyncopation?: true;
      /** Die Spezifikation erzeugt nur Grundstellung; Texte erwähnen dann keine Umkehrung. */
      readonly rootPosition?: true;
      /** Nur `diatonic-seventh`: Tonart, auf die sich die Stufe bezieht. */
      readonly key?: Key;
    }
  | {
      readonly kind: 'key';
      readonly key: Key;
      readonly direction?: 1 | -1;
      readonly degree?: number;
    }
  | {
      readonly kind: 'document';
      readonly year: number;
      readonly feature: PeriodFeature;
      readonly socialContext?: 'neighbourhood' | 'migration' | 'recording-business';
      readonly medium: 'recording' | 'programme' | 'report' | 'broadcast' | 'stream';
      readonly secondYear?: number;
      readonly relation?: 'same-event' | 'work-recording' | 'advertised-performed';
    }
  | { readonly kind: 'edition'; readonly finding: EditionFinding }
  | {
      readonly kind: 'sonata';
      readonly key: Key;
      readonly material: 'themes' | 'motifs';
      readonly keys: readonly Key[];
    }
  | { readonly kind: 'partials'; readonly lower: number; readonly upper: number }
  | { readonly kind: 'frequency'; readonly base: number; readonly tuning: FrequencyTuning }
  | {
      readonly kind: 'progression';
      readonly key: Key;
      readonly chords: readonly ProgressionChord[];
      readonly missing?: number;
      readonly ask?: 'held' | 'resolved';
    }
  | { readonly kind: 'instrument'; readonly instrument: InstrumentId };
export interface ContextItem {
  readonly type: 'CONTEXT_CHOICE';
  readonly topic: ContextTopic;
  readonly source: ContextSource;
  readonly choices: readonly string[];
}
const simpleIntervals = [
  'P1',
  'm2',
  'M2',
  'm3',
  'M3',
  'P4',
  'A4',
  'd5',
  'P5',
  'm6',
  'M6',
  'm7',
  'M7',
  'P8',
];
function required<T>(v: T | undefined): T {
  if (v === undefined) throw new RangeError('Kontextquelle fehlt');
  return v;
}
function sourceScore(item: ContextItem) {
  if (
    item.source.kind !== 'score' ||
    item.source.score.staves.length !== 1 ||
    validateScore(item.source.score).length
  )
    throw new RangeError('Gültige einstimmige Kontextquelle erwartet');
  if (item.source.score.staves[0]?.measures.some((m) => m.voices.length !== 1 || m.changes))
    throw new RangeError('Unzulässige Stimmen oder Wechsel');
  return item.source.score;
}
function sourceEvents(item: ContextItem) {
  return sourceScore(item).staves.flatMap((s) =>
    s.measures.flatMap((m) => required(m.voices[0]).events),
  );
}
export function sourcePitches(item: ContextItem) {
  return sourceEvents(item).flatMap(eventPitches);
}
function written(p: Pitch) {
  return `pitch:${formatPitch(p)}`;
}
function quarters(d: ReturnType<typeof durationValue>) {
  const f = multiplyFractions(d, fraction(4));
  return `quarters:${String(f.num)}/${String(f.den)}`;
}
export function contextAnswer(item: ContextItem): string {
  if (!CONTEXT_TOPICS.includes(item.topic)) throw new RangeError('Unbekannte Kontextfrage');
  if (isAdvancedContextTopic(item.topic)) {
    if (item.source.kind !== 'score') throw new RangeError('Notenquelle für Analyse erforderlich');
    return advancedContextAnswer(item.topic, item.source.score);
  }
  if (isReworkContextTopic(item.topic)) {
    if (
      item.source.kind !== 'score' &&
      item.source.kind !== 'progression' &&
      item.source.kind !== 'instrument'
    )
      throw new RangeError('Unpassende Kontextquelle');
    const answer = reworkContextAnswer(item.topic, item.source);
    if (!item.choices.includes(answer)) throw new RangeError('Lösung fehlt in den Optionen');
    return answer;
  }
  if (isLevelThreeContextTopic(item.topic)) {
    if (
      item.source.kind === 'progression' ||
      item.source.kind === 'instrument' ||
      item.source.kind === 'document' ||
      item.source.kind === 'sonata' ||
      item.source.kind === 'partials' ||
      item.source.kind === 'frequency'
    )
      throw new RangeError('Unpassende Kontextquelle');
    return levelThreeContextAnswer(item.topic, item.source, item.choices);
  }
  if (isLevelFourContextTopic(item.topic)) {
    if (
      item.source.kind === 'document' ||
      item.source.kind === 'edition' ||
      item.source.kind === 'progression' ||
      item.source.kind === 'instrument'
    )
      throw new RangeError('Unpassende Kontextquelle');
    const answer = levelFourContextAnswer(item.topic, item.source);
    if (!item.choices.includes(answer)) throw new RangeError('Lösung fehlt in den Optionen');
    return answer;
  }
  const source = item.source;
  switch (item.topic) {
    case 'accidental-scope': {
      if (source.kind !== 'score' || !Number.isInteger(source.target))
        throw new RangeError('Zielposition fehlt');
      const event = required(sourceEvents(item)[source.target ?? -1]);
      if (event.kind !== 'note') throw new RangeError('Einzelton erwartet');
      return written(event.pitch);
    }
    case 'signature-note': {
      const event = required(sourceEvents(item)[0]);
      const signature = required(sourceScore(item).staves[0]).keySignature;
      if (event.kind !== 'note' || sourceEvents(item).length !== 1)
        throw new RangeError('Genau eine Note nach der Vorzeichnung erwartet');
      // Ohne Versetzungszeichen gilt allein die Vorzeichnung; die Lage ist dafür unerheblich.
      const alter = signatureAlter(keyFromFifths(signature.fifths), event.pitch.letter);
      if (event.pitch.alter !== alter)
        throw new RangeError('Die Note darf kein eigenes Versetzungszeichen tragen');
      return written({ ...event.pitch, alter });
    }
    case 'enharmonic-spelling': {
      const p = required(sourcePitches(item)[0]);
      const matches = item.choices.filter(
        (id) =>
          id.startsWith('pitch:') &&
          midi(parsePitch(id.slice(6))) === midi(p) &&
          !equals(parsePitch(id.slice(6)), p),
      );
      if (matches.length !== 1)
        throw new RangeError('Genau eine enharmonische Antwort erforderlich');
      return required(matches[0]);
    }
    case 'dotted-duration':
      return quarters(durationValue(required(sourceEvents(item)[0]).duration));
    case 'triplet-duration': {
      const events = sourceEvents(item).slice(0, 3);
      if (
        events.length !== 3 ||
        events.some(
          (e) =>
            e.duration.value !== 'eighth' ||
            e.duration.dots !== 0 ||
            e.duration.tuplet?.actual !== 3 ||
            e.duration.tuplet.normal !== 2,
        )
      )
        throw new RangeError('Drei Achtel einer 3:2-Triole erwartet');
      return quarters(events.reduce((n, e) => addFractions(n, durationValue(e.duration)), ZERO));
    }
    case 'tied-duration':
    case 'crossbar-duration': {
      const events = sourceEvents(item),
        start = events.findIndex((e) => e.kind === 'note');
      let total = ZERO;
      for (let i = start; i < events.length; i++) {
        const e = required(events[i]);
        if (e.kind !== 'note') throw new RangeError('Bindungskette enthält eine Pause');
        total = addFractions(total, durationValue(e.duration));
        if (!e.tie) return quarters(total);
      }
      throw new RangeError('Unvollständige Bindungskette');
    }
    case 'syncopation': {
      const tones = scoreTimeline(sourceScore(item), { bpm: 60 }).tones;
      return tones.some(
        (t) =>
          t.onsetSeconds % 1 !== 0 &&
          t.onsetSeconds + t.durationSeconds > Math.floor(t.onsetSeconds) + 1 + 1e-9,
      )
        ? 'boolean:yes'
        : 'boolean:no';
    }
    case 'interval-inversion': {
      const p = sourcePitches(item);
      if (p.length !== 2) throw new RangeError('Zwei Intervalltöne erwartet');
      return `interval:${formatInterval(invert(intervalBetween(required(p[0]), required(p[1]))))}`;
    }
    case 'interval-reduction': {
      const p = sourcePitches(item);
      if (p.length !== 2) throw new RangeError('Zwei Intervalltöne erwartet');
      const i = intervalBetween(required(p[0]), required(p[1]));
      return `interval:${formatInterval(simplify(i))}`;
    }
    case 'scale-pattern': {
      const p = sourcePitches(item);
      if (p.length !== 8) throw new RangeError('Acht Tonleitertöne erwartet');
      return `pattern:${p
        .slice(1)
        .map((v, i) => midi(v) - midi(required(p[i])))
        .join(',')}`;
    }
    case 'scale-degree': {
      if (source.kind !== 'score' || !source.focus) throw new RangeError('Bezugston fehlt');
      const p = sourcePitches(item).slice(0, 7),
        indices = p.flatMap((v, i) => (equals(v, required(source.focus)) ? [i + 1] : []));
      if (indices.length !== 1) throw new RangeError('Tonleiterstufe nicht eindeutig');
      return `degree:${String(required(indices[0]))}`;
    }
    case 'fifth-neighbour':
    case 'relative-key': {
      if (source.kind !== 'key') throw new RangeError('Tonartquelle fehlt');
      if (item.topic === 'fifth-neighbour' && source.direction !== 1 && source.direction !== -1)
        throw new RangeError('Quintenrichtung fehlt');
      const k =
        item.topic === 'relative-key'
          ? relativeKey(source.key)
          : keyFromFifths(keyFifths(source.key) + (source.direction ?? 0), source.key.mode);
      return `key:${k.mode}:${formatNoteName(k.tonic)}`;
    }
    case 'chord-member':
    case 'chord-root': {
      const pitches = sourcePitches(item),
        matches = identifyChord(pitches).filter((m) => !m.omitted.length);
      const value = required(matches[0]).chord;
      if (matches.length !== 1 || source.kind !== 'score')
        throw new RangeError('Eindeutiger Dreiklang erwartet');
      if (item.topic === 'chord-root') return `note:${formatNoteName(value.root)}`;
      const role = source.role;
      if (!role) throw new RangeError('Akkordtonrolle fehlt');
      const factor = role === 'root' ? 0 : role === 'third' ? 1 : 2;
      const name = required(chordPitches(chord(value.root, value.type, 0))[factor]);
      return `note:${formatNoteName(name)}`;
    }
    case 'diatonic-triad': {
      if (
        source.kind !== 'key' ||
        !Number.isInteger(source.degree) ||
        (source.degree ?? 0) < 1 ||
        (source.degree ?? 0) > 7
      )
        throw new RangeError('Tonart und Stufe 1–7 erwartet');
      const c = required(diatonicTriads(source.key)[(source.degree ?? 1) - 1]);
      return `triad:${c.quality}`;
    }
    case 'form-return': {
      const measures = sourceScore(item).staves[0]?.measures;
      if (measures?.length !== 3) throw new RangeError('Drei Formabschnitte erwartet');
      const pitches = measures.map((measure) =>
        measure.voices[0]?.events
          .flatMap(eventPitches)
          .map((pitch) => formatPitch(pitch))
          .join(','),
      );
      if (!pitches[0] || !pitches[1] || !pitches[2] || pitches[0] === pitches[1])
        throw new RangeError('Kontrastierende Anfangsabschnitte erwartet');
      return pitches[0] === pitches[2] ? 'form:aba' : 'form:abc';
    }
    case 'clarinet-transposition': {
      const pitches = sourcePitches(item);
      if (pitches.length !== 1) throw new RangeError('Ein notierter Ton erwartet');
      return written(transpose(required(pitches[0]), -1, -2));
    }
    case 'parallel-fifths': {
      const events = sourceEvents(item);
      if (
        events.length !== 2 ||
        events.some((event) => event.kind !== 'chord' || event.notes.length !== 2)
      )
        throw new RangeError('Zwei zweistimmige Akkorde erwartet');
      const first = required(events[0]);
      const second = required(events[1]);
      if (first.kind !== 'chord' || second.kind !== 'chord')
        throw new RangeError('Akkorde erwartet');
      const [lowA, highA] = first.notes.map((n) => n.pitch).sort((a, b) => midi(a) - midi(b));
      const [lowB, highB] = second.notes.map((n) => n.pitch).sort((a, b) => midi(a) - midi(b));
      if (!lowA || !highA || !lowB || !highB) throw new RangeError('Stimmen fehlen');
      const bothFifths = [intervalBetween(lowA, highA), intervalBetween(lowB, highB)].every(
        (interval) => interval.number === 5 && interval.quality === 'P',
      );
      const lowerMotion = Math.sign(midi(lowB) - midi(lowA));
      const upperMotion = Math.sign(midi(highB) - midi(highA));
      return bothFifths && lowerMotion !== 0 && lowerMotion === upperMotion
        ? 'boolean:yes'
        : 'boolean:no';
    }
    case 'figured-bass': {
      const events = sourceEvents(item);
      const first = events[0];
      if (events.length !== 1 || first?.kind !== 'chord' || first.notes.length !== 3)
        throw new RangeError('Dreiklang über einem Bass erwartet');
      const [bass, ...upper] = first.notes.map((n) => n.pitch).sort((a, b) => midi(a) - midi(b));
      if (!bass) throw new RangeError('Basston fehlt');
      const figures = upper
        .map((pitch) => intervalBetween(bass, pitch).number)
        .sort((a, b) => a - b);
      const result = figures.join('-');
      if (!['3-5', '3-6', '4-6'].includes(result))
        throw new RangeError('Dreiklanglage nicht unterstützt');
      return `figure:${result === '3-5' ? '5-3' : result === '3-6' ? '6-3' : '6-4'}`;
    }
    case 'clef-reading': {
      const pitches = sourcePitches(item);
      const clef = source.kind === 'score' ? source.score.staves[0]?.clef : undefined;
      if (pitches.length !== 1 || (clef !== 'alto' && clef !== 'tenor'))
        throw new RangeError('Ein Ton im Alt- oder Tenorschlüssel erwartet');
      return written(required(pitches[0]));
    }
    case 'period-context': {
      if (
        source.kind !== 'document' ||
        !Number.isInteger(source.year) ||
        source.year < 1000 ||
        source.year > 2026
      )
        throw new RangeError('Datiertes Lehrdossier erwartet');
      // Bewusst grobe europäische Orientierung; Aufgabenjahre liegen fern von Übergangsgrenzen.
      const period =
        source.year < 1400
          ? 'medieval'
          : source.year < 1600
            ? 'renaissance'
            : source.year < 1750
              ? 'baroque'
              : source.year < 1820
                ? 'classical'
                : source.year < 1900
                  ? 'romantic'
                  : 'since1900';
      return `period:${period}`;
    }
    case 'jazz-roots': {
      if (source.kind !== 'document' || !source.socialContext)
        throw new RangeError('Sozialer Quellenkontext fehlt');
      return `social:${source.socialContext}`;
    }
    case 'jazz-source':
    case 'popular-source': {
      if (source.kind !== 'document') throw new RangeError('Musikquelle erwartet');
      const kind =
        source.medium === 'recording'
          ? 'recorded-performance'
          : source.medium === 'programme'
            ? 'advertised-event'
            : source.medium === 'report'
              ? 'reported-view'
              : 'mediated-distribution';
      return `evidence:${kind}`;
    }
    case 'source-comparison': {
      if (source.kind !== 'document' || !Number.isInteger(source.secondYear) || !source.relation)
        throw new RangeError('Zwei datierte Quellen erwartet');
      return `comparison:${source.relation === 'work-recording' ? 'different-date-roles' : source.relation === 'advertised-performed' ? 'intention-performance' : source.year !== source.secondYear ? 'unresolved-conflict' : 'agreement-not-proof'}`;
    }
  }
}
export function contextVariantKey(item: ContextItem) {
  contextAnswer(item);
  const s = item.source;
  const shown =
    s.kind !== 'document'
      ? s
      : item.topic === 'period-context'
        ? { year: s.year, feature: s.feature }
        : item.topic === 'jazz-roots'
          ? { year: s.year, socialContext: s.socialContext }
          : item.topic === 'source-comparison'
            ? { year: s.year, secondYear: s.secondYear, relation: s.relation }
            : { year: s.year, medium: s.medium };
  return JSON.stringify([item.topic, shown]);
}
export function generateContext(params: ContextParams, rng: Rng): ContextItem {
  if (
    params.modes &&
    (!params.modes.length ||
      params.modes.some((m) => !['major', 'minor'].includes(m)) ||
      params.topics.some((t) => !['fifth-neighbour', 'relative-key', 'diatonic-triad'].includes(t)))
  )
    throw new RangeError('Modi gelten nur für Tonartkontexte');
  if (
    params.rootPosition !== undefined &&
    (typeof params.rootPosition !== 'boolean' || params.topics.some((t) => t !== 'chord-member'))
  )
    throw new RangeError('Grundstellung gilt nur für Akkordtonrollen');
  if (
    params.years &&
    (params.years.length < 2 ||
      params.topics.some((t) => t !== 'period-context') ||
      params.years.some(
        (n) => !(params.features ? PERIOD_YEARS : SINGLE_DOSSIER_YEARS).includes(n),
      ))
  )
    throw new RangeError('Jahresauswahl gilt nur für die sechs Perioden-Lehrdossiers');
  if (
    params.features !== undefined &&
    ((params.features as string) !== 'varied' || params.topics.some((t) => t !== 'period-context'))
  )
    throw new RangeError('Merkmalsauswahl gilt nur für die Perioden-Lehrdossiers');
  if (
    params.scaleModes &&
    (!params.scaleModes.length ||
      params.scaleModes.some((m) => !CHURCH_MODES.includes(m)) ||
      params.topics.some((t) => t !== 'mode-identify'))
  )
    throw new RangeError('Kirchentonarten gelten nur für die Modusbestimmung');
  if (
    params.sections &&
    (!params.sections.length ||
      params.sections.some((value) => !SONATA_SECTIONS.includes(value)) ||
      params.topics.some((t) => t !== 'sonata-section'))
  )
    throw new RangeError('Formabschnitte gelten nur für die Sonatenabschnitte');
  if (!params.topics.length || params.topics.some((t) => !CONTEXT_TOPICS.includes(t)))
    throw new RangeError('Ungültige Kontextparameter');
  const topic = rng.pick(params.topics);
  if (isAdvancedContextTopic(topic)) return generateAdvancedContext(topic, rng);
  if (isReworkContextTopic(topic)) {
    const item: ContextItem = {
      type: 'CONTEXT_CHOICE',
      topic,
      ...generateReworkContext(topic, rng),
    };
    contextAnswer(item);
    return item;
  }
  if (isLevelThreeContextTopic(topic)) {
    const generated = generateLevelThreeContext(
      topic,
      params.scaleModes ? { scaleModes: params.scaleModes } : {},
      rng,
    );
    const item: ContextItem = { type: 'CONTEXT_CHOICE', topic, ...generated };
    contextAnswer(item);
    return item;
  }
  if (isLevelFourContextTopic(topic)) {
    const generated = generateLevelFourContext(
      topic,
      params.sections ? { sections: params.sections } : {},
      rng,
    );
    const item: ContextItem = { type: 'CONTEXT_CHOICE', topic, ...generated };
    contextAnswer(item);
    return item;
  }
  let source: ContextSource, available: string[];
  const p = () => parsePitch(rng.pick(['C4', 'D4', 'E4', 'F4', 'G4', 'A4']));
  const fractionChoices = ['1/2', '1/1', '3/2', '2/1', '5/2', '3/1', '4/1'].map(
    (n) => `quarters:${n}`,
  );
  if (topic === 'form-return') {
    const motifs = [
      'C4/4 D4/4 E4/4 G4/4',
      'G4/4 F4/4 E4/4 D4/4',
      'E4/4 G4/4 A4/4 G4/4',
      'D4/4 F4/4 A4/4 F4/4',
    ];
    const first = rng.pick(motifs),
      second = rng.pick(motifs.filter((value) => value !== first)),
      third = rng.pick([first, ...motifs.filter((value) => value !== first && value !== second)]);
    source = { kind: 'score', score: parseScore(`treble | 4/4 | ${first} | ${second} | ${third}`) };
    available = ['form:aba', 'form:abc'];
  } else if (topic === 'clarinet-transposition') {
    const pitch = parsePitch(rng.pick(['C5', 'D5', 'E5', 'F5', 'G5']));
    source = { kind: 'score', score: singleStaffScore([[note(pitch, duration('whole'))]]) };
    available = [
      pitch,
      transpose(pitch, -1, -2),
      transpose(pitch, -1, -1),
      transpose(pitch, 1, 2),
    ].map(written);
  } else if (topic === 'parallel-fifths') {
    source = {
      kind: 'score',
      score: parseScore(
        rng.pick([
          'treble | 4/4 | (C4 G4)/2 (D4 A4)/2',
          'treble | 4/4 | (D4 A4)/2 (C4 G4)/2',
          'treble | 4/4 | (C4 G4)/2 (C4 A4)/2',
          'treble | 4/4 | (C4 G4)/2 (D4 G4)/2',
        ]),
      ),
    };
    available = ['boolean:yes', 'boolean:no'];
  } else if (topic === 'figured-bass') {
    source = {
      kind: 'score',
      score: parseScore(
        rng.pick([
          'bass | 4/4 | (C3 E3 G3)/1',
          'bass | 4/4 | (E3 G3 C4)/1',
          'bass | 4/4 | (G2 C3 E3)/1',
          'bass | 4/4 | (D3 F3 A3)/1',
          'bass | 4/4 | (F3 A3 D4)/1',
          'bass | 4/4 | (A2 D3 F3)/1',
        ]),
      ),
    };
    available = ['figure:5-3', 'figure:6-3', 'figure:6-4'];
  } else if (topic === 'clef-reading') {
    const clef = rng.pick(['alto', 'tenor'] as const);
    const pitch = rng.pick(['C4', 'D4', 'E4', 'F4', 'G4']);
    source = { kind: 'score', score: parseScore(`${clef} | 4/4 | ${pitch}/1`) };
    available = ['C4', 'D4', 'E4', 'F4', 'G4'].map((value) => written(parsePitch(value)));
  } else if (topic === 'accidental-scope') {
    const pitch = { ...p(), alter: rng.pick([-1, 1]) },
      mode = rng.pick(['same', 'reset', 'cancel', 'octave']);
    const target =
      mode === 'same' ? pitch : { ...pitch, alter: 0, ...(mode === 'octave' ? { octave: 5 } : {}) };
    const score =
      mode === 'reset'
        ? singleStaffScore([[note(pitch, duration('whole'))], [note(target, duration('whole'))]])
        : singleStaffScore([[note(pitch, duration('half')), note(target, duration('half'))]]);
    source = { kind: 'score', score, target: 1 };
    available = [-1, 0, 1].map((alter) => written({ ...target, alter }));
  } else if (topic === 'signature-note') {
    // In drei von fünf Fällen wirkt die Vorzeichnung; sonst wäre der Stammton fast immer richtig.
    const affected = rng.int(1, 5) <= 3;
    const { signature, position } = rng.pick(
      [-2, -1, 0, 1, 2].flatMap((fifths) => {
        const signature = keyFromFifths(fifths);
        return ['E4', 'F4', 'G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F5']
          .map((name) => ({ signature, position: parsePitch(name) }))
          .filter(
            ({ position }) => (signatureAlter(signature, position.letter) !== 0) === affected,
          );
      }),
    );
    const pitch = { ...position, alter: signatureAlter(signature, position.letter) };
    source = {
      kind: 'score',
      score: singleStaffScore([[note(pitch, duration('whole'))]], {
        keySignature: keySignature(signature),
      }),
    };
    available = [-1, 0, 1].map((alter) => written({ ...position, alter }));
  } else if (topic === 'enharmonic-spelling') {
    const pitch = parsePitch(
      rng.pick(['C#4', 'D#4', 'F#4', 'G#4', 'A#4', 'Bb4', 'Db4', 'E#4', 'B#3']),
    );
    const pool = pitchPool({ minMidi: 59, maxMidi: 74 }, 1),
      equivalent = rng.pick(pool.filter((v) => midi(v) === midi(pitch) && !equals(v, pitch)));
    source = { kind: 'score', score: singleStaffScore([[note(pitch, duration('whole'))]]) };
    available = options(
      written(equivalent),
      pool.filter((v) => midi(v) !== midi(pitch)).map(written),
      rng,
    );
  } else if (topic === 'dotted-duration') {
    const choice = rng.pick(['eighth', 'quarter', 'half'] as const),
      value = duration(choice, 1),
      filler =
        choice === 'half'
          ? [rest(duration('quarter'))]
          : params.rhythmNotation === 'visible-beats'
            ? choice === 'quarter'
              ? [rest(duration('eighth')), rest(duration('half'))]
              : [rest(duration('sixteenth')), rest(duration('quarter')), rest(duration('half'))]
            : choice === 'quarter'
              ? [rest(duration('quarter')), rest(duration('quarter', 1))]
              : [rest(duration('sixteenth')), rest(duration('half', 1))];
    source = { kind: 'score', score: singleStaffScore([[note(p(), value), ...filler]]) };
    available = fractionChoices;
  } else if (topic === 'tied-duration' || topic === 'crossbar-duration') {
    const name = formatPitch(p());
    source = {
      kind: 'score',
      score: parseScore(
        rng.pick(
          topic === 'crossbar-duration'
            ? [
                `treble | 4/4 | r/2 r/4 ${name}/4~ | ${name}/4 ${params.rhythmNotation ? 'r/4 r/2' : 'r/2 r/4'}`,
                `treble | 4/4 | r/2 r/4 ${name}/4~ | ${name}/2 r/2`,
                `treble | 4/4 | r/2 r/4 ${name}/4~ | ${name}/2. r/4`,
              ]
            : [
                `treble | 4/4 | ${name}/4~ ${name}/4 r/2`,
                `treble | 4/4 | ${name}/8~ ${name}/4 ${params.rhythmNotation ? 'r/8 r/2' : 'r/4 r/4.'}`,
                `treble | 4/4 | r/2 r/4 ${name}/4~ | ${name}/2 r/2`,
              ],
        ),
      ),
    };
    available = fractionChoices;
  } else if (topic === 'syncopation') {
    if (params.rhythmNotation === 'visible-beats') {
      const pattern = rng.pick([
        'r/8 X/8~ X/4 X/2',
        'X/4 r/8 X/8~ X/4 X/4',
        'X/2 r/8 X/8~ X/4',
        'X/8 X/4 X/8 X/2',
        'X/4 X/4 X/2',
        'X/8 X/8 X/4 X/2',
        'X/4. X/8 X/2',
        'X/4 r/8 X/8 X/2',
        'X/4~ X/4 X/2',
      ]);
      source = {
        kind: 'score',
        score: parseScore(`treble | 4/4 | ${pattern.replaceAll('X', formatPitch(p()))}`),
        explainSyncopation: true,
      };
    } else {
      source = {
        kind: 'score',
        score: parseScore(
          rng.pick([
            'treble | 4/4 | r/8 C4/8~ C4/4 C4/2',
            'treble | 4/4 | C4/4 C4/4 C4/2',
            'treble | 4/4 | C4/8 C4/8 C4/4 C4/2',
          ]),
        ),
      };
    }
    available = ['boolean:yes', 'boolean:no'];
  } else if (topic === 'triplet-duration') {
    const pitch = p();
    source = {
      kind: 'score',
      score: singleStaffScore([
        [
          ...Array.from({ length: 3 }, () =>
            note(pitch, duration('eighth', 0, { actual: 3, normal: 2 })),
          ),
          note(pitch, duration('half', 1)),
        ],
      ]),
    };
    available = fractionChoices;
  } else if (topic === 'interval-inversion' || topic === 'interval-reduction') {
    const start = parsePitch('C4'),
      i = parseInterval(
        rng.pick(
          topic === 'interval-inversion'
            ? simpleIntervals
            : ['M9', 'm9', 'M10', 'm10', 'P11', 'P12', 'M13', 'm13', 'M14', 'm14', 'P15'],
        ),
      );
    source = {
      kind: 'score',
      score: singleStaffScore([
        [note(start, duration('half')), note(transposeBy(start, i), duration('half'))],
      ]),
    };
    available = simpleIntervals.map((v) => `interval:${v}`);
  } else if (topic === 'scale-pattern' || topic === 'scale-degree') {
    const key = keyFromFifths(rng.int(-3, 3)),
      pitches = buildScale({ ...key.tonic, octave: 4 }, 'major', { includeOctave: true }),
      events = pitches.map((v) => note(v, duration('quarter')));
    source = {
      kind: 'score',
      score: singleStaffScore([events.slice(0, 4), events.slice(4)]),
      ...(topic === 'scale-degree' ? { focus: rng.pick(pitches.slice(0, 7)) } : {}),
    };
    available =
      topic === 'scale-degree'
        ? Array.from({ length: 7 }, (_, i) => `degree:${String(i + 1)}`)
        : ['2,2,1,2,2,2,1', '2,1,2,2,1,2,2', '2,2,2,1,2,2,1', '1,2,2,2,1,2,2'].map(
            (s) => `pattern:${s}`,
          );
  } else if (
    topic === 'fifth-neighbour' ||
    topic === 'relative-key' ||
    topic === 'diatonic-triad'
  ) {
    const key = keyFromFifths(
      rng.int(topic === 'fifth-neighbour' ? -2 : -3, topic === 'fifth-neighbour' ? 2 : 3),
      rng.pick(params.modes ?? ['major', 'minor']),
    );
    source = {
      kind: 'key',
      key,
      ...(topic === 'fifth-neighbour' ? { direction: rng.pick([1, -1] as const) } : {}),
      ...(topic === 'diatonic-triad' ? { degree: rng.int(1, 7) } : {}),
    };
    available =
      topic === 'diatonic-triad'
        ? ['major', 'minor', 'diminished', 'augmented'].map((t) => `triad:${t}`)
        : Array.from({ length: 7 }, (_, i) =>
            keyFromFifths(
              i - 3,
              topic === 'relative-key' ? (key.mode === 'major' ? 'minor' : 'major') : key.mode,
            ),
          ).map((k) => `key:${k.mode}:${formatNoteName(k.tonic)}`);
  } else if (topic === 'chord-member' || topic === 'chord-root') {
    const value = chord(
      p(),
      rng.pick(['major', 'minor', 'diminished', 'augmented']),
      topic === 'chord-member' && params.rootPosition ? 0 : rng.pick([0, 1, 2]),
    );
    const pitches = chordPitches(value, { octave: 4 });
    source = {
      kind: 'score',
      score: parseScore(`treble | 4/4 | (${pitches.map((p) => formatPitch(p)).join(' ')})/1`),
      ...(topic === 'chord-member' ? { role: rng.pick(['root', 'third', 'fifth'] as const) } : {}),
      ...(topic === 'chord-member' && params.rootPosition ? { rootPosition: true as const } : {}),
    };
    available = pitches.map((v) => `note:${formatNoteName(v)}`);
  } else {
    const year = rng.pick(
        topic === 'period-context'
          ? (params.years ?? (params.features ? PERIOD_YEARS : SINGLE_DOSSIER_YEARS))
          : [1917, 1923, 1936, 1965, 1980, 2018],
      ),
      features = [
        'monophony',
        'imitation',
        'continuo',
        'phrases',
        'chromaticism',
        'electronics',
      ] as const;
    source = {
      kind: 'document',
      year,
      feature:
        topic === 'period-context' && params.features
          ? rng.pick(
              required(
                PERIOD_DOSSIERS.find((entry) => (entry.years as readonly number[]).includes(year)),
              ).features,
            )
          : required(features[Math.max(0, SINGLE_DOSSIER_YEARS.indexOf(year))]),
      ...(topic === 'jazz-roots'
        ? { socialContext: rng.pick(['neighbourhood', 'migration', 'recording-business'] as const) }
        : {}),
      medium: rng.pick(
        topic === 'period-context'
          ? (['report'] as const)
          : topic === 'jazz-source' || year < 1920
            ? (['recording', 'programme', 'report'] as const)
            : year < 2000
              ? (['recording', 'programme', 'report', 'broadcast'] as const)
              : (['recording', 'programme', 'report', 'broadcast', 'stream'] as const),
      ),
      ...(topic === 'source-comparison'
        ? {
            // Zeitnahe Lehrfälle: gleiche Angabe oder höchstens zwei Jahre Abstand (M5-K4 G-2).
            secondYear: year + rng.pick([0, 1, 2]),
            relation: rng.pick(['same-event', 'work-recording', 'advertised-performed'] as const),
          }
        : {}),
    };
    available =
      topic === 'period-context'
        ? ['medieval', 'renaissance', 'baroque', 'classical', 'romantic', 'since1900'].map(
            (s) => `period:${s}`,
          )
        : topic === 'jazz-roots'
          ? ['neighbourhood', 'migration', 'recording-business'].map((s) => `social:${s}`)
          : topic === 'source-comparison'
            ? [
                'different-date-roles',
                'intention-performance',
                'unresolved-conflict',
                'agreement-not-proof',
              ].map((s) => `comparison:${s}`)
            : [
                'recorded-performance',
                'advertised-event',
                'reported-view',
                'mediated-distribution',
                'invented-origin',
                'universal-style',
              ].map((s) => `evidence:${s}`);
  }
  const item: ContextItem = { type: 'CONTEXT_CHOICE', topic, source, choices: available };
  const answer = contextAnswer(item);
  return { ...item, choices: options(answer, available, rng) };
}
