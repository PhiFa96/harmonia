import { SPACE } from '@harmonia/ui';
import type { ReactNode, Ref } from 'react';
import type { ViewInstance } from 'react-native';
import { StyleSheet, View } from 'react-native';

import { Arrive } from './arrive';
import { QuestionBubble } from './speech-bubble';
import type { TutorAnswerCardProps } from './tutor-answer';
import { TutorAnswerCard } from './tutor-answer';

export interface TutorExchangeProps extends Omit<TutorAnswerCardProps, 'answer'> {
  readonly ref?: Ref<ViewInstance> | undefined;
  /** `null`, wenn die Frage auf einer noch nicht geladenen Seite steht */
  readonly question: string | null;
  /** `null`, wenn es zu dieser Frage keine Antwort gibt */
  readonly answer: TutorAnswerCardProps['answer'] | null;
  /** Gerade gestellt: Die Frage kommt von rechts herein, die Antwort von links. */
  readonly arriving?: boolean;
  /** Steht darunter, z. B. warum die Antwort fehlt */
  readonly children?: ReactNode;
}

/** Eine Frage und die Antwort darauf */
export function TutorExchange({
  ref,
  question,
  answer,
  arriving = false,
  children,
  ...card
}: TutorExchangeProps) {
  return (
    <View {...(ref === undefined ? {} : { ref })} style={styles.exchange}>
      {question === null ? null : <QuestionBubble arriving={arriving}>{question}</QuestionBubble>}
      {answer === null ? null : (
        <Arrive from={arriving ? 'left' : null}>
          <TutorAnswerCard {...card} answer={answer} />
        </Arrive>
      )}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  exchange: { gap: SPACE.m },
});
