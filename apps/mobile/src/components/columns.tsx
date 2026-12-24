import { SPACE } from '@harmonia/ui';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { useWide } from './use-wide';

/** Zwei gleich breite Spalten auf breiten Bildschirmen, sonst untereinander in Lesereihenfolge. */
export function Columns({
  first,
  second,
}: {
  readonly first: ReactNode;
  readonly second: ReactNode;
}) {
  const wide = useWide();
  return (
    <View style={wide ? styles.wide : styles.narrow}>
      <View style={[styles.column, wide ? styles.half : null]}>{first}</View>
      <View style={[styles.column, wide ? styles.half : null]}>{second}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  narrow: { gap: SPACE.xl },
  wide: { flexDirection: 'row', alignItems: 'flex-start', gap: SPACE.xl },
  column: { gap: SPACE.xl },
  half: { flex: 1 },
});
