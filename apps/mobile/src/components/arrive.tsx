import { MOTION } from '@harmonia/ui';
import { glideTo, useUiTheme } from '@harmonia/ui/native';
import type { ReactNode } from 'react';
import { useEffect } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';

/**
 * Lässt Inhalt einmal hereingleiten, z. B. die nächste Aufgabe von rechts und die vorige Frage von links.
 * Er ist dabei sofort sichtbar und bedienbar; „Bewegung reduzieren“ zeigt ihn direkt an seinem Platz.
 */
export function Arrive({
  children,
  from = 'right',
  style,
}: {
  readonly children: ReactNode;
  /** `null` stellt den Inhalt ohne Bewegung hin. */
  readonly from?: 'right' | 'left' | null;
  readonly style?: StyleProp<ViewStyle>;
}) {
  const { reduceMotion } = useUiTheme();
  const shift = useSharedValue(
    reduceMotion || !from ? 0 : from === 'right' ? MOTION.slideDistance : -MOTION.slideDistance,
  );
  useEffect(() => {
    shift.value = glideTo(0, reduceMotion);
  }, [reduceMotion, shift]);
  const sliding = useAnimatedStyle(() => ({ transform: [{ translateX: shift.value }] }));
  return <Animated.View style={[style, sliding]}>{children}</Animated.View>;
}
