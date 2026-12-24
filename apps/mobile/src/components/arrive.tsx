import { MOTION } from '@harmonia/ui';
import { glideTo, useUiTheme } from '@harmonia/ui/native';
import type { ReactNode } from 'react';
import { useEffect } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';

/**
 * Lässt Inhalt einmal von rechts hereingleiten, z. B. die nächste Aufgabe. Er ist dabei sofort sichtbar
 * und bedienbar; „Bewegung reduzieren“ zeigt ihn direkt an seinem Platz.
 */
export function Arrive({
  children,
  style,
}: {
  readonly children: ReactNode;
  readonly style?: StyleProp<ViewStyle>;
}) {
  const { reduceMotion } = useUiTheme();
  const shift = useSharedValue(reduceMotion ? 0 : MOTION.slideDistance);
  useEffect(() => {
    shift.value = glideTo(0, reduceMotion);
  }, [reduceMotion, shift]);
  const sliding = useAnimatedStyle(() => ({ transform: [{ translateX: shift.value }] }));
  return <Animated.View style={[style, sliding]}>{children}</Animated.View>;
}
