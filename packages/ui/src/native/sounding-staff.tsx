// Notenlinien, die wie Saiten schwingen, solange etwas klingt. Liegt als Hintergrund hinter dem Knopf
// einer Höraufgabe. „Bewegung reduzieren“: Die Linien bleiben ruhig und werden beim Klingen nur heller.

import { useEffect, useState } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedProps,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import type { Wave } from '../ribbon.ts';
import { staffPath } from '../ribbon.ts';
import { DURATION, MOTION } from '../tokens.ts';
import { fadeTo } from './motion.ts';
import { useUiTheme } from './theme.tsx';

const AnimatedPath = Animated.createAnimatedComponent(Path);

/** Schwingungen je Durchlauf von der untersten bis zur obersten Linie: tiefe Saiten langsamer */
const CYCLES = [5, 6, 7, 8, 9] as const;

export interface SoundingStaffProps {
  readonly playing: boolean;
  /** Abstand der Notenlinien (pt). Standard: 13 */
  readonly gap?: number;
  readonly style?: StyleProp<ViewStyle>;
}

export function SoundingStaff({ playing, gap = 13, style }: SoundingStaffProps) {
  const { colors, reduceMotion } = useUiTheme();
  const [{ width, height }, setSize] = useState({ width: 0, height: 0 });
  const time = useSharedValue(0);
  const swing = useSharedValue(0);
  const bright = useSharedValue(playing ? 1 : 0);
  useEffect(() => {
    bright.value = fadeTo(playing ? 1 : 0, reduceMotion);
    if (playing && !reduceMotion) {
      time.value = 0;
      time.value = withRepeat(
        withTiming(1, { duration: MOTION.soundingPeriod, easing: Easing.linear }),
        -1,
      );
      swing.value = withTiming(1, { duration: DURATION.state });
    } else {
      // Nachschwingen, dann steht die Zeit; so läuft ohne Klang nichts im Hintergrund weiter.
      swing.value = withTiming(0, { duration: MOTION.stringDecay }, (ended) => {
        if (ended) cancelAnimation(time);
      });
    }
  }, [bright, playing, reduceMotion, swing, time]);
  useEffect(
    () => () => {
      cancelAnimation(time);
      cancelAnimation(swing);
    },
    [swing, time],
  );

  const wave: Wave = {
    axis: 'x',
    center: height / 2,
    amplitude: height / 24,
    length: Math.max(1, width * 1.3),
    phase: 0.5,
  };
  const lines = useAnimatedProps(() => {
    const depth = swing.value * gap * 0.42;
    return {
      strokeOpacity: 0.4 + 0.45 * bright.value,
      d: staffPath(
        wave,
        -gap,
        width + gap,
        gap,
        depth === 0
          ? undefined
          : (along, line) =>
              depth *
              Math.sin((Math.PI * along) / width) *
              Math.sin(2 * Math.PI * (CYCLES[line + 2] ?? 7) * time.value),
      ),
    };
  });
  return (
    <View
      aria-hidden
      pointerEvents="none"
      onLayout={(event) => {
        const next = event.nativeEvent.layout;
        setSize({ width: next.width, height: next.height });
      }}
      style={[styles.box, style]}
    >
      {width > 0 && height > 0 ? (
        <Svg width={width} height={height}>
          <AnimatedPath
            animatedProps={lines}
            stroke={colors.onHero}
            strokeWidth={Math.max(1.4, gap / 8)}
            fill="none"
          />
        </Svg>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({ box: { overflow: 'hidden' } });
