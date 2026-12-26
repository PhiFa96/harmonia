// Zeichnung des Lernpfads: ein senkrechtes Notensystem, das von Lektion zu Lektion schwingt, mit einem
// Notenkopf je Lektion. Jede Zeile zeichnet ihr eigenes Stück von Mitte zu Mitte; so passt es zu jeder
// Texthöhe und schließt ohne Lücke an das nächste an.

import type { Wave } from '@harmonia/ui';
import { MOTION, ribbonPoint, roundedRect, staffPath } from '@harmonia/ui';
import type { IconName } from '@harmonia/ui/native';
import { Icon, useUiTheme } from '@harmonia/ui/native';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import type { SharedValue } from 'react-native-reanimated';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Ellipse, Path } from 'react-native-svg';

/** Breite der Spur, in der das Notensystem läuft (pt); Texte stehen rechts daneben. */
export const LANE = 96;
const GAP = 7;
const LINE = 1.6;
/** Ausschlag im Verhältnis zur Zeilenhöhe. Gleiches Verhältnis heißt gleiche Steigung an jeder Nahtstelle. */
const SWING = 0.135;
const MAX_AMPLITUDE = 25;
const OVERLAP = 2 * GAP;

export type Side = -1 | 0 | 1;
export const opposite = (side: Side): Side => (side === 1 ? -1 : side === -1 ? 1 : 0);
/** Seite einer Zeile. Der nächste Schritt schwingt nach links und lässt rechts Platz für seine Karte. */
export function rowSide(index: number, currentIndex: number): Side {
  const even = (index - Math.max(0, currentIndex)) % 2 === 0;
  return even === currentIndex >= 0 ? -1 : 1;
}
export type NoteState = 'done' | 'current' | 'open' | 'tested' | 'locked';

function laneWave(height: number, side: Side): Wave {
  return {
    axis: 'y',
    center: LANE / 2,
    amplitude: side * Math.min(MAX_AMPLITUDE, height * SWING),
    length: 2 * height,
    phase: 0,
  };
}

export interface PathRibbonProps {
  /** Höhe der Zeile (pt); 0, solange sie noch nicht vermessen ist */
  readonly height: number;
  /** 1 und −1 schwingen nach rechts und links, 0 läuft gerade */
  readonly side: Side;
  /** Länge des ganzen Bogens (pt), wenn nur sein Anfang zu sehen ist. Standard: height */
  readonly bow?: number;
  /** Bis hierher ist der Weg geschafft (0 bis 1): violett, danach grau */
  readonly passed: number;
}

export function PathRibbon({ height, side, bow = height, passed }: PathRibbonProps) {
  const { colors } = useUiTheme();
  if (height <= 0) return null;
  const wave = laneWave(bow, side);
  // Schräg liegende Linien enden nicht auf gleicher Höhe: darüber hinaus zeichnen, das Svg schneidet ab.
  const from = -OVERLAP;
  const to = height + OVERLAP;
  const split = passed >= 1 ? to : passed <= 0 ? from : height * passed;
  return (
    <View aria-hidden pointerEvents="none" style={styles.ribbon}>
      <Svg width={LANE} height={Math.ceil(height)}>
        {split < to ? (
          <Path
            d={staffPath(wave, split, to, GAP)}
            stroke={colors.surfaceEdge}
            strokeWidth={LINE}
            fill="none"
          />
        ) : null}
        {split > from ? (
          <Path
            d={staffPath(wave, from, split, GAP)}
            stroke={colors.primary}
            strokeWidth={LINE}
            fill="none"
          />
        ) : null}
      </Svg>
    </View>
  );
}

const END_HEIGHT = 44;

/** Schlussstrich: Der Pfad endet wie ein Stück. */
export function PathEnd({ passed }: { readonly passed: boolean }) {
  const { colors } = useUiTheme();
  const color = passed ? colors.primary : colors.surfaceEdge;
  const left = LANE / 2 - 2 * GAP - LINE / 2;
  const width = 4 * GAP + LINE;
  return (
    <View aria-hidden pointerEvents="none">
      <Svg width={LANE} height={END_HEIGHT}>
        <Path
          d={staffPath(laneWave(END_HEIGHT, 0), 0, END_HEIGHT - 1, GAP)}
          stroke={color}
          strokeWidth={LINE}
          fill="none"
        />
        <Path
          d={
            roundedRect(left, END_HEIGHT - 12, width, 2) +
            roundedRect(left, END_HEIGHT - 6, width, 6)
          }
          fill={color}
        />
      </Svg>
    </View>
  );
}

