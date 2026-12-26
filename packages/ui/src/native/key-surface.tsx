// Taste: die gemeinsame Fläche hinter Knöpfen, Antworten und Kacheln. Sie steht wie eine Klaviertaste auf
// einer dunkleren Kante, sinkt beim Antippen ein und hebt sich unter dem Mauszeiger leicht an. Eine
// gewählte Antwort bleibt gedrückt. „Bewegung reduzieren“: keine Strecke, nur kurz abdunkeln.

import type { ReactNode, Ref } from 'react';
import { useEffect } from 'react';
import type { PressableProps, StyleProp, ViewInstance, ViewStyle } from 'react-native';
import { Pressable, StyleSheet } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';

import { KEY, MOTION, RADIUS } from '../tokens.ts';
import { useHaptics } from './haptics.ts';
import { fadeTo, moveTo } from './motion.ts';
import { useUiTheme } from './theme.tsx';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface KeyLook {
  /** Farbe der Oberseite */
  readonly face: string;
  /** Farbe der Unterkante. Ohne Kante federt die Fläche beim Antippen auf 96 %. */
  readonly edge?: string | undefined;
  /** Umriss (2 pt), z. B. für gewählte Antworten */
  readonly border?: string | undefined;
  /** Bleibt gedrückt, z. B. die gewählte Antwort */
  readonly held?: boolean;
  /** Leichte Vibration beim Antippen. Standard: an */
  readonly haptic?: boolean;
  /** Standard: RADIUS.control */
  readonly radius?: number;
}

/** Bewegung und Aussehen einer Taste; `press` gehört an das Bedienelement, `style` an die Fläche. */
function useKey({ face, edge, border, held = false, haptic = true, radius }: KeyLook) {
  const { reduceMotion } = useUiTheme();
  const haptics = useHaptics();
  const home = edge !== undefined && held ? KEY.travel : 0;
  const sink = useSharedValue(home);
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);
  useEffect(() => {
    sink.value = moveTo(home, 'firm', reduceMotion);
  }, [home, reduceMotion, sink]);
  const animated = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: sink.value }, { scale: scale.value }],
    ...(edge === undefined
      ? {}
      : { boxShadow: `0px ${String(Math.max(0, KEY.edge - sink.value))}px 0px ${edge}` }),
  }));
  const press = {
    onPressIn: () => {
      if (haptic) haptics.tap();
      if (reduceMotion) opacity.value = fadeTo(0.8, true);
      else if (edge === undefined) scale.value = moveTo(MOTION.pressScale, 'firm', false);
      else sink.value = moveTo(KEY.travel, 'firm', false);
    },
    onPressOut: () => {
      opacity.value = fadeTo(1, true);
      scale.value = moveTo(1, 'firm', reduceMotion);
      sink.value = moveTo(home, 'firm', reduceMotion);
    },
    onHoverIn: () => {
      if (!reduceMotion && edge !== undefined && !held)
        sink.value = moveTo(-KEY.lift, 'firm', false);
    },
    onHoverOut: () => {
      sink.value = moveTo(home, 'firm', reduceMotion);
    },
  };
  const surface: StyleProp<ViewStyle> = [
    { backgroundColor: face, borderRadius: radius ?? RADIUS.control },
    border === undefined ? null : { borderWidth: 2, borderColor: border },
    edge === undefined ? null : { marginBottom: KEY.edge },
  ];
  return { press, surface, animated };
}

export interface KeySurfaceProps
  extends
    KeyLook,
    Omit<
      PressableProps,
      'style' | 'children' | 'onPressIn' | 'onPressOut' | 'onHoverIn' | 'onHoverOut'
    > {
  readonly ref?: Ref<ViewInstance> | undefined;
  readonly style?: StyleProp<ViewStyle>;
  readonly children?: ReactNode;
}

export function KeySurface({
  ref,
  face,
  edge,
  border,
  held = false,
  haptic = true,
  radius = RADIUS.control,
  style,
  children,
  ...rest
}: KeySurfaceProps) {
  const { press, surface, animated } = useKey({ face, edge, border, held, haptic, radius });
  return (
    <AnimatedPressable
      {...rest}
      {...(ref === undefined ? {} : { ref })}
      {...press}
      style={[surface, style, animated]}
    >
      {children}
    </AnimatedPressable>
  );
}

export interface KeyCardProps extends KeyLook {
  /** Name des Knopfs, der über der ganzen Karte liegt */
  readonly label: string;
  readonly onPress: () => void;
  /** Für Karten, die etwas auf- und zuklappen */
  readonly expanded?: boolean;
  readonly disabled?: boolean;
  readonly style?: StyleProp<ViewStyle>;
  readonly testID?: string;
  readonly children?: ReactNode;
}

/**
 * Karte als Taste. Ihr Inhalt bleibt gewöhnlicher, vorlesbarer Text (Überschriften, Fortschritt); der
 * Knopf liegt durchsichtig darüber. Weitere Bedienelemente gehören deshalb neben die Karte, nicht hinein.
 */
export function KeyCard({
  label,
  onPress,
  expanded,
  disabled = false,
  radius = RADIUS.card,
  style,
  testID,
  children,
  ...look
}: KeyCardProps) {
  const { press, surface, animated } = useKey({ ...look, radius });
  return (
    <Animated.View style={[surface, style, animated]} {...(testID === undefined ? {} : { testID })}>
      {children}
      <Pressable
        role="button"
        aria-label={label}
        {...(expanded === undefined ? {} : { 'aria-expanded': expanded })}
        aria-disabled={disabled}
        disabled={disabled}
        onPress={onPress}
        {...press}
        style={[styles.cover, { borderRadius: radius }]}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  // Über den Rand hinaus, damit der Fokusrahmen die ganze Taste umschließt
  cover: { position: 'absolute', top: -2, right: -2, bottom: -2, left: -2 },
});
