import { SPACE } from '@harmonia/ui';
import { AppText } from '@harmonia/ui/native';
import { StyleSheet, View } from 'react-native';

/** Angaben zum Prüfen: über jedem Wert steht klein, was er bedeutet. */
export function SummaryRows({
  rows,
}: {
  readonly rows: readonly (readonly [label: string, value: string])[];
}) {
  return (
    <View style={styles.rows}>
      {rows
        .filter(([, value]) => value)
        .map(([label, value]) => (
          <View key={label}>
            <AppText variant="footnote" tone="muted">
              {label}
            </AppText>
            <AppText>{value}</AppText>
          </View>
        ))}
    </View>
  );
}

const styles = StyleSheet.create({ rows: { gap: SPACE.m } });
