// Notenlinien als Hintergrund: das Leitmotiv auf violetten Flächen (Abschnittskopf, Premium, Startbild).

import { useId } from 'react';
import type { ColorValue, StyleProp, ViewStyle } from 'react-native';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, Ellipse, G, LinearGradient, Path, Stop } from 'react-native-svg';

import type { Swell, Wave } from '../ribbon.ts';
import { ribbonPoint, staffOffset, staffPath, swellGap } from '../ribbon.ts';
import { useUiTheme } from './theme.tsx';

/** Notenkopf mit Hals auf dem Band; reiner Schmuck ohne Tonhöhe zum Lesen */
export interface RibbonNote {
  /** Stelle in Laufrichtung als Anteil der Fläche (0 bis 1) */
  readonly at: number;
  /** Stufen über der untersten Linie: 0 unterste, 4 mittlere, 8 oberste Linie */
  readonly position: number;
  /** Hebt die Note gelb hervor */
  readonly accent?: boolean;
  /** Tritt zurück, z. B. für das, was noch kommt */
  readonly faint?: boolean;
  /** Richtung des Halses, z. B. bei zwei Stimmen. Standard: nach der Lage der Note */
  readonly stem?: 'up' | 'down';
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
  /** Zwischen diesen Stellen (0 bis 1) blenden die Linien ein; davor bleibt Platz für Text. */
  readonly fade?: readonly [from: number, to: number];
  /** Fächert das sichtbare Band auf wie ein Crescendo; die Noten wachsen mit. */
  readonly swell?: Swell;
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
  fade,
  swell,
  notes = [],
  style,
}: StaffRibbonProps) {
  const { colors } = useUiTheme();
  const gradient = `ribbon${useId().replace(/\W/g, '')}`;
  if (width <= 0 || height <= 0) return null;
  const curve = wave(width, height);
  const end = curve.axis === 'x' ? width : height;
  const start = fade ? fade[0] * end : 0;
  const lines = color ?? colors.onHero;
  const gapAt = (along: number) =>
    swell ? swellGap(gap, swell, (along - start) / (end - start)) : gap;
  return (
    <View aria-hidden pointerEvents="none" style={[StyleSheet.absoluteFill, style]}>
      <Svg width={width} height={height}>
        {fade ? (
          <Defs>
            <LinearGradient
              id={gradient}
              gradientUnits="userSpaceOnUse"
              x1={curve.axis === 'x' ? fade[0] * end : 0}
              y1={curve.axis === 'x' ? 0 : fade[0] * end}
              x2={curve.axis === 'x' ? fade[1] * end : 0}
              y2={curve.axis === 'x' ? 0 : fade[1] * end}
            >
              <Stop offset="0" stopColor={lines} stopOpacity={0} />
              <Stop offset="1" stopColor={lines} stopOpacity={1} />
            </LinearGradient>
          </Defs>
        ) : null}
        <Path
          d={staffPath(
            curve,
            fade ? start : -3 * gap,
            end + 3 * gap,
            gap,
            (along, line) => line * (gapAt(along) - gap),
          )}
          stroke={fade ? `url(#${gradient})` : lines}
          strokeOpacity={opacity}
          strokeWidth={Math.max(1.2, gap / 8)}
          fill="none"
        />
        {notes.map((note, index) => {
          const scale = gapAt(note.at * end);
          const { x, y, angle } = ribbonPoint(
            curve,
            note.at * end,
            staffOffset(note.position, scale),
          );
          const tone = note.accent ? colors.accent : lines;
          // Hals nach Notenregel: unterhalb der Mittellinie rechts nach oben, sonst links nach unten
          const up = note.stem === undefined ? note.position < 4 : note.stem === 'up';
          const side = up ? 1 : -1;
          return (
            <G
              key={index}
              opacity={note.faint ? 0.4 : 1}
              transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${angle.toFixed(1)}) scale(${scale.toFixed(2)})`}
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
