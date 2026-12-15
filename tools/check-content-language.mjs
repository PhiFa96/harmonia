import { textKeys } from '../packages/content/src/catalogue.ts';
import { COLLECTIONS } from '../packages/content/src/catalogue-schema.ts';
import { APP_LOCALES, createContentI18n, RESOURCES } from '../packages/i18n/src/index.ts';

// These abbreviations contain full stops that do not end a sentence.
const abbreviation = /\b(?:z\.\s*B\.|d\.\s*h\.|bzw\.|usw\.|e\.g\.|i\.e\.)/giu;
const sentenceStart = /[.!?][“”’»«"')\]]*\s+[„‚“‘»«"'([]*(?=\p{Ll})/gu;
const lowerCaseStart = /^[\s„‚“‘»«"'([]*\p{Ll}/u;
const lowerCaseTitle = /^\s*\p{Ll}/u;
// Helmholtz pitch notation and German minor keys preserve the case of the note name.
const notation =
  /^(?:[a-h](?:is|es)?(?:[¹²³⁴₁₂₃₄]|(?=[–,/]|\s*=|\s+(?:und|and)\s+[a-h]\b))|[a-h]-(?=Moll|,)|b-Vorzeichen)/u;
const germanOrdinal = /\b(\d+)\.(?=\s+und\s+\d+\.\s+Jahrhundert)/gu;
const consonantAfterAn = /\ban\s+([a-z][a-z-]*)/gi;
const vowelAfterA = /\ba\s+([aeiou][a-z-]*)/gi;

// These spellings start with a consonant sound, /w/ or /j/.
const consonantSound = /^(?:one(?:-|$)|unison|units?|uniform|unique|universal|use(?:ful|d)?)\b/i;
// A is also a pitch or the label of a musical section. ii is read as “two”.
const musicalLabel = /^(?:A (?:and|as|at|exactly|in|is|occupies)|a (?:and|ii))$/;

const silentH = /^(?:heiress|heir|hour|honest|honou?r)(?:\b|s|ly|ed|ing|able)/iu;
const americanNoteValue =
  /\b(?:(?:quarter|eighth|half)[ -]notes?|quarter(?=\s+plus\s+quaver)|sixteenths?(?![- ](?:centur|length|of\b))|dotted[ -](?:half|quarter|eighth)(?!-step))\b/giu;
const americanMetre = /\bmeter\b/giu;
// M5-K4: britische Schreibweisen in en-US (S-5), Substantiv „practise“ und Notenwert-Ersetzung
// außerhalb von Notenwerten in en-GB (S-1, G-3), englisches „task“ in deutschen Lerntexten (C-4).
// M5-K6 H-11/H-13: „cancelled“ und „towards/upwards/downwards“ sind britisch üblicher.
const britishSpelling =
  /\b(?:neighbour\w*|colour\w*|favour\w*|honour\w*|behaviour\w*|labour\w*|programmes?|practis\w*|centres?|theatres?|travell\w*|(?:organis|recognis|realis)(?:e|ed|es|ing|ations?|able)|emphasis(?:e|ed|es|ing)|cancell(?:ed|ing)|towards|upwards|downwards)\b/giu;
const practiseNoun = /\b(?:musical|performance|daily|common|the|a|in|of)\s+practise\b/giu;
const quaverPitch = /\bquaver\s+(?:pitch|note of the scale|degree)\b/giu;
const germanTask = /\b\p{L}*[Tt]asks?\b/gu;

export function americanSpellingProblems(value) {
  return [...value.matchAll(britishSpelling)].map(([word]) => `britische Schreibung „${word}“`);
}
export function britishNounProblems(value) {
  return [...value.matchAll(practiseNoun), ...value.matchAll(quaverPitch)].map(
    ([phrase]) => `Ersetzungsfehler „${phrase}“`,
  );
}
export function germanTaskProblems(value) {
  return [...value.matchAll(germanTask)].map(([word]) => `englisches Wort „${word}“`);
}

export function britishMusicProblems(value) {
  const problems = [];
  const prose = value.replace(/\{\{[^}]+\}\}/gu, ' ');
  for (const [phrase, word] of prose.matchAll(consonantAfterAn))
    if (
      word.length > 1 &&
      (consonantSound.test(word) || (!/^[aeiou]/iu.test(word) && !silentH.test(word)))
    )
      problems.push(`unpassender Artikel in „${phrase}“`);
  for (const [phrase] of prose.matchAll(americanNoteValue))
    problems.push(`US-Notenwert „${phrase}“`);
  for (const [phrase] of prose.matchAll(americanMetre)) problems.push(`US-Schreibung „${phrase}“`);
  return problems;
}

export function checkContentLanguage(catalogue, messages) {
  const titles = new Set(
    COLLECTIONS.flatMap((kind) =>
      catalogue[kind].flatMap((record) => [
        record.titleKey,
        ...(record.sections?.map((section) => section.headingKey) ?? []),
      ]),
    ),
  );
  const problems = [];
  const keys = textKeys(catalogue);
  for (const locale of APP_LOCALES) {
    const i18n = createContentI18n(locale, messages);
    for (const key of keys) {
      const value = i18n.t(key);
      const title = titles.has(key);
      if (title ? lowerCaseTitle.test(value) : lowerCaseStart.test(value) && !notation.test(value))
        problems.push(`${locale} ${key}: ${title ? 'Titel' : 'Text'} beginnt klein`);
      const sentences = value.replace(abbreviation, '').replace(germanOrdinal, '$1');
      for (const match of sentences.matchAll(sentenceStart)) {
        const start = sentences.slice(match.index + match[0].length);
        if (!notation.test(start))
          problems.push(`${locale} ${key}: Satz beginnt klein mit „${start.match(/^\S+/u)[0]}“`);
      }
      if (locale === 'en-GB')
        problems.push(
          ...[...britishMusicProblems(value), ...britishNounProblems(value)].map(
            (problem) => `${locale} ${key}: ${problem}`,
          ),
        );
      if (locale === 'en-US')
        problems.push(
          ...americanSpellingProblems(value).map((problem) => `${locale} ${key}: ${problem}`),
        );
      if (locale === 'de')
        problems.push(
          ...germanTaskProblems(value).map((problem) => `${locale} ${key}: ${problem}`),
        );
      if (locale === 'de') continue;
      for (const [phrase, word] of value.matchAll(vowelAfterA))
        if (!consonantSound.test(word) && !musicalLabel.test(phrase))
          problems.push(`${locale} ${key}: unpassender Artikel in „${phrase}“`);
    }
  }
  const british = createContentI18n('en-GB', messages);
  for (const key of Object.keys(RESOURCES['en-GB'].translation.exercise)) {
    const path = `exercise.${key}`;
    const value = british.t(path);
    problems.push(
      ...[...britishMusicProblems(value), ...britishNounProblems(value)].map(
        (problem) => `en-GB ${path}: ${problem}`,
      ),
    );
  }
  const american = createContentI18n('en-US', messages);
  const german = createContentI18n('de', messages);
  for (const key of Object.keys(RESOURCES['en-US'].translation.exercise)) {
    const path = `exercise.${key}`;
    problems.push(
      ...americanSpellingProblems(american.t(path)).map((problem) => `en-US ${path}: ${problem}`),
      ...germanTaskProblems(german.t(path)).map((problem) => `de ${path}: ${problem}`),
    );
  }
  return problems;
}
