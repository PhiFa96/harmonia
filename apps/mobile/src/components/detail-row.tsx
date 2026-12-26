import { SPACE } from '@harmonia/ui';
import type { IconName } from '@harmonia/ui/native';
import { AppText, Icon, useUiTheme } from '@harmonia/ui/native';
import { StyleSheet, View } from 'react-native';

/** Eine Angabe mit Symbol, z. B. „9 Antworten ohne Hinweis richtig.“ */
export function DetailRow({
  icon,
  text,
  small = false,
}: {
  readonly icon: IconName;
  readonly text: string;
  /** Für lange Erklärungen am Rand einer Aufgabe */
  readonly small?: boolean;
}) {
  const { colors } = useUiTheme();
  return (
    <View style={styles.row}>
      <View aria-hidden>
        <Icon name={icon} size={small ? 20 : 24} color={colors.primary} />
      </View>
      <AppText variant={small ? 'small' : 'body'} style={styles.text}>
        {text}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: SPACE.m },
  text: { flex: 1 },
});
