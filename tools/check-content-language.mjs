import { textKeys } from '../packages/content/src/catalogue.ts';
import { COLLECTIONS } from '../packages/content/src/catalogue-schema.ts';
import { APP_LOCALES, createContentI18n } from '../packages/i18n/src/index.ts';

// These abbreviations contain full stops that do not end a sentence.
const abbreviation = /\b(?:z\.\s*B\.|d\.\s*h\.|bzw\.|usw\.|e\.g\.|i\.e\.)/giu;
const sentenceStart = /[.!?][“”’»«"')\]]*\s+[„‚“‘»«"'([]*(?=\p{Ll})/gu;
const lowerCaseStart = /^[\s„‚“‘»«"'([]*\p{Ll}/u;
const lowerCaseTitle = /^\s*\p{Ll}/u;
// Helmholtz pitch notation and German minor keys preserve the case of the note name.
const notation =
  /^(?:[a-h](?:is|es)?(?:[¹²³⁴₁₂₃₄]|(?=[–,/]|\s*=|\s+(?:und|and)\s+[a-h]\b))|[a-h]-(?=Moll|,)|b-Vorzeichen)/u;
const germanOrdinal = /\b(\d+)\.(?=\s+und\s+\d+\.\s+Jahrhundert)/gu;
const vowelAfterA = /\ba\s+([aeiou][a-z-]*)/gi;

// These spellings start with a consonant sound, /w/ or /j/.
const consonantSound = /^(?:one(?:-|$)|unison|units?|uniform|unique|universal|use(?:ful|d)?)\b/i;
// A is also a pitch or the label of a musical section. ii is read as “two”.
const musicalLabel = /^(?:A (?:and|as|at|exactly|in|is|occupies)|a (?:and|ii))$/;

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
      if (locale === 'de') continue;
      for (const [phrase, word] of value.matchAll(vowelAfterA))
        if (!consonantSound.test(word) && !musicalLabel.test(phrase))
          problems.push(`${locale} ${key}: unpassender Artikel in „${phrase}“`);
    }
  }
  return problems;
}
