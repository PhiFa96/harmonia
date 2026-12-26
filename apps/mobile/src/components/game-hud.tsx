// Bausteine für den Spielstand von Theorie-Rush und Duell: Uhr, Punkte und die drei erlaubten Fehler.

import { DURATION, SPACE } from '@harmonia/ui';
import { AppText, Chip, Icon, ProgressBar, fadeTo, moveTo, useUiTheme } from '@harmonia/ui/native';
import type { ReactNode } from 'react';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay } from 'react-native-reanimated';

import { QuarterNote } from './quarter-note';

/** So viele Fehler beenden einen Lauf. */
export const LIVES = 3;
/** Ab hier (Sekunden) wird die Uhr rot und schlägt jede Sekunde kurz aus. */
export const URGENT = 10;

/** Restzeit als „2:05“ */
export function clockText(seconds: number): string {
  return `${String(Math.floor(seconds / 60))}:${String(seconds % 60).padStart(2, '0')}`;
}

/** Drei Felder; das mittlere bleibt in der Mitte, auch wenn die Zahlen links und rechts wachsen. */
export function HudRow({
  left,
  center,
  right,
}: {
  readonly left: ReactNode;
  readonly center?: ReactNode;
  readonly right: ReactNode;
}) {
  return (
    <View style={styles.row}>
      <View style={styles.left}>{left}</View>
      {center}
      <View style={styles.right}>{right}</View>
    </View>
  );
}

/** Restzeit mit Uhrsymbol */
export function GameClock({
  seconds,
  label,
  testID,
}: {
  readonly seconds: number;
  /** Vollständiger Satz für den Screenreader */
  readonly label: string;
  readonly testID: string;
}) {
  const { colors, reduceMotion } = useUiTheme();
  const urgent = seconds <= URGENT;
  const beat = useSharedValue(1);
  useEffect(() => {
    if (!urgent || seconds === 0 || reduceMotion) return;
    beat.value = 1.16;
    beat.value = moveTo(1, 'gentle', false);
  }, [beat, reduceMotion, seconds, urgent]);
  const beating = useAnimatedStyle(() => ({ transform: [{ scale: beat.value }] }));
  return (
    <View role="timer" accessible aria-label={label} testID={testID} style={styles.clock}>
      <Icon name="clock" size={22} color={urgent ? colors.danger : colors.textMuted} />
      <Animated.View style={beating}>
        <AppText
          variant="title2"
          role="none"
          tone={urgent ? 'danger' : 'default'}
          style={styles.figures}
        >
          {clockText(seconds)}
        </AppText>
      </Animated.View>
    </View>
  );
}

/** Restzeit als Balken; die Uhr darüber nennt sie schon dem Screenreader. */
export function TimeBar({
  seconds,
  total,
  label,
}: {
  readonly seconds: number;
  /** Dauer des ganzen Durchgangs in Sekunden */
  readonly total: number;
  readonly label: string;
}) {
  return (
    <View aria-hidden>
      <ProgressBar
        value={seconds / total}
        tone={seconds <= URGENT ? 'danger' : 'primary'}
        label={label}
        style={styles.time}
      />
    </View>
  );
}

/** Punktestand; kommen Punkte dazu, springt der Zuwachs kurz daneben auf. */
export function ScoreCount({
  score,
  text,
  gainBefore = false,
}: {
  readonly score: number;
  readonly text: string;
  /** Zuwachs links statt rechts, wenn der Stand am rechten Rand steht */
  readonly gainBefore?: boolean;
}) {
  const [gain, setGain] = useState({ total: score, points: 0 });
  if (gain.total !== score) setGain({ total: score, points: score - gain.total });
  return (
    // Nur so breit wie die Zahl, damit der Zuwachs direkt daneben steht
    <View aria-hidden style={gainBefore ? styles.countEnd : styles.countStart}>
      <AppText variant="title2" role="none" style={styles.figures}>
        {text}
      </AppText>
      {gain.points > 0 ? <Gain key={gain.total} points={gain.points} before={gainBefore} /> : null}
    </View>
  );
}

function Gain({ points, before }: { readonly points: number; readonly before: boolean }) {
  const { reduceMotion } = useUiTheme();
  const drop = useSharedValue(reduceMotion ? 0 : SPACE.m);
  const opacity = useSharedValue(1);
  useEffect(() => {
    drop.value = moveTo(0, 'bouncy', reduceMotion);
    opacity.value = withDelay(DURATION.celebrate - DURATION.fade, fadeTo(0, reduceMotion));
  }, [drop, opacity, reduceMotion]);
  const rising = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: drop.value }],
  }));
  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.gain, before ? styles.gainBefore : styles.gainAfter, rising]}
    >
      <Chip tone="success" label={`+${String(points)}`} />
    </Animated.View>
  );
}

/** Eine Note je erlaubtem Fehler: Nach einem Fehler kippt sie um und ist nur noch ein Umriss. */
export function Lives({
  used,
  gap = 7,
}: {
  readonly used: number;
  /** Linienabstand, zu dem die Noten passen (pt) */
  readonly gap?: number;
}) {
  return (
    // Der Kopf sitzt in der Mitte der Zeichenfläche; darunter ist sie leer.
    <View aria-hidden style={[styles.lives, { height: 4 * gap }]}>
      {Array.from({ length: LIVES }, (_, index) => (
        <Life key={index} gap={gap} lost={index >= LIVES - used} />
      ))}
    </View>
  );
}

function Life({ gap, lost }: { readonly gap: number; readonly lost: boolean }) {
  const { colors, reduceMotion } = useUiTheme();
  const tilt = useSharedValue(lost ? 1 : 0);
  useEffect(() => {
    tilt.value = moveTo(lost ? 1 : 0, 'bouncy', reduceMotion);
  }, [lost, reduceMotion, tilt]);
  const tilting = useAnimatedStyle(() => ({
    transform: [{ rotate: `${String(tilt.value * 24)}deg` }],
  }));
  return (
    <Animated.View style={tilting}>
      <QuarterNote gap={gap} up hollow={lost} color={lost ? colors.borderStrong : colors.primary} />
    </Animated.View>
  );
}

/** Nur für den Screenreader: liest vor, was die Anzeige als Zahlen und Noten zeigt. */
export function LiveText({ children }: { readonly children: string }) {
  return (
    <AppText aria-live="polite" style={styles.spoken}>
      {children}
    </AppText>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: SPACE.m, minHeight: 32 },
  left: { flex: 1, alignItems: 'flex-start' },
  right: { flex: 1, alignItems: 'flex-end' },
  clock: { flexDirection: 'row', alignItems: 'center', gap: SPACE.s },
  // Gleich breite Ziffern, damit nichts springt, während Zeit und Punkte laufen
  figures: { fontVariant: ['tabular-nums'] },
  time: { height: 8 },
  countStart: { alignSelf: 'flex-start' },
  countEnd: { alignSelf: 'flex-end' },
  gain: { position: 'absolute', top: 0 },
  gainAfter: { left: '100%', marginLeft: SPACE.xs },
  gainBefore: { right: '100%', marginRight: SPACE.xs },
  lives: { flexDirection: 'row', gap: SPACE.s, marginRight: SPACE.xs },
  spoken: { position: 'absolute', width: 1, height: 1, overflow: 'hidden' },
});
