// Rückmeldung nach dem Prüfen in Richtig- bzw. Falsch-Farbe mit Symbol, Überschrift und Begründung;
// eine nur angesehene Lösung erscheint gelb wie ein Hinweis.
// Steht unten als Leiste über die ganze Breite oder als Karte im Text. Gleitet herein, das Symbol springt
// auf (reduziert: ohne Bewegung). Meldet sich beim Screenreader (Live-Region; iOS per Ansage) und gibt
// Haptik (Erfolg bzw. Warnung, bei einer angesehenen Lösung keine).

import type { ReactNode } from 'react';
import { useEffect, useState } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { AccessibilityInfo, Platform, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';

import { MOTION, RADIUS, SPACE, TOUCH } from '../tokens.ts';
import { scrollStop } from './focus.ts';
import { useHaptics } from './haptics.ts';
import { Icon } from './icons.tsx';
import { KeySurface } from './key-surface.tsx';
import { glideTo, moveTo } from './motion.ts';
import { AppText } from './text.tsx';
import { useUiTheme } from './theme.tsx';

/** `shown`: Die Lösung wurde angesehen; das zählt weder als richtig noch als falsch. */
export type FeedbackKind = 'correct' | 'wrong' | 'shown';

const ICONS = { correct: 'check', wrong: 'close', shown: 'bulb' } as const;

export interface FeedbackBannerProps {
  readonly kind: FeedbackKind;
  readonly title: string;
  /** Ein Satz mit Begründung */
  readonly message: string;
  /** Blendet die Begründung aus, solange der Platz für etwas anderes gebraucht wird. */
  readonly brief?: boolean;
  /** Längere Begründungen scrollen ab dieser Höhe für sich, damit die Aktionen sichtbar bleiben (pt). */
  readonly maxMessageHeight?: number;
  /** Noch einmal anhören (Symbolknopf); braucht replayLabel */
  readonly onReplay?: () => void;
  readonly replayLabel?: string;
  /** Aktionen, z. B. „Weiter“ */
  readonly children?: ReactNode;
  readonly style?: StyleProp<ViewStyle>;
  /** Innenfläche, z. B. für eine Höchstbreite in einer Leiste über das ganze Fenster */
  readonly contentStyle?: StyleProp<ViewStyle>;
  /** Breite Leiste: Die Aktionen stehen rechts neben der Begründung statt darunter, das spart Höhe. */
  readonly across?: boolean;
}

export function FeedbackBanner({
  kind,
  title,
  message,
  brief = false,
  maxMessageHeight,
  onReplay,
  replayLabel,
  children,
  style,
  contentStyle,
  across = false,
}: FeedbackBannerProps) {
  const { colors, reduceMotion } = useUiTheme();
  const haptics = useHaptics();
  const tone = {
    correct: {
      background: colors.successSoft,
      color: colors.success,
      badge: colors.success,
      on: colors.onSuccess,
    },
    wrong: {
      background: colors.dangerSoft,
      color: colors.danger,
      badge: colors.danger,
      on: colors.onDanger,
    },
    shown: {
      background: colors.accentSoft,
      color: colors.accentText,
      badge: colors.accent,
      on: colors.onAccent,
    },
  }[kind];

  useEffect(() => {
    if (kind === 'correct') haptics.success();
    else if (kind === 'wrong') haptics.warning();
    // iOS kennt keine Live-Regionen; dort wird die Rückmeldung angesagt
    if (Platform.OS === 'ios') {
      AccessibilityInfo.announceForAccessibility(`${title}. ${message}`);
    }
  }, [kind, title, message, haptics]);

  // Eigene Werte statt „entering“: Im Web bleiben Elemente damit bis zum Start der Animation unsichtbar
  // und könnten den Fokus nicht annehmen.
  const shift = useSharedValue(reduceMotion ? 0 : MOTION.slideDistance);
  const pop = useSharedValue(reduceMotion ? 1 : 0.4);
  useEffect(() => {
    shift.value = glideTo(0, reduceMotion);
    pop.value = moveTo(1, 'bouncy', reduceMotion);
  }, [pop, reduceMotion, shift]);
  const sliding = useAnimatedStyle(() => ({ transform: [{ translateY: shift.value }] }));
  const popping = useAnimatedStyle(() => ({ transform: [{ scale: pop.value }] }));

  const [messageHeight, setMessageHeight] = useState(0);
  const overflows = maxMessageHeight !== undefined && messageHeight > maxMessageHeight + 1;
  const badge = (
    <Animated.View style={[styles.badge, { backgroundColor: tone.badge }, popping]}>
      <Icon name={ICONS[kind]} color={tone.on} size={26} strokeWidth={3.2} />
    </Animated.View>
  );
  const heading = (
    <AppText variant="title2" style={[across ? null : styles.title, { color: tone.color }]}>
      {title}
    </AppText>
  );
  const again =
    onReplay && replayLabel ? (
      <KeySurface
        role="button"
        aria-label={replayLabel}
        onPress={onReplay}
        face={colors.surface}
        edge={colors.surfaceEdge}
        radius={RADIUS.full}
        style={styles.replay}
      >
        <Icon name="speaker" color={tone.color} />
      </KeySurface>
    ) : null;
  const reason = brief ? null : maxMessageHeight === undefined ? (
    <AppText>{message}</AppText>
  ) : (
    <ScrollView
      style={[styles.scroll, { maxHeight: maxMessageHeight }]}
      onContentSizeChange={(_, height) => {
        setMessageHeight(height);
      }}
      {...scrollStop(overflows)}
    >
      <AppText>{message}</AppText>
    </ScrollView>
  );
  return (
    <Animated.View
      aria-live="polite"
      style={[styles.banner, { backgroundColor: tone.background }, style, sliding]}
    >
      {across ? (
        <View style={[styles.across, contentStyle]}>
          {badge}
          <View style={styles.reason}>
            {heading}
            {reason}
          </View>
          {again}
          {children}
        </View>
      ) : (
        <View style={[styles.content, contentStyle]}>
          <View style={styles.row}>
            {badge}
            {heading}
            {again}
          </View>
          {reason}
          {children}
        </View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  banner: { borderRadius: RADIUS.card, padding: SPACE.l + SPACE.xs },
  content: { gap: SPACE.m },
  row: { flexDirection: 'row', alignItems: 'center', gap: SPACE.m },
  across: { flexDirection: 'row', alignItems: 'center', gap: SPACE.l },
  reason: { flex: 1, gap: SPACE.xs },
  badge: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { flex: 1 },
  replay: {
    width: TOUCH.min,
    height: TOUCH.min,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: { flexGrow: 0 },
});
