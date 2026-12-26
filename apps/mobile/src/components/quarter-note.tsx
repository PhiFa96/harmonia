// Viertelnote als Schmuck- und Fortschrittszeichen (kein Notensatz): Der Kopf liegt in der Mitte der
// Fläche, damit man die Note um ihn drehen und auf eine Linie setzen kann. Maße in Linienabständen.

import { roundedRect } from '@harmonia/ui';
import { useId } from 'react';
import type { ColorValue } from 'react-native';
import { View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, Path, RadialGradient, Stop } from 'react-native-svg';

const HEAD = { rx: 0.67, ry: 0.48 } as const;
const STEM = { width: 0.17, length: 3.2 } as const;
const BOX = { width: 2.4, height: 7 } as const;

/** Größe der Fläche zu einem Linienabstand (pt) */
export function quarterNoteSize(gap: number): { readonly width: number; readonly height: number } {
  return { width: BOX.width * gap, height: BOX.height * gap };
}

export interface QuarterNoteProps {
  /** Abstand der Notenlinien (pt) */
  readonly gap: number;
  /** Hals nach oben (unterhalb der Mittellinie) oder nach unten */
  readonly up: boolean;
  readonly color: ColorValue;
  /** Nur der Umriss des Kopfs, z. B. für einen verbrauchten Versuch */
  readonly hollow?: boolean;
  /** Hilfslinie durch den Kopf, z. B. beim c¹ */
  readonly ledger?: ColorValue;
}

export function QuarterNote({ gap, up, color, hollow = false, ledger }: QuarterNoteProps) {
  const { width, height } = quarterNoteSize(gap);
  const x = width / 2;
  const y = height / 2;
  const stem = Math.max(1.6, STEM.width * gap);
  const line = Math.max(1.2, gap / 8);
  return (
    <View aria-hidden>
      <Svg width={width} height={height}>
        {ledger === undefined ? null : (
          <Path d={roundedRect(x - 1.08 * gap, y - line / 2, 2.16 * gap, line)} fill={ledger} />
        )}
        <Path
          d={roundedRect(
            up ? x + HEAD.rx * gap * 0.95 - stem : x - HEAD.rx * gap * 0.95,
            up ? y - STEM.length * gap : y,
            stem,
            STEM.length * gap,
            stem / 2,
          )}
          fill={color}
        />
        <Ellipse
          cx={x}
          cy={y}
          rx={HEAD.rx * gap}
          ry={HEAD.ry * gap}
          transform={`rotate(-20 ${String(x)} ${String(y)})`}
          fill={hollow ? 'none' : color}
          stroke={color}
          strokeWidth={hollow ? stem : 0}
        />
      </Svg>
    </View>
  );
}

/** Schein um eine leuchtende Note: füllt seine Fläche, in der Mitte am hellsten. */
export function NoteGlow({ color }: { readonly color: ColorValue }) {
  const gradient = `glow${useId().replace(/\W/g, '')}`;
  return (
    <Svg width="100%" height="100%" viewBox="0 0 2 2">
      <Defs>
        <RadialGradient id={gradient} cx="0.5" cy="0.5" r="0.5">
          <Stop offset="0" stopColor={color} stopOpacity={1} />
          <Stop offset="0.45" stopColor={color} stopOpacity={0.5} />
          <Stop offset="1" stopColor={color} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Circle cx={1} cy={1} r={1} fill={`url(#${gradient})`} />
    </Svg>
  );
}
