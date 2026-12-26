// Fortschritt als Melodie: eine Note je Aufgabe auf dem Notenband. Gelöste Noten sind gefüllt, offene
// Fehler bleiben hohl wie halbe Noten, die gelbe Note ist gerade dran. Die Formen unterscheiden sich auch
// ohne Farbe; den Stand sagt außerdem immer ein Text daneben. „Bewegung reduzieren“: nichts federt.

import { useEffect, useRef, useState } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Ellipse, G, Path } from 'react-native-svg';

import type { Wave } from '../ribbon.ts';
import { ribbonPoint, staffOffset, staffPath } from '../ribbon.ts';
import { DURATION } from '../tokens.ts';
import { moveTo } from './motion.ts';
import { useUiTheme } from './theme.tsx';

/** `open` kommt noch, `solved` ist richtig, `missed` braucht noch Übung, `skipped` wurde ausgelassen. */
export type MelodyStep = 'open' | 'solved' | 'missed' | 'skipped';

export interface MelodyProgressProps {
  /** Eine Note je Aufgabe */
  readonly steps: readonly MelodyStep[];
  /** Die Aufgabe, die gerade dran ist */
  readonly current: number;
  /** Beschriftung für den Screenreader, z. B. „Fortschritt der Lektion“ */
  readonly label: string;
  /** Wert als Text, z. B. „Aufgabe 3 von 10“ */
  readonly valueText: string;
  readonly style?: StyleProp<ViewStyle>;
}

const HEIGHT = 48;
const GAP = 6;
/** Platz für die erste Note links und für die letzte vor dem Schlussstrich rechts */
const LEFT = 14;
const RIGHT = 26;
/** Auf und Ab einer erdachten Melodie (Stufen über der untersten Linie); reiner Schmuck */
const MELODY = [2, 4, 3, 5, 6, 4, 5, 3, 1, 3, 4, 6, 5, 7, 4, 2] as const;

const melodyWave = (width: number): Wave => ({
  axis: 'x',
  center: HEIGHT / 2,
  amplitude: 3,
  length: Math.max(1, width * 0.8),
  phase: 0.4,
});

