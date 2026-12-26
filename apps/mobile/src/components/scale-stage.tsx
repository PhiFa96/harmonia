// Bühne der Einrichtung: eine Tonleiter auf geschwungenen Notenlinien. Antippen oder Darüberstreichen
// spielt die Töne, die Linien schwingen wie Saiten nach. Die gelbe Note zeigt den aktuellen Schritt.
// „Bewegung reduzieren“: Linien und Noten bleiben stehen, nur die Farbe blendet kurz um.

import { keyboardLabel, keyboardMidi, keyboardSpokenNames } from '@harmonia/notation';
import type { Pitch } from '@harmonia/notation';
import type { Wave } from '@harmonia/ui';
import {
  DURATION,
  MOTION,
  RADIUS,
  SPACE,
  SPRING,
  ribbonPoint,
  staffOffset,
  staffPath,
  stringWave,
} from '@harmonia/ui';
import { AppText, StagePanel, moveTo, useUiTheme } from '@harmonia/ui/native';
import type { ReactNode } from 'react';
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { GestureResponderEvent, StyleProp, ViewInstance, ViewStyle } from 'react-native';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, Path, RadialGradient, Stop, Text as SvgText } from 'react-native-svg';

import { useLocale } from '@/i18n';
import { QuarterNote, quarterNoteSize } from './quarter-note';
import { G_CLEF, G_CLEF_POSITION, SCALE, scalePosition, stemUp } from './scale-staff';
import { usePianoInput } from './use-piano-input';
import { useWebToolbarInput } from './use-web-toolbar-input';

const AnimatedPath = Animated.createAnimatedComponent(Path);

interface Layout {
  readonly gap: number;
  readonly wave: Wave;
  /** Stelle des Notenschlüssels und der Noten in Laufrichtung */
  readonly clef: number;
  readonly notes: readonly number[];
  readonly spacing: number;
}

function stageLayout(width: number, height: number): Layout {
  const gap = Math.min(34, Math.max(12, Math.min(width / 24, height / 13)));
  const first = gap * 5.7;
  const spacing = (width - gap * 2.4 - first) / (SCALE.length - 1);
  return {
    gap,
    wave: {
      axis: 'x',
      center: height * 0.6,
      amplitude: Math.min(gap * 1.7, height * 0.1),
      length: width * 1.25,
      phase: 0.6,
    },
    clef: gap * 2.2,
    notes: SCALE.map((_, index) => first + index * spacing),
    spacing,
  };
}

export interface ScaleStageProps {
  readonly width: number;
  readonly height: number;
  /** Diese Note leuchtet gelb: der aktuelle Schritt */
  readonly current: number;
  readonly children?: ReactNode;
  readonly style?: StyleProp<ViewStyle>;
}

