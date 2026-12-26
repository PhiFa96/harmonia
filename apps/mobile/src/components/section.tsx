import { SPACE } from '@harmonia/ui';
import { AppText } from '@harmonia/ui/native';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

/** Abschnitt einer Seite: Überschrift und Inhalt dicht beieinander, Abstand nach außen macht die Seite. */
export function Section({
  title,
  children,
}: {
  readonly title: string;
  readonly children: ReactNode;
}) {
  return (
    <View style={styles.section}>
      <AppText variant="title3">{title}</AppText>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({ section: { gap: SPACE.m } });
