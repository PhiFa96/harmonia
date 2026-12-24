// Notenlinien als Hintergrund: das Leitmotiv auf violetten Flächen (Abschnittskopf, Premium, Startbild).

import type { ColorValue, StyleProp, ViewStyle } from 'react-native';
import { StyleSheet, View } from 'react-native';
import Svg, { Ellipse, G, Path } from 'react-native-svg';

import type { Wave } from '../ribbon.ts';
import { ribbonPoint, staffOffset, staffPath } from '../ribbon.ts';
import { useUiTheme } from './theme.tsx';

/** Notenkopf mit Hals auf dem Band; reiner Schmuck ohne Tonhöhe zum Lesen */
export interface RibbonNote {
  /** Stelle in Laufrichtung als Anteil der Fläche (0 bis 1) */
  readonly at: number;
  /** Stufen über der untersten Linie: 0 unterste, 4 mittlere, 8 oberste Linie */
  readonly position: number;
  /** Hebt die Note gelb hervor */
  readonly accent?: boolean;
}

export interface StaffRibbonProps {
  /** Fläche, über die das Band läuft (pt) */
  readonly width: number;
  readonly height: number;
  /** Abstand der Notenlinien (pt). Standard: 10 */
  readonly gap?: number;
  readonly color?: ColorValue;
  /** Deckkraft der Linien. Standard: 0,3 */
  readonly opacity?: number;
  /** Welle für die gemessene Fläche; Standard: eine sanfte Kurve über die ganze Breite */
  readonly wave?: (width: number, height: number) => Wave;
  readonly notes?: readonly RibbonNote[];
  readonly style?: StyleProp<ViewStyle>;
}

const gentleWave = (width: number, height: number): Wave => ({
  axis: 'x',
  center: height / 2,
  amplitude: height / 7,
  length: width * 1.3,
  phase: 0.5,
});

export function StaffRibbon({
  width,
  height,
  gap = 10,
  color,
  opacity = 0.3,
  wave = gentleWave,
  notes = [],
  style,
}: StaffRibbonProps) {
  const { colors } = useUiTheme();
  if (width <= 0 || height <= 0) return null;
  const curve = wave(width, height);
  const end = curve.axis === 'x' ? width : height;
  return (
    <View aria-hidden pointerEvents="none" style={[StyleSheet.absoluteFill, style]}>
      <Svg width={width} height={height}>
        <Path
          d={staffPath(curve, -3 * gap, end + 3 * gap, gap)}
          stroke={color ?? colors.onHero}
          strokeOpacity={opacity}
          strokeWidth={Math.max(1.2, gap / 8)}
          fill="none"
        />
        {notes.map((note) => {
          const { x, y, angle } = ribbonPoint(
            curve,
            note.at * end,
            staffOffset(note.position, gap),
          );
          const tone = note.accent ? colors.accent : (color ?? colors.onHero);
          // Hals nach Notenregel: unterhalb der Mittellinie rechts nach oben, sonst links nach unten
          const up = note.position < 4;
          const side = up ? 1 : -1;
          return (
            <G
              key={note.at}
              transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${angle.toFixed(1)}) scale(${gap.toFixed(2)})`}
            >
              <Ellipse rx={0.66} ry={0.46} transform="rotate(-20)" fill={tone} />
              <Path
                d={`M${String(side * 0.57)} ${String(side * -0.14)}V${String(side * -3.4)}`}
                stroke={tone}
                strokeWidth={0.15}
                strokeLinecap="round"
              />
            </G>
          );
        })}
      </Svg>
    </View>
  );
}