export function ScaleStage({ width, height, current, children, style }: ScaleStageProps) {
  const { t } = useTranslation();
  const locale = useLocale();
  const { colors, reduceMotion } = useUiTheme();
  const layout = useMemo(() => stageLayout(width, height), [width, height]);
  const { gap, wave, clef, notes, spacing } = layout;
  const [strikes, setStrikes] = useState<readonly number[]>(() => SCALE.map(() => 0));
  const touched = strikes.some((count) => count > 0);

  // Zwei Saitenanschläge können sich überlagern; ein dritter löst den ältesten ab.
  const next = useRef(0);
  const firstCenter = useSharedValue(0);
  const firstTime = useSharedValue(1);
  const secondCenter = useSharedValue(0);
  const secondTime = useSharedValue(1);
  const strike = useCallback(
    (index: number) => {
      setStrikes((counts) => counts.map((count, i) => (i === index ? count + 1 : count)));
      if (reduceMotion) return;
      const [center, time] =
        next.current++ % 2 === 0 ? [firstCenter, firstTime] : [secondCenter, secondTime];
      center.value = notes[index] ?? 0;
      time.value = 0;
      time.value = withTiming(1, { duration: MOTION.stringDecay, easing: Easing.linear });
    },
    [firstCenter, firstTime, notes, reduceMotion, secondCenter, secondTime],
  );
  const { changeSource, pulse, stop } = usePianoInput({
    onPitch: useCallback(
      (pitch: Pitch) => {
        const index = SCALE.findIndex((note) => keyboardMidi(note) === keyboardMidi(pitch));
        if (index >= 0) strike(index);
      },
      [strike],
    ),
  });

  const strings = useAnimatedProps(() => {
    const reach = gap * 5;
    const depth = gap * 0.42;
    return {
      d: staffPath(
        wave,
        -3 * gap,
        width + 3 * gap,
        gap,
        firstTime.value >= 1 && secondTime.value >= 1
          ? undefined
          : (along) =>
              stringWave(along - firstCenter.value, firstTime.value, depth, reach) +
              stringWave(along - secondCenter.value, secondTime.value, depth, reach),
      ),
    };
  });

  const clefPoint = ribbonPoint(wave, clef, staffOffset(G_CLEF_POSITION, gap));
  const hit = (event: GestureResponderEvent): number | undefined => {
    const { locationX, locationY } = event.nativeEvent;
    const index = Math.round((locationX - (notes[0] ?? 0)) / spacing);
    const note = SCALE[index];
    const middle = ribbonPoint(wave, notes[index] ?? 0).y;
    return note && Math.abs(locationY - middle) <= gap * 5.5 ? keyboardMidi(note) : undefined;
  };
  const group = useRef<ViewInstance>(null);
  const [focusIndex, setFocusIndex] = useState(0);
  useWebToolbarInput(group, setFocusIndex);

  return (
    <StagePanel ribbon={null} style={[{ width, height }, style]}>
      <View aria-hidden pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Svg width={width} height={height}>
          <AnimatedPath
            animatedProps={strings}
            d={staffPath(wave, -3 * gap, width + 3 * gap, gap)}
            stroke={colors.onHero}
            strokeOpacity={0.55}
            strokeWidth={Math.max(1.4, gap / 9)}
            fill="none"
          />
          <SvgText
            // eslint-disable-next-line @typescript-eslint/no-deprecated -- x/y sind bei <text> die Lage, nicht die alte Verschiebung
            x={clefPoint.x}
            // eslint-disable-next-line @typescript-eslint/no-deprecated -- x/y sind bei <text> die Lage, nicht die alte Verschiebung
            y={clefPoint.y}
            transform={`rotate(${clefPoint.angle.toFixed(2)} ${clefPoint.x.toFixed(1)} ${clefPoint.y.toFixed(1)})`}
            fontFamily="Bravura"
            fontSize={gap * 4}
            textAnchor="middle"
            fill={colors.onHero}
          >
            {G_CLEF}
          </SvgText>
        </Svg>
      </View>
      {SCALE.map((pitch, index) => (
        <StageNote
          key={index}
          index={index}
          gap={gap}
          point={ribbonPoint(wave, notes[index] ?? 0, staffOffset(scalePosition(index), gap))}
          label={keyboardLabel(pitch, locale === 'de' ? 'de' : 'intl')}
          current={index === current}
          strikes={strikes[index] ?? 0}
          breathe={index === current && !touched}
        />
      ))}
      <View
        ref={group}
        role="toolbar"
        aria-label={t('onboarding.stageLabel')}
        style={StyleSheet.absoluteFill}
        pointerEvents="box-none"
      >
        {SCALE.map((pitch, index) => (
          <Pressable
            key={index}
            role="button"
            aria-label={t('onboarding.stageNote', {
              note: keyboardSpokenNames(
                keyboardMidi(pitch),
                locale === 'de' ? 'de' : 'en',
                pitch,
              ).join(' '),
            })}
            {...(Platform.OS === 'web' ? { tabIndex: index === focusIndex ? 0 : -1 } : {})}
            onPress={() => {
              pulse(keyboardMidi(pitch));
            }}
            style={[
              styles.target,
              {
                left: (notes[index] ?? 0) - spacing / 2,
                top: ribbonPoint(wave, notes[index] ?? 0).y - gap * 5,
                width: spacing,
                height: gap * 9.5,
              },
            ]}
          />
        ))}
      </View>
      {/* Zeiger und Finger: eine Fläche für Antippen und Darüberstreichen */}
      <View
        aria-hidden
        testID="scale-stage-surface"
        style={[StyleSheet.absoluteFill, WEB_SURFACE]}
        onStartShouldSetResponder={(event) => hit(event) !== undefined}
        onResponderGrant={(event) => {
          changeSource('stage', hit(event));
        }}
        onResponderMove={(event) => {
          changeSource('stage', hit(event));
        }}
        onResponderRelease={() => {
          changeSource('stage', undefined);
        }}
        onResponderTerminate={stop}
      />
      {children}
    </StagePanel>
  );
}

// touchAction und cursor kennt react-native-web; die nativen ViewStyle-Typen nicht vollständig.
// Senkrechtes Wischen scrollt weiter die Seite, waagerechtes spielt die Töne.
const WEB_SURFACE: object =
  Platform.OS === 'web' ? { touchAction: 'pan-y', cursor: 'pointer' } : {};