export function MelodyProgress({ steps, current, label, valueText, style }: MelodyProgressProps) {
  const { colors, reduceMotion } = useUiTheme();
  const [width, setWidth] = useState(0);
  const wave = melodyWave(width);
  const done = steps.filter((step) => step !== 'open').length;
  const spacing = steps.length > 1 ? (width - LEFT - RIGHT) / (steps.length - 1) : 0;
  const at = (index: number) => LEFT + index * spacing;
  // Bis zur aktuellen Note sind die Linien gespielt; erst nach der letzten bis zum Schlussstrich.
  // Endet ein Durchgang vorzeitig, bleibt der Strich bei der letzten gespielten Note stehen.
  const reached = current < steps.length ? current : done - 1;
  const played = done >= steps.length ? width : Math.max(0, at(reached));
  const reach = useSharedValue(played);
  useEffect(() => {
    reach.value = moveTo(played, 'gentle', reduceMotion);
  }, [played, reach, reduceMotion]);
  const clip = useAnimatedStyle(() => ({ width: Math.max(0, reach.value) }));
  const staff = (color: string) => (
    <Svg width={width} height={HEIGHT}>
      <Path
        d={staffPath(wave, 0, width - 1, GAP)}
        stroke={color}
        strokeWidth={1.4}
        strokeLinecap="round"
        fill="none"
      />
      {finalBarline(wave, width).map(({ d, thickness }) => (
        <Path key={d} d={d} stroke={color} strokeWidth={thickness} />
      ))}
    </Svg>
  );
  return (
    <View
      accessible
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={steps.length ? Math.round((done / steps.length) * 100) : 0}
      aria-valuetext={valueText}
      onLayout={(event) => {
        setWidth(event.nativeEvent.layout.width);
      }}
      style={[styles.box, style]}
    >
      {width > LEFT + RIGHT ? (
        <View aria-hidden pointerEvents="none" style={StyleSheet.absoluteFill}>
          <View style={StyleSheet.absoluteFill}>{staff(colors.surfaceEdge)}</View>
          <Animated.View style={[styles.played, clip]}>{staff(colors.primary)}</Animated.View>
          {steps.map((step, index) => (
            <MelodyNote
              key={index}
              wave={wave}
              along={at(index)}
              position={MELODY[index % MELODY.length] ?? 4}
              step={step}
              current={index === current}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
}

/** Schlussstrich am Ende der Melodie: dünn, dann dick, quer über alle fünf Linien */
function finalBarline(wave: Wave, width: number) {
  return [
    { along: width - 9, thickness: 1.4 },
    { along: width - 2.5, thickness: 5 },
  ].map(({ along, thickness }) => {
    const bottom = ribbonPoint(wave, along, -2 * GAP - 0.7);
    const top = ribbonPoint(wave, along, 2 * GAP + 0.7);
    return {
      thickness,
      d: `M${bottom.x.toFixed(1)} ${bottom.y.toFixed(1)}L${top.x.toFixed(1)} ${top.y.toFixed(1)}`,
    };
  });
}

/** Breite der eigenen Fläche einer Note; der Kopf sitzt in ihrer Mitte. */
const NOTE = 28;

function MelodyNote({
  wave,
  along,
  position,
  step,
  current,
}: {
  readonly wave: Wave;
  readonly along: number;
  readonly position: number;
  readonly step: MelodyStep;
  readonly current: boolean;
}) {
  const { colors, reduceMotion } = useUiTheme();
  const scale = useSharedValue(1);
  const before = useRef(step);
  useEffect(() => {
    if (before.current === step) return;
    before.current = step;
    if (!reduceMotion)
      scale.value = withSequence(
        withTiming(1.6, { duration: DURATION.tap }),
        moveTo(1, 'bouncy', false),
      );
  }, [reduceMotion, scale, step]);
  const pop = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const { x, y, angle } = ribbonPoint(wave, along, staffOffset(position, GAP));
  const waiting = current && step === 'open';
  const hollow = step === 'missed' || step === 'skipped';
  const ink = waiting
    ? colors.accentEdge
    : step === 'solved'
      ? colors.primary
      : step === 'missed'
        ? colors.primary
        : step === 'skipped'
          ? colors.borderStrong
          : colors.surfaceEdge;
  // Hals nach Notenregel: unterhalb der Mittellinie rechts nach oben, sonst links nach unten
  const side = position < 4 ? 1 : -1;
  return (
    <Animated.View
      style={[
        styles.note,
        { left: x - NOTE / 2, top: y - NOTE, transformOrigin: [NOTE / 2, NOTE, 0] },
        pop,
      ]}
    >
      <Svg width={NOTE} height={2 * NOTE}>
        <G
          transform={`translate(${String(NOTE / 2)} ${String(NOTE)}) rotate(${angle.toFixed(1)}) scale(${String(waiting ? GAP * 1.2 : GAP)})`}
        >
          <Path
            d={`M${String(side * 0.62)} ${String(side * -0.1)}V${String(side * -3.1)}`}
            stroke={ink}
            strokeWidth={0.24}
            strokeLinecap="round"
          />
          <Ellipse
            rx={0.76}
            ry={0.54}
            transform="rotate(-20)"
            fill={waiting ? colors.accent : hollow ? colors.background : ink}
            stroke={ink}
            strokeWidth={hollow ? 0.3 : 0.2}
          />
        </G>
      </Svg>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  box: { height: HEIGHT },
  played: { position: 'absolute', left: 0, top: 0, bottom: 0, overflow: 'hidden' },
  note: { position: 'absolute', width: NOTE, height: 2 * NOTE },
});
