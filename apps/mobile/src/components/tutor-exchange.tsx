import { RADIUS, SPACE } from '@harmonia/ui';
import { MusicText, useUiTheme } from '@harmonia/ui/native';
import type { ReactNode, Ref } from 'react';
import { useTranslation } from 'react-i18next';
import type { ViewInstance } from 'react-native';
import { StyleSheet, View } from 'react-native';

import { Arrive } from './arrive';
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
  const { t } = useTranslation();
  const { colors } = useUiTheme();
  return (
    <View {...(ref === undefined ? {} : { ref })} style={styles.exchange}>
      {question === null ? null : (
        <Arrive from={arriving ? 'right' : null} style={styles.question}>
          <View
            role="group"
            aria-label={t('tutor.you')}
            style={[styles.bubble, { backgroundColor: colors.primarySoft }]}
          >
            <MusicText selectable>{question}</MusicText>
          </View>
        </Arrive>
      )}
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
  question: { flexDirection: 'row', justifyContent: 'flex-end' },
  bubble: {
    maxWidth: '88%',
    paddingHorizontal: SPACE.l,
    paddingVertical: SPACE.m,
    borderRadius: RADIUS.card,
    borderTopRightRadius: RADIUS.mark,
  },
});
