import type { NoteName } from '@harmonia/theory';
import { useMemo } from 'react';
import type { ColorValue } from 'react-native';
import { View } from 'react-native';
import Svg from 'react-native-svg';
import { layoutSignatureEntry } from '../layout.ts';
import type { Clef } from '../score.ts';
import { svgScene } from '../svg.ts';
import { draw } from './score-view.tsx';

/** Vom Violinschlüssel bis zum höchsten Kreuz: gleiche Höhe für jede Eingabe */
const EXTENT = { top: -2, bottom: 5.5 } as const;

/** Eingegebene Vorzeichen auf den Notenlinien. Für Screenreader steht die Folge als Text daneben. */
export function SignatureEntry({
  clef,
  notes,
  color,
  staffSpace = 14,
}: {
  readonly clef: Clef;
  readonly notes: readonly NoteName[];
  readonly color: ColorValue;
  readonly staffSpace?: number;
}) {
  const scene = useMemo(
    () => svgScene(layoutSignatureEntry(clef, notes), { scale: staffSpace, extent: EXTENT }),
    [clef, notes, staffSpace],
  );
  return (
    <View aria-hidden importantForAccessibility="no-hide-descendants">
      <Svg
        width={scene.width}
        height={scene.height}
        viewBox={`0 0 ${String(scene.width)} ${String(scene.height)}`}
      >
        {scene.elements.map((element, index) => draw(element, index, color, 'Bravura'))}
      </Svg>
    </View>
  );
}
