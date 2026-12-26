import { LAYOUT, SPACE } from '@harmonia/ui';
import { AppText } from '@harmonia/ui/native';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { ScoreScroll } from './score-scroll';

/** So viel kleiner als `min` darf ein Bild werden, wenn es dadurch ganz zu sehen ist. */
const LEEWAY = 0.9;

interface Props {
  /** Breite des Notenbilds samt Rand in Notenlinienabständen */
  readonly width: number;
  /** Kleinster gut lesbarer Notenlinienabstand; braucht das Bild mehr Platz, lässt es sich schieben. */
  readonly min?: number;
  readonly max?: number;
  /** Erscheint unter dem Bild, wenn es sich schieben lässt. */
  readonly hint?: string;
  readonly testID?: string;
  /** Klingende Stelle in Notenlinienabständen; ein zu breites Bild schiebt sich mit ihr mit. */
  readonly focus?: number | undefined;
  readonly children: (staffSpace: number) => ReactNode;
}

/** Zeigt ein Notenbild möglichst ganz: Es wird so weit verkleinert, dass es in seine Karte passt. */
export function ScoreFit({ width, min = 7, max = 14, hint, testID, focus, children }: Props) {
  const window = useWindowDimensions();
  const [measured, setMeasured] = useState(0);
  // Bis zur ersten Messung zählt die Breite einer Karte auf dieser Seite, damit nichts springt.
  const available =
    measured ||
    Math.min(window.width - 2 * LAYOUT.screenPadding, LAYOUT.maxContentWidth) - 2 * SPACE.s;
  const fit = (available - 1) / width;
  const staffSpace = fit < min * LEEWAY ? min : Math.min(max, fit);
  return (
    <View
      onLayout={(event) => {
        setMeasured(event.nativeEvent.layout.width);
      }}
    >
      <ScoreScroll
        contentContainerStyle={styles.score}
        {...(testID ? { testID } : {})}
        {...(hint === undefined ? {} : { label: hint })}
        focus={focus === undefined ? undefined : focus * staffSpace}
      >
        {children(staffSpace)}
      </ScoreScroll>
      {hint !== undefined && width * staffSpace > available ? (
        <AppText variant="footnote" tone="muted" style={styles.hint}>
          {hint}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  score: { flexGrow: 0, justifyContent: 'center', minWidth: '100%' },
  hint: { textAlign: 'center' },
});
