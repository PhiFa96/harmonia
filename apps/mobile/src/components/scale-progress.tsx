// Fortschritt als Tonleiter: acht Schritte, acht Noten. Erledigte sind violett, die aktuelle ist gelb und
// springt kurz auf (reduziert: nur Farbe). Der Screenreader hört einen gewöhnlichen Fortschrittsbalken.

import { DURATION, SPRING, staffOffset, staffPath } from '@harmonia/ui';
import type { Wave } from '@harmonia/ui';
import { useUiTheme } from '@harmonia/ui/native';
import { useEffect } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path, Text as SvgText } from 'react-native-svg';

import { QuarterNote, quarterNoteSize } from './quarter-note';
import { G_CLEF, G_CLEF_POSITION, SCALE, scalePosition, stemUp } from './scale-staff';

const GAP = 7;
const HEIGHT = 60;
const MIDDLE = 28;

export interface ScaleProgressProps {
  readonly width: number;
  /** Aktueller Schritt, ab 0 */
  readonly current: number;
  readonly total: number;
  readonly label: string;
  readonly valueText: string;
  readonly style?: StyleProp<ViewStyle>;
}

export function ScaleProgress({
  width,
  current,
  total,
  label,
  valueText,
  style,
}: ScaleProgressProps) {
  const { colors } = useUiTheme();
  const wave: Wave = { axis: 'x', center: MIDDLE, amplitude: 0, length: width, phase: 0 };
  const first = GAP * 6.4;
  const spacing = (width - GAP * 2.2 - first) / (SCALE.length - 1);
  return (
    <View
      accessible
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round((current / total) * 100)}
      aria-valuetext={valueText}
      style={[{ width, height: HEIGHT }, style]}
    >
      <View aria-hidden pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Svg width={width} height={HEIGHT}>
          <Path
            d={staffPath(wave, 0, width, GAP)}
            stroke={colors.surfaceEdge}
            strokeWidth={1.4}
            fill="none"
          />
          <SvgText
            // eslint-disable-next-line @typescript-eslint/no-deprecated -- x/y sind bei <text> die Lage, nicht die alte Verschiebung
            x={GAP * 2}
            // eslint-disable-next-line @typescript-eslint/no-deprecated -- x/y sind bei <text> die Lage, nicht die alte Verschiebung
            y={MIDDLE - staffOffset(G_CLEF_POSITION, GAP)}
            fontFamily="Bravura"
            fontSize={GAP * 4}
            textAnchor="middle"
            fill={colors.textMuted}
          >
            {G_CLEF}
          </SvgText>
        </Svg>
        {SCALE.map((_, index) => (
          <StepNote
            key={index}
            index={index}
            x={first + index * spacing}
            y={MIDDLE - staffOffset(scalePosition(index), GAP)}
            state={index < current ? 'done' : index === current ? 'current' : 'open'}
          />
        ))}
      </View>
    </View>
  );
}

function StepNote({
  index,
  x,
  y,
  state,
}: {
  readonly index: number;
  readonly x: number;
  readonly y: number;
  readonly state: 'done' | 'current' | 'open';
}) {
  const { colors, reduceMotion } = useUiTheme();
  const { width, height } = quarterNoteSize(GAP);
  const active = state === 'current';
  const scale = useSharedValue(1);
  useEffect(() => {
    if (active && !reduceMotion)
      scale.value = withSequence(
        withTiming(1.35, { duration: DURATION.state }),
        withSpring(1, SPRING.bouncy),
      );
  }, [active, reduceMotion, scale]);
  const pop = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const color = state === 'done' ? colors.primary : active ? colors.accent : colors.surfaceEdge;
  return (
    <Animated.View
      style={[styles.note, { left: x - width / 2, top: y - height / 2, width, height }, pop]}
    >
      <QuarterNote
        gap={GAP}
        up={stemUp(index)}
        color={color}
        {...(index === 0 ? { ledger: color } : {})}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({ note: { position: 'absolute' } });
