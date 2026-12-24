import { AppText, MusicText } from '@harmonia/ui/native';

/**
 * Satzende im Aufgabentext. Ein Punkt zählt nur nach einem Wort aus mindestens drei Buchstaben, damit
 * „5. Linie“ und „z. B. Musik“ zusammenbleiben.
 */
const SENTENCE_END = /(?<=[?!]|\p{L}{3}\.)\s+(?=[\p{Lu}\d„“"»])/u;

/** Trennt die eigentliche Frage von den Sätzen davor und danach. */
export function splitPrompt(prompt: string): {
  readonly before: string;
  readonly question: string;
  readonly after: string;
} {
  const sentences = prompt.split(SENTENCE_END);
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
