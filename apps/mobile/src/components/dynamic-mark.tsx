// Dynamikangabe in Notenschrift, von pp (sehr leise) bis fff (äußerst laut). Die Ligen heißen danach.

import type { LEAGUE_LEVELS } from '@harmonia/content';
import type { GlyphName } from '@harmonia/notation';
import { glyphMetrics } from '@harmonia/notation';
import type { ColorValue } from 'react-native';
import { View } from 'react-native';
import Svg, { Text as SvgText } from 'react-native-svg';

export type Dynamic = (typeof LEAGUE_LEVELS)[number];

const GLYPHS: Readonly<Record<Dynamic, GlyphName>> = {
  pp: 'dynamicPP',
  p: 'dynamicPiano',
  mp: 'dynamicMP',
  mf: 'dynamicMF',
  f: 'dynamicForte',
  ff: 'dynamicFF',
  fff: 'dynamicFFF',
};

/** Höchster und tiefster Punkt aller Zeichen über der Grundlinie, in Linienabständen */
const LINE = { top: 1.8, bottom: -0.7 } as const;

export interface DynamicMarkProps {
  readonly level: Dynamic;
  /** Linienabstand der Notenschrift (pt); ein Zeichen ist bis zu 2,5 Abstände hoch und 4 breit. */
  readonly gap: number;
  readonly color: ColorValue;
  /** Gleich hohe Fläche für alle Zeichen, damit sie nebeneinander auf einer Grundlinie stehen */
  readonly aligned?: boolean;
}

export function DynamicMark({ level, gap, color, aligned = false }: DynamicMarkProps) {
  const { codepoint, bBoxNE, bBoxSW } = glyphMetrics(GLYPHS[level]);
  const top = aligned ? LINE.top : bBoxNE[1];
  const bottom = aligned ? LINE.bottom : bBoxSW[1];
  return (
    <View aria-hidden>
      <Svg width={(bBoxNE[0] - bBoxSW[0]) * gap} height={(top - bottom) * gap}>
        <SvgText
          // eslint-disable-next-line @typescript-eslint/no-deprecated -- x ist die Schnittstelle von react-native-svg
          x={-bBoxSW[0] * gap}
          // eslint-disable-next-line @typescript-eslint/no-deprecated -- siehe oben
          y={top * gap}
          fontFamily="Bravura"
          fontSize={4 * gap}
          fill={color}
        >
          {String.fromCodePoint(codepoint)}
        </SvgText>
      </Svg>
    </View>
  );
}
