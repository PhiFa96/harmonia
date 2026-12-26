import type { TutorAnswer, TutorMessage } from '@harmonia/content';

export interface TutorExchangeData {
  /** `null`, wenn die Frage auf einer noch nicht geladenen Seite steht */
  readonly question: string | null;
  readonly answer: TutorAnswer | null;
  /** Kennung der gespeicherten Antwort, z. B. für eine Meldung */
  readonly answerId: number | null;
}

/** Ordnet gespeicherte Nachrichten zu Paaren aus Frage und Antwort. */
export function tutorExchanges(messages: readonly TutorMessage[]): readonly TutorExchangeData[] {
  const pairs: TutorExchangeData[] = [];
  for (const message of messages) {
    if (message.role === 'user') {
      pairs.push({ question: message.content.text, answer: null, answerId: null });
      continue;
    }
    const open = pairs.at(-1);
    const question = open?.answer === null ? open.question : null;
    if (open?.answer === null) pairs.pop();
    pairs.push({ question, answer: message.content, answerId: message.id });
  }
  return pairs;
}
