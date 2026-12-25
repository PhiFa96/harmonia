import { RADIUS, SPACE } from '@harmonia/ui';
import { MusicText, useUiTheme } from '@harmonia/ui/native';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { Arrive } from './arrive';

/** Eigene Frage in einem Gespräch, rechts wie in einem Nachrichtenverlauf */
export function QuestionBubble({
  children,
  arriving = false,
}: {
  readonly children: string;
  /** Gerade gestellt: Die Frage kommt von rechts herein. */
  readonly arriving?: boolean;
}) {
  const { t } = useTranslation();
  const { colors } = useUiTheme();
  return (
    <Arrive from={arriving ? 'right' : null} style={styles.own}>
      <View
        role="group"
        aria-label={t('tutor.you')}
        style={[styles.bubble, styles.fromRight, { backgroundColor: colors.primarySoft }]}
      >
        <MusicText selectable>{children}</MusicText>
      </View>
    </Arrive>
  );
}

/** Antwort der anderen Person, von links */
export function ReplyBubble({
  name,
  children,
  testID,
}: {
  /** Wer spricht, für den Screenreader */
  readonly name: string;
  readonly children: string;
  readonly testID?: string;
}) {
  const { colors, cardShadow } = useUiTheme();
  return (
    <Arrive from="left" style={styles.other}>
      <View
        role="group"
        aria-label={name}
        style={[
          styles.bubble,
          styles.fromLeft,
          { backgroundColor: colors.surface },
          cardShadow ? { boxShadow: cardShadow } : { borderWidth: 1, borderColor: colors.border },
        ]}
      >
        <MusicText selectable testID={testID}>
          {children}
        </MusicText>
      </View>
    </Arrive>
  );
}

const styles = StyleSheet.create({
  own: { flexDirection: 'row', justifyContent: 'flex-end' },
  other: { flexDirection: 'row' },
  bubble: {
    maxWidth: '88%',
    paddingHorizontal: SPACE.l,
    paddingVertical: SPACE.m,
    borderRadius: RADIUS.card,
  },
  fromRight: { borderTopRightRadius: RADIUS.mark },
  fromLeft: { borderTopLeftRadius: RADIUS.mark },
});
