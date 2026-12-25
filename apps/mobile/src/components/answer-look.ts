import type { ColorTokens } from '@harmonia/ui';
import type { IconName } from '@harmonia/ui/native';

/** `rest` sind gesperrte Tasten und die übrigen Antworten nach der Wertung. */
export type AnswerState = 'open' | 'selected' | 'correct' | 'wrong' | 'rest';

export interface AnswerLook {
  readonly face: string;
  readonly line: string;
  readonly edge: string;
  readonly text: string;
  readonly icon?: IconName;
}

/** Ein Aussehen für alle Tasten, mit denen man antwortet: Auswahl, Töne, Vorzeichen, Begriffe. */
export function answerLook(state: AnswerState, c: ColorTokens): AnswerLook {
  switch (state) {
    case 'open':
      return { face: c.surface, line: c.surfaceEdge, edge: c.surfaceEdge, text: c.text };
    case 'selected':
      return {
        face: c.primarySoft,
        line: c.primary,
        edge: c.primary,
        text: c.primaryText,
        icon: 'target',
      };
    case 'correct':
      return {
        face: c.successSoft,
        line: c.success,
        edge: c.success,
        text: c.text,
        icon: 'check',
      };
    case 'wrong':
      return { face: c.dangerSoft, line: c.danger, edge: c.danger, text: c.text, icon: 'close' };
    case 'rest':
      return { face: c.background, line: c.border, edge: 'transparent', text: c.textMuted };
  }
}
