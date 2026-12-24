// Bühne: violette Fläche mit Verlauf und Notenlinien im Hintergrund. Für die wenigen Stellen, die
// auffallen sollen (Einrichtung, aktueller Abschnitt, Premium, geschaffte Lektion).

import type { ReactNode } from 'react';
import { useId, useState } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { Confetti } from './confetti.tsx';
import type { StaffRibbonProps } from './staff-ribbon.tsx';
import { StaffRibbon } from './staff-ribbon.tsx';
import { useUiTheme } from './theme.tsx';

export interface StageProps {
  /** Notenlinien im Hintergrund: Abstand, Deckkraft, Welle und Noten darauf. `null` lässt sie weg. */
  readonly ribbon?: Pick<StaffRibbonProps, 'gap' | 'opacity' | 'wave' | 'notes'> | null;
  /** Lässt beim Erscheinen einmal Noten fliegen (confetti.tsx) */
  readonly celebrate?: boolean;
  readonly children?: ReactNode;
  readonly style?: StyleProp<ViewStyle>;
  readonly testID?: string;
}

export function Stage({ ribbon = {}, celebrate = false, children, style, testID }: StageProps) {
  const { colors } = useUiTheme();
  const gradient = `stage${useId().replace(/\W/g, '')}`;
  const [size, setSize] = useState({ width: 0, height: 0 });
  return (
    <View
      {...(testID === undefined ? {} : { testID })}
      onLayout={(event) => {
        const { width, height } = event.nativeEvent.layout;
        setSize((current) =>
          current.width === width && current.height === height ? current : { width, height },
        );
      }}
      style={[styles.stage, { backgroundColor: colors.hero }, style]}
    >
      <View aria-hidden pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Svg width="100%" height="100%">
          <Defs>
            <LinearGradient id={gradient} x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor={colors.hero} />
              <Stop offset="1" stopColor={colors.heroDeep} />
            </LinearGradient>
          </Defs>
          <Rect width="100%" height="100%" fill={`url(#${gradient})`} />
        </Svg>
      </View>
      {ribbon ? <StaffRibbon width={size.width} height={size.height} {...ribbon} /> : null}
      {children}
      {celebrate ? <Confetti on="hero" width={size.width} height={size.height} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({ stage: { overflow: 'hidden' } });
