// Notenlinien als Hintergrund: das Leitmotiv auf violetten Flächen (Abschnittskopf, Premium, Startbild).

import type { ColorValue, StyleProp, ViewStyle } from 'react-native';
import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import type { Wave } from '../ribbon.ts';
import { staffPath } from '../ribbon.ts';
import { useUiTheme } from './theme.tsx';

export interface StaffRibbonProps {
  /** Fläche, über die das Band läuft (pt) */
  readonly width: number;
  readonly height: number;
  /** Abstand der Notenlinien (pt). Standard: 10 */
  readonly gap?: number;
  readonly color?: ColorValue;
  /** Deckkraft der Linien. Standard: 0,3 */
  readonly opacity?: number;
  /** Welle; Standard: eine sanfte Kurve über die ganze Breite */
  readonly wave?: Wave;
  readonly style?: StyleProp<ViewStyle>;
}

export function StaffRibbon({
  width,
  height,
  gap = 10,
  color,
  opacity = 0.3,
  wave = { axis: 'x', center: height / 2, amplitude: height / 7, length: width * 1.3, phase: 0.5 },
  style,
}: StaffRibbonProps) {
  const { colors } = useUiTheme();
  if (width <= 0 || height <= 0) return null;
  const end = wave.axis === 'x' ? width : height;
  return (
    <View aria-hidden pointerEvents="none" style={[StyleSheet.absoluteFill, style]}>
      <Svg width={width} height={height}>
        <Path
          d={staffPath(wave, -3 * gap, end + 3 * gap, gap)}
          stroke={color ?? colors.onHero}
          strokeOpacity={opacity}
          strokeWidth={Math.max(1.2, gap / 8)}
          fill="none"
        />
      </Svg>
    </View>
  );
}
