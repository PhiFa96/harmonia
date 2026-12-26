// Ring: Anteil als Kreis, z. B. Tagesziel oder Kursfortschritt; in der Mitte steht Text oder ein Symbol.

import type { ReactNode } from 'react';
import { useEffect, useState } from 'react';
import type { ColorValue, StyleProp, ViewStyle } from 'react-native';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedProps, useSharedValue } from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';

import { DURATION } from '../tokens.ts';
import { glideTo, moveTo } from './motion.ts';
import { useUiTheme } from './theme.tsx';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export interface ProgressRingProps {
  /** 0 bis 1 */
  readonly value: number;
  /** Beschriftung für den Screenreader */
  readonly label: string;
  /** Wert als Text, z. B. „6 von 20 XP“ */
  readonly valueText?: string;
  /** Außenmaß (pt). Standard: 72 */
  readonly size?: number;
  /** Strichstärke (pt). Standard: 9 */
  readonly thickness?: number;
  readonly color?: ColorValue;
  readonly trackColor?: ColorValue;
  /** Füllt sich beim Erscheinen einmal von null an, z. B. im Ergebnis einer Lektion. */
  readonly fill?: boolean;
  readonly children?: ReactNode;
  readonly style?: StyleProp<ViewStyle>;
}

export function ProgressRing({
  value,
  label,
  valueText,
  size = 72,
  thickness = 9,
  color,
  trackColor,
  fill = false,
  children,
  style,
}: ProgressRingProps) {
  const { colors, reduceMotion } = useUiTheme();
  const target = Math.min(1, Math.max(0, value));
  const radius = (size - thickness) / 2;
  const length = 2 * Math.PI * radius;
  const [empty] = useState(fill && !reduceMotion);
  const progress = useSharedValue(empty ? 0 : target);
  useEffect(() => {
    progress.value = empty
      ? glideTo(target, reduceMotion, DURATION.celebrate)
      : moveTo(target, 'gentle', reduceMotion);
  }, [empty, target, reduceMotion, progress]);
  const arc = useAnimatedProps(() => ({
    strokeDashoffset: length * (1 - Math.min(1, Math.max(0, progress.value))),
  }));
  const center = size / 2;
  return (
    <View
      accessible
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(target * 100)}
      {...(valueText === undefined ? {} : { 'aria-valuetext': valueText })}
      style={[{ width: size, height: size }, style]}
    >
      <View aria-hidden style={StyleSheet.absoluteFill}>
        <Svg width={size} height={size}>
          <Circle
            cx={center}
            cy={center}
            r={radius}
            stroke={trackColor ?? colors.sunken}
            strokeWidth={thickness}
            fill="none"
          />
          {target > 0 ? (
            <AnimatedCircle
              animatedProps={arc}
              cx={center}
              cy={center}
              r={radius}
              stroke={color ?? colors.primary}
              strokeWidth={thickness}
              strokeLinecap="round"
              strokeDasharray={`${String(length)} ${String(length)}`}
              strokeDashoffset={empty ? length : length * (1 - target)}
              transform={`rotate(-90 ${String(center)} ${String(center)})`}
              fill="none"
            />
          ) : null}
        </Svg>
      </View>
      <View aria-hidden style={styles.center}>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
