import { catalogue } from '../../packages/content/src/authoring.ts';
import { contentMessages } from '../../packages/i18n/src/authoring-content-messages.ts';
import { contentTranslator } from '../../packages/i18n/src/instance.ts';
import { glossaryResource } from '../../packages/i18n/src/glossary.ts';
import { KNOWLEDGE_LOCALES } from '../../packages/content/src/knowledge.ts';

// Glossary selections follow each article's attached skills. Locale-specific terms
// come from the glossary. All other topics are the catalogued skill titles.
const glossaryKeys = {
  'notation.l1.staff.article': ['staff', 'trebleClef', 'naturalNote'],
  'notation.l1.keyboard.article': [
    'keyboard',
    'pianoKey',
    'twoBlackKeys',
    'semitone',
    'sharp',
    'flat',
  ],
  'notation.l1.register.article': ['octaveRegister', 'ledgerLine', 'octave'],
  'rhythm.l1.pulse.article': ['pulse', 'tempo', 'beatGroup', 'beatsPerMinute', 'metronome'],
  'rhythm.l1.values.article': ['noteValue', 'rest', 'measure', 'barline'],
  'rhythm.l1.simple-meter.article': ['timeSignature', 'countIn', 'meter', 'beat'],
  'intervals.l1.size.article': ['interval', 'melodicStep', 'melodicLeap'],
  'intervals.l1.first-qualities.article': ['semitone', 'third', 'fourth', 'fifth', 'octave'],
  'aural.l1.pulse-rhythm.article': ['pulse', 'rhythm'],
  'aural.l1.pitch-intervals.article': ['pitch', 'third', 'fourth', 'fifth'],
  'history.l1.sources.article': ['soundSource', 'recording', 'scoreSource', 'occasion'],
  'history.l1.overview.article': ['genre', 'performingForces', 'observation'],
  'fundament.reading-and-listening.article': ['noteName', 'interval'],
  'notation.l2.clefs-registers.article': [
    'bassClef',
    'grandStaff',
    'helmholtzNotation',
    'scientificNotation',
  ],
  'notation.l2.spelling.article': ['accidental', 'enharmonic', 'sharp', 'flat', 'natural'],
  'rhythm.l2.dotted-tied.article': ['tie', 'noteValue', 'syncopation'],
  'rhythm.l2.subdivision.article': ['triplet', 'subdivision', 'meter'],
  'intervals.l2.qualities-build.article': ['intervalQuality', 'tritone', 'enharmonic'],
  'intervals.l2.inversion.article': ['interval', 'octave', 'inversion'],
  'scales.l2.major.article': ['major', 'wholeTone', 'semitone', 'tonic'],
  'scales.l2.minor.article': ['minor', 'scaleDegree'],
  'scales.l2.keys.article': ['keySignature', 'circleOfFifths', 'relativeKey'],
  'scales.l2.key-reading.article': ['keySignature', 'trebleClef'],
  'chords.l2.qualities.article': ['triad', 'third', 'major', 'minor'],
  'chords.l2.inversions.article': ['root', 'bassNote', 'inversion', 'rootPosition'],
  'aural.l2.rhythm-detail.article': ['tie', 'subdivision', 'pulse'],
  'aural.l2.melody.article': ['interval', 'major', 'minor', 'pitch'],
  'aural.l2.triads.article': ['triad', 'inversion', 'major', 'minor'],
  'history.l2.period-contexts.article': [
    'medieval',
    'renaissance',
    'baroque',
    'classicalPeriod',
    'romanticPeriod',
    'musicSince1900',
  ],
  'history.l2.jazz-pop-sources.article': [
    'jazz',
    'popularMusic',
    'migration',
    'broadcast',
    'stream',
  ],
  'harmony.l3.cadences.article': [
    'cadenceAuthentic',
    'cadencePlagal',
    'cadenceHalf',
    'cadenceDeceptive',
  ],
  'forms.l3.phrases.article': ['phrase', 'motif'],
  'history.l3.methods.article': [
    'sourceCriticism',
    'sourceInformation',
    'inference',
    'uncertainty',
  ],
  'satz.l4.figured-bass.article': ['continuo', 'bassNote'],
  'counterpoint.l5.imitation.article': ['imitation', 'polyphony'],
};

export function articleTopics(snapshot) {
  const skills = new Map(catalogue.skills.map(({ id, titleKey }) => [id, titleKey]));
  const articleMap = new Map(catalogue.knowledgeArticles.map((article) => [article.id, article]));
  return KNOWLEDGE_LOCALES.flatMap((locale) => {
    const translate = contentTranslator(locale, contentMessages);
    const glossary =
      locale === 'en-GB'
        ? { ...glossaryResource('en-US'), ...glossaryResource(locale) }
        : glossaryResource(locale);
    const unique = new Map(
      snapshot.chunks.filter((c) => c.locale === locale).map((c) => [c.articleId, c]),
    );
    return [...unique.values()].map(({ articleId, title, stage, skillIds }) => {
      const skillTerms = skillIds.map((id) => {
        const key = skills.get(id);
        if (!key) throw Error(`Missing skill ${id}`);
        return { id, key, text: translate(key) };
      });
      const glossaryTerms = (glossaryKeys[articleId] ?? []).map((key) => {
        if (!glossary[key]) throw Error(`Missing glossary term ${key}`);
        return { key, text: glossary[key] };
      });
      const terms = [...new Set([...skillTerms, ...glossaryTerms].map(({ text }) => text))];
      return {
        articleId,
        title,
        titleKey: articleMap.get(articleId).titleKey,
        stage,
        locale,
        skillTerms,
        glossaryTerms,
        terms,
      };
    });
  });
}
