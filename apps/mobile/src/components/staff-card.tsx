import { SPACE } from '@harmonia/ui';
import { AppText, Card } from '@harmonia/ui/native';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

interface Props {
  /** Stand der Eingabe; wird nach jeder Änderung vorgelesen. Entfällt nach der Wertung. */
  readonly status?: string | undefined;
  /** Der nächste Handgriff in einem Satz */
  readonly hint?: string | undefined;
  readonly children: ReactNode;
}

/** Karte mit dem Notenbild einer Eingabe; darunter steht, was schon gesetzt ist. */
export function StaffCard({ status, hint, children }: Props) {
  return (
    <Card padding={SPACE.s}>
      {children}
      {status === undefined ? null : (
        <View style={styles.text}>
          <AppText variant="small" aria-live="polite" style={styles.center}>
            {status}
          </AppText>
          {hint === undefined ? null : (
            <AppText variant="footnote" tone="muted" style={styles.center}>
              {hint}
            </AppText>
          )}
        </View>
      )}
    </Card>
  );
}

const styles = StyleSheet.create({
  text: { gap: 2, paddingHorizontal: SPACE.s, paddingBottom: SPACE.s },
  center: { textAlign: 'center' },
});
