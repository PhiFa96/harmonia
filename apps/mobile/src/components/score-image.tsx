import type { ReactNode } from 'react';
import { View } from 'react-native';

/** Notenbild als ein Bild mit Beschreibung; der Screenreader liest es nicht Zeichen für Zeichen vor. */
export function ScoreImage({
  label,
  children,
}: {
  readonly label: string;
  readonly children: ReactNode;
}) {
  return (
    <View accessible role="img" aria-label={label}>
      <View aria-hidden importantForAccessibility="no-hide-descendants">
        {children}
      </View>
    </View>
  );
}