function StageNote({
  index,
  gap,
  point,
  label,
  current,
  strikes,
  breathe,
}: {
  readonly index: number;
  readonly gap: number;
  readonly point: { readonly x: number; readonly y: number; readonly angle: number };
  readonly label: string;
  readonly current: boolean;
  readonly strikes: number;
  readonly breathe: boolean;
}) {
  const { colors, reduceMotion } = useUiTheme();
  const { width, height } = quarterNoteSize(gap);
  const up = stemUp(index);
  const gradient = `glow${useId().replace(/\W/g, '')}`;
  const appear = useSharedValue(reduceMotion ? 1 : 0);
  const lift = useSharedValue(0);
  const glow = useSharedValue(0);
  const lit = useSharedValue(current ? 1 : 0);
  const breath = useSharedValue(0);
  useEffect(() => {
    // Einmaliger Auftritt: Die Tonleiter erklimmt die Notenlinien von links nach rechts.
    appear.value = reduceMotion ? 1 : withDelay(120 + index * 60, withSpring(1, SPRING.bouncy));
  }, [appear, index, reduceMotion]);
  useEffect(() => {
    lit.value = withTiming(current ? 1 : 0, { duration: DURATION.fade });
  }, [current, lit]);
  useEffect(() => {
    if (strikes === 0) return;
    glow.value = withSequence(
      withTiming(1, { duration: DURATION.tap }),
      withDelay(DURATION.fade, withTiming(0, { duration: DURATION.celebrate / 2 })),
    );
    if (!reduceMotion)
      lift.value = withSequence(
        withTiming(1, { duration: DURATION.tap }),
        moveTo(0, 'bouncy', false),
      );
  }, [glow, lift, reduceMotion, strikes]);
  useEffect(() => {
    breath.value =
      breathe && !reduceMotion
        ? withRepeat(
            withSequence(
              withTiming(1, { duration: MOTION.breathePeriod / 2 }),
              withTiming(0, { duration: MOTION.breathePeriod / 2 }),
            ),
            MOTION.breaths,
          )
        : withTiming(0, { duration: DURATION.fade });
  }, [breath, breathe, reduceMotion]);

  const note = useAnimatedStyle(() => ({
    opacity: Math.min(1, appear.value * 2),
    transform: [
      { translateY: (1 - appear.value) * gap * 2 - lift.value * gap * 0.7 },
      { rotate: `${String(point.angle)}deg` },
      { scale: 0.6 + 0.4 * appear.value },
    ],
  }));
  const yellow = useAnimatedStyle(() => ({ opacity: Math.max(lit.value, glow.value) }));
  const halo = useAnimatedStyle(() => ({
    opacity: Math.max(lit.value * (0.55 + 0.3 * breath.value), glow.value * 0.9),
    transform: [{ scale: 0.85 + 0.25 * Math.max(breath.value, glow.value) }],
  }));
  const name = useAnimatedStyle(() => ({
    opacity: glow.value,
    transform: [{ translateY: (1 - glow.value) * SPACE.s }],
  }));
  const radius = gap * 2.4;

  return (
    <View
      aria-hidden
      pointerEvents="none"
      style={[styles.note, { left: point.x - width / 2, top: point.y - height / 2, width, height }]}
    >
      <Animated.View
        style={[
          styles.halo,
          {
            left: width / 2 - radius,
            top: height / 2 - radius,
            width: 2 * radius,
            height: 2 * radius,
          },
          halo,
        ]}
      >
        <Svg width="100%" height="100%" viewBox="0 0 2 2">
          <Defs>
            <RadialGradient id={gradient} cx="0.5" cy="0.5" r="0.5">
              <Stop offset="0" stopColor={colors.accent} stopOpacity={1} />
              <Stop offset="0.45" stopColor={colors.accent} stopOpacity={0.5} />
              <Stop offset="1" stopColor={colors.accent} stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Circle cx={1} cy={1} r={1} fill={`url(#${gradient})`} />
        </Svg>
      </Animated.View>
      <Animated.View style={note}>
        <QuarterNote
          gap={gap}
          up={up}
          color={colors.onHero}
          {...(index === 0 ? { ledger: colors.onHero } : {})}
        />
        <Animated.View style={[StyleSheet.absoluteFill, yellow]}>
          <QuarterNote
            gap={gap}
            up={up}
            color={colors.accent}
            {...(index === 0 ? { ledger: colors.accent } : {})}
          />
        </Animated.View>
      </Animated.View>
      <Animated.View
        style={[
          styles.name,
          up ? { top: height / 2 + gap * 1.2 } : { bottom: height / 2 + gap },
          name,
        ]}
      >
        <AppText variant="small" tone="onHero">
          {label}
        </AppText>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  target: { position: 'absolute', borderRadius: RADIUS.input },
  note: { position: 'absolute' },
  halo: { position: 'absolute' },
  name: { position: 'absolute', left: -SPACE.xl, right: -SPACE.xl, alignItems: 'center' },
});
