import { SPACE } from '@harmonia/ui';
import { AppText, Icon, useUiTheme } from '@harmonia/ui/native';
import { StyleSheet, View } from 'react-native';

/** Kurze Meldung innerhalb einer Eingabe. Auf der Bühne steht sie weiß auf Violett. */
export function ProblemLine({
  text,
  onStage = false,
}: {
  readonly text: string;
  readonly onStage?: boolean;
}) {
  const { colors } = useUiTheme();
  const color = onStage ? colors.onHero : colors.danger;
  return (
    <View style={styles.line}>
      <Icon name="alert" color={color} size={22} />
      <AppText variant="small" role="alert" style={[styles.text, { color }]}>
        {text}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  line: { flexDirection: 'row', gap: SPACE.s },
  text: { flex: 1 },
});
