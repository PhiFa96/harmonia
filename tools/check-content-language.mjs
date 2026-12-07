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
          ...britishMusicProblems(value).map((problem) => `${locale} ${key}: ${problem}`),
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
    problems.push(...britishMusicProblems(value).map((problem) => `en-GB ${path}: ${problem}`));
  }
  return problems;
}