const NOTE = { width: 50, height: 38 } as const;
const CURRENT_NOTE = { width: 62, height: 47 } as const;
/** Neigung der Notenköpfe (Grad) */
const TILT = -20;
/** Höhe der Unterkante (pt) */
const DEPTH = 4;
const HALO = 8;

export interface PathNoteProps {
  readonly height: number;
  readonly side: Side;
  readonly state: NoteState;
  readonly icon: IconName;
  /** 0 bis 1: senkt den Notenkopf wie eine Taste */
  readonly press: SharedValue<number>;
}

/** Notenkopf einer Lektion im Scheitel der Welle. Der nächste Schritt ist größer und atmet anfangs. */
export function PathNote({ height, side, state, icon, press }: PathNoteProps) {
  const { colors, reduceMotion } = useUiTheme();
  const current = state === 'current';
  const breath = useSharedValue(0);
  useEffect(() => {
    const half = { duration: MOTION.breathePeriod / 2 };
    breath.value =
      current && !reduceMotion
        ? withRepeat(withSequence(withTiming(1, half), withTiming(0, half)), MOTION.breaths)
        : 0;
  }, [breath, current, reduceMotion]);
  const halo = useAnimatedStyle(() => ({
    opacity: 0.2 + 0.16 * breath.value,
    transform: [{ rotate: `${String(TILT)}deg` }, { scale: 1 + 0.1 * breath.value }],
  }));
  const sink = useAnimatedStyle(() => ({
    transform: [{ translateY: press.value * (DEPTH - 1) }],
  }));
  if (height <= 0) return null;

  const { width: w, height: h } = current ? CURRENT_NOTE : NOTE;
  const { x, y } = ribbonPoint(laneWave(height, side), height / 2);
  const { face, edge, mark, outlined } = {
    done: {
      face: colors.primary,
      edge: colors.primaryEdge,
      mark: colors.onPrimary,
      outlined: false,
    },
    current: {
      face: colors.accent,
      edge: colors.accentEdge,
      mark: colors.onAccent,
      outlined: false,
    },
    open: { face: colors.surface, edge: colors.primary, mark: colors.primary, outlined: true },
    tested: {
      face: colors.primarySoft,
      edge: colors.primary,
      mark: colors.primary,
      outlined: true,
    },
    locked: {
      face: colors.sunken,
      edge: colors.surfaceEdge,
      mark: colors.textMuted,
      outlined: true,
    },
  }[state];
  const head = (top: number) => ({
    cx: w / 2,
    cy: h / 2 + top,
    rx: w / 2 - 2,
    ry: h / 2 - 3,
    transform: `rotate(${String(TILT)} ${String(w / 2)} ${String(h / 2 + top)})`,
  });
  return (
    <View
      aria-hidden
      pointerEvents="none"
      style={[styles.note, { left: x - w / 2, top: y - h / 2, width: w, height: h + DEPTH }]}
    >
      {current ? (
        <Animated.View
          style={[
            styles.halo,
            {
              left: -HALO,
              top: -HALO,
              width: w + 2 * HALO,
              height: h + 2 * HALO,
              backgroundColor: colors.accent,
            },
            halo,
          ]}
        />
      ) : null}
      <View style={StyleSheet.absoluteFill}>
        <Svg width={w} height={h + DEPTH}>
          <Ellipse {...head(DEPTH)} fill={edge} />
        </Svg>
      </View>
      <Animated.View style={[{ width: w, height: h }, sink]}>
        <Svg width={w} height={h}>
          <Ellipse
            {...head(0)}
            fill={face}
            {...(outlined ? { stroke: edge, strokeWidth: 2.4 } : {})}
          />
        </Svg>
        <View style={styles.icon}>
          <Icon name={icon} color={mark} size={current ? 24 : 20} strokeWidth={2.8} filled />
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  ribbon: { position: 'absolute', left: 0, top: 0 },
  note: { position: 'absolute' },
  halo: { position: 'absolute', borderRadius: '50%' },
  icon: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
});
