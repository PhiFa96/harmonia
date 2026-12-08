import { useMemo } from 'react';
import type { ColorValue } from 'react-native';
import { View } from 'react-native';
import Svg from 'react-native-svg';
import type { Duration } from '@harmonia/theory';
import { durationSymbolLayout } from '../duration-symbol.ts';
import { barlineSymbolLayout, type BarlineGlyph } from '../barline-symbol.ts';
import type { ScoreLayout } from '../layout.ts';
import { svgScene } from '../svg.ts';
import { draw } from './score-view.tsx';

/** Die aufrufende Oberfläche liefert eine passende, übersetzte Beschreibung. */
export function DurationSymbol({
  duration,
  kind,
  color,
  label,
}: {
  readonly duration: Duration;
  readonly kind: 'note' | 'rest';
  readonly color: ColorValue;
  readonly label: string;
}) {
  const layout = useMemo(() => durationSymbolLayout(duration, kind), [duration, kind]);
  return <SymbolView layout={layout} color={color} label={label} />;
}

export function BarlineSymbol({
  glyph,
  color,
  label,
}: {
  readonly glyph: BarlineGlyph;
  readonly color: ColorValue;
  readonly label: string;
}) {
  const layout = useMemo(() => barlineSymbolLayout(glyph), [glyph]);
  return <SymbolView layout={layout} color={color} label={label} />;
}

function SymbolView({
  layout,
  color,
  label,
}: {
  readonly layout: ScoreLayout;
  readonly color: ColorValue;
  readonly label: string;
}) {
  const scene = useMemo(() => svgScene(layout, { scale: 12 }), [layout]);
  return (
    <View accessible role="img" aria-label={label}>
      <View aria-hidden importantForAccessibility="no-hide-descendants">
        <Svg
          width={scene.width}
          height={scene.height}
          viewBox={`0 0 ${String(scene.width)} ${String(scene.height)}`}
        >
          {scene.elements.map((element, index) => draw(element, index, color, 'Bravura'))}
        </Svg>
      </View>
    </View>
  );
}
