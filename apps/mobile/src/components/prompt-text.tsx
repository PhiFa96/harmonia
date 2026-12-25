import { AppText, MusicText } from '@harmonia/ui/native';

// Ohne Lookbehind: Safari kennt es erst seit 16.4, und ein unbekannter Ausdruck hält die ganze Seite an.
const SENTENCE_END = /[.?!]\s+(?=[\p{Lu}\d„“"»])/gu;
/** „5. Linie“, „z. B.“ und „Nr. 2“ sind kein Satzende. */
const INSIDE_SENTENCE =
  /(?:(?:^|\s)\d+|\p{L}\.\s?\p{L}|(?:^|[\s(])(?:Nr|No|Op|op|ca|vs|St|Dr|bzw|usw|vgl))$/u;

function splitSentences(text: string): readonly string[] {
  const sentences: string[] = [];
  let start = 0;
  for (const match of text.matchAll(SENTENCE_END)) {
    const before = text.slice(start, match.index);
    const next = match.index + match[0].length;
    const abbreviation =
      match[0].startsWith('.') &&
      (INSIDE_SENTENCE.test(before) ||
        (/(?:^|[\s(])\p{L}$/u.test(before) && /^\p{L}\./u.test(text.slice(next))));
    if (abbreviation) continue;
    sentences.push(text.slice(start, match.index + 1));
    start = next;
  }
  return [...sentences, text.slice(start)];
}

/** Trennt die eigentliche Frage von den Sätzen davor und danach. */
export function splitPrompt(prompt: string): {
  readonly before: string;
  readonly question: string;
  readonly after: string;
} {
  const sentences = splitSentences(prompt);
  const asked = sentences.findIndex((sentence) => sentence.endsWith('?'));
  const index = Math.max(0, asked);
  return {
    before: sentences.slice(0, index).join(' '),
    question: sentences[index] ?? prompt,
    after: sentences.slice(index + 1).join(' '),
  };
}

/** Aufgabentext: Die Frage steht groß, Angaben und Erklärungen dazu in Textgröße in eigenen Zeilen. */
export function PromptText({ children }: { readonly children: string }) {
  const { before, question, after } = splitPrompt(children);
  if (!before && !after) return <MusicText variant="title2">{children}</MusicText>;
  return (
    <AppText role="heading" aria-label={children}>
      {before ? (
        <>
          <MusicText>{before}</MusicText>
          {'\n'}
        </>
      ) : null}
      <MusicText variant="title2" role="none">
        {question}
      </MusicText>
      {after ? (
        <>
          {'\n'}
          <MusicText>{after}</MusicText>
        </>
      ) : null}
    </AppText>
  );
}
