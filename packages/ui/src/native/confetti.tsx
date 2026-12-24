// Feier: Noten, Punkte und Notenköpfe springen einmal nach oben und fallen aus dem Bild. Dauert 900 ms,
// wiederholt sich nicht und liegt über dem Inhalt, ohne Berührungen abzufangen. Bei „Bewegung
// reduzieren“ entfällt sie ganz; die Bedeutung trägt immer der Text darunter.

import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import type { SharedValue } from 'react-native-reanimated';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Ellipse, Path } from 'react-native-svg';

import { roundedRect } from '../shape.ts';
import type { ColorTokens } from '../tokens.ts';
import { DURATION } from '../tokens.ts';
import { useUiTheme } from './theme.tsx';

type Shape = 'head' | 'eighth' | 'bar';
type Tone = 'primary' | 'accent' | 'success' | 'primarySoft';

interface Piece {
  readonly shape: Shape;
  readonly tone: Tone;
  /** Startrichtung: −1 (links) bis 1 (rechts) */
  readonly side: number;
  /** Höhe des Sprungs als Anteil der Fläche */
  readonly lift: number;
  readonly spin: number;
  readonly size: number;
  /** Verzögerung als Anteil der Gesamtdauer */
  readonly delay: number;
}

const SHAPES: readonly Shape[] = ['head', 'eighth', 'bar'];
const TONES: readonly Tone[] = ['accent', 'primary', 'success', 'primarySoft'];
const COUNT = 26;

/** Feste, gut gemischte Verteilung (goldener Schnitt) statt Zufall: jedes Mal gleich, nie klumpig. */
const PIECES: readonly Piece[] = Array.from({ length: COUNT }, (_, index) => {
  const golden = (index * 0.618034) % 1;
  const silver = (index * 0.414214) % 1;
  return {
    shape: SHAPES[index % SHAPES.length] ?? 'head',
    tone: TONES[index % TONES.length] ?? 'accent',
    side: golden * 2 - 1,
    lift: 0.45 + silver * 0.5,
    spin: (golden > 0.5 ? 1 : -1) * (120 + silver * 260),
    size: 16 + Math.round(silver * 10),
    delay: golden * 0.12,
  };
});

export interface ConfettiProps {
  /** Fläche, in der gefeiert wird (pt) */
  readonly width: number;
  readonly height: number;
}

export function Confetti({ width, height }: ConfettiProps) {
  const { colors, reduceMotion } = useUiTheme();
  const time = useSharedValue(0);
  useEffect(() => {
    if (!reduceMotion)
      time.value = withTiming(1, { duration: DURATION.celebrate, easing: Easing.linear });
  }, [reduceMotion, time]);
  if (reduceMotion || width <= 0 || height <= 0) return null;
  return (
    <View aria-hidden pointerEvents="none" style={StyleSheet.absoluteFill}>
      {PIECES.map((piece, index) => (
        <Particle
          key={index}
          piece={piece}
          color={toneColor(piece.tone, colors)}
          time={time}
          width={width}
          height={height}
        />
      ))}
    </View>
  );
}

function toneColor(tone: Tone, colors: ColorTokens): string {
  return colors[tone];
}

function Particle({
  piece,
  color,
  time,
  width,
  height,
}: {
  readonly piece: Piece;
  readonly color: string;
  readonly time: SharedValue<number>;
  readonly width: number;
  readonly height: number;
}) {
  const { side, lift, spin, delay, size } = piece;
  const style = useAnimatedStyle(() => {
    const p = Math.max(0, (time.value - delay) / (1 - delay));
    // Wurf nach oben und Fall: Scheitel bei knapp der Hälfte der Zeit
    const rise = 4 * lift * p * (1 - p * 1.08);
    return {
      opacity: p <= 0 || p >= 1 ? 0 : p > 0.78 ? (1 - p) / 0.22 : 1,
      transform: [
        { translateX: width / 2 - size / 2 + side * width * 0.52 * Math.sqrt(p) },
        { translateY: height * (0.92 - rise) },
        { rotate: `${String(spin * p)}deg` },
      ],
    };
  });
  return (
    <Animated.View style={[styles.piece, style]}>
      <Svg width={size} height={size} viewBox="0 0 24 24">
        {piece.shape === 'head' ? (
          <Ellipse cx={12} cy={12} rx={9} ry={6.5} transform="rotate(-20 12 12)" fill={color} />
        ) : piece.shape === 'bar' ? (
          <Path d={roundedRect(4, 7, 16, 10, 3)} fill={color} />
        ) : (
          <>
            <Ellipse cx={8} cy={18} rx={5} ry={3.8} transform="rotate(-20 8 18)" fill={color} />
            <Path
              d="M11.4 17V3c1 3.6 6.2 4.2 6.2 9.2"
              stroke={color}
              strokeWidth={2.6}
              fill="none"
            />
          </>
        )}
      </Svg>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  piece: { position: 'absolute', left: 0, top: 0 },
});
