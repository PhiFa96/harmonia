import type { RhythmItem } from '@harmonia/exercises';
import { rhythmBeatCount } from '@harmonia/exercises';
import type { ColorTokens } from '@harmonia/ui';
import { DURATION, FONT_FAMILIES, KEY, RADIUS, SPACE } from '@harmonia/ui';
import { AppText, Icon, moveTo, useHaptics, useUiTheme } from '@harmonia/ui/native';
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import type { ViewInstance } from 'react-native';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { RhythmTrack } from './rhythm-track';
import type { RhythmPhase } from './use-rhythm-recording';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface Props {
  readonly item: RhythmItem;
  readonly phase: RhythmPhase;
  /** Laufender Grundschlag, ab 1 */
  readonly beat: number;
  readonly taps: readonly number[];
  readonly startLabel: string;
  readonly hint: string;
  readonly onStart: () => void;
  readonly onTap: () => void;
}

interface PadLook {
  readonly face: string;
  readonly edge: string;
  readonly text: string;
  readonly mark: string;
}

/** Violett zum Starten, dunkel beim Einzählen, gelb solange es gilt, danach wieder ruhig. */
function padLook(phase: RhythmPhase, c: ColorTokens): PadLook {
  switch (phase) {
    case 'idle':
      return { face: c.primary, edge: c.primaryEdge, text: c.onPrimary, mark: c.onPrimary };
    case 'preparing':
    case 'count-in':
      return { face: c.heroDeep, edge: c.heroDeep, text: c.onHero, mark: c.onHeroMuted };
    case 'recording':
      return { face: c.accent, edge: c.accentEdge, text: c.onAccent, mark: c.onAccent };
    case 'complete':
      return { face: c.surface, edge: c.surfaceEdge, text: c.text, mark: c.primary };
  }
}

/**
 * Eine große Taste für den ganzen Ablauf: starten, einzählen, tippen. Zeiger und Fokus bleiben dabei auf
 * derselben Stelle, damit der erste Anschlag nicht am Weg zum Knopf scheitert. Nach der Aufnahme ist sie
 * gesperrt; ein Anschlag zu viel darf keinen neuen Durchlauf starten.
 */
export function RhythmPad({ item, phase, beat, taps, startLabel, hint, onStart, onTap }: Props) {
  const { t } = useTranslation();
  const { colors, reduceMotion } = useUiTheme();
  const haptics = useHaptics();
  const pad = useRef<ViewInstance>(null);
  const current = useRef({ phase, onTap });
  current.current = { phase, onTap };
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const element = pad.current as unknown as HTMLElement | null;
    if (!element) return;
    // Der Anschlag zählt beim Drücken, nicht erst beim Loslassen.
    const pointer = (event: PointerEvent) => {
      if (current.current.phase === 'idle' || event.button !== 0 || !event.isPrimary) return;
      event.preventDefault();
      current.current.onTap();
    };
    const key = (event: KeyboardEvent) => {
      if (current.current.phase === 'idle') return;
      if (![' ', 'Enter'].includes(event.key) || event.altKey || event.ctrlKey || event.metaKey)
        return;
      event.preventDefault();
      event.stopPropagation();
      if (!event.repeat) current.current.onTap();
    };
    const click = (event: MouseEvent) => {
      if (current.current.phase !== 'idle' && event.detail === 0) current.current.onTap();
    };
    element.addEventListener('pointerdown', pointer);
    element.addEventListener('keydown', key, true);
    element.addEventListener('click', click);
    return () => {
      element.removeEventListener('pointerdown', pointer);
      element.removeEventListener('keydown', key, true);
      element.removeEventListener('click', click);
    };
  }, []);
  const enabled = phase === 'idle' || phase === 'recording';
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    // Nur das Attribut: Ein gesperrter Knopf verlöre im Browser den Fokus, und die Leertaste liefe ins Leere.
    const element = pad.current as unknown as HTMLElement | null;
    element?.setAttribute('aria-disabled', String(!enabled));
  }, [enabled]);

  const sink = useSharedValue(0);
  const flash = useSharedValue(0);
  const pop = useSharedValue(1);
  const count = taps.length;
  useEffect(() => {
    if (count === 0) return;
    flash.value = withSequence(
      withTiming(1, { duration: 0, reduceMotion: ReduceMotion.Never }),
      withTiming(0, { duration: DURATION.state, reduceMotion: ReduceMotion.Never }),
    );
    if (!reduceMotion)
      sink.value = withSequence(withTiming(KEY.travel, { duration: 40 }), moveTo(0, 'firm', false));
  }, [count, flash, reduceMotion, sink]);
  useEffect(() => {
    if (phase !== 'count-in' || reduceMotion) return;
    pop.value = withSequence(withTiming(1.18, { duration: 0 }), moveTo(1, 'firm', false));
  }, [beat, phase, pop, reduceMotion]);

  const look = padLook(phase, colors);
  const pressed = phase === 'count-in' || phase === 'preparing';
  const surface = useAnimatedStyle(() => ({
    transform: [{ translateY: pressed ? KEY.travel : sink.value }],
    boxShadow: `0px ${String(KEY.edge - (pressed ? KEY.travel : sink.value))}px 0px ${look.edge}`,
  }));
  const flashStyle = useAnimatedStyle(() => ({ opacity: flash.value * 0.45 }));
  const popStyle = useAnimatedStyle(() => ({ transform: [{ scale: pop.value }] }));
  const idle = phase === 'idle';
  const label = idle ? startLabel : t('exercise.rhythmTap');
  const start = () => {
    // Safari gibt einer angeklickten Taste keinen Fokus; ohne ihn würde die Leertaste die Seite scrollen.
    if (Platform.OS === 'web')
      (pad.current as unknown as HTMLElement | null)?.focus({ preventScroll: true });
    onStart();
  };
  const activate = () => {
    if (idle) start();
    else onTap();
  };
  return (
    <AnimatedPressable
      ref={pad}
      testID="rhythm-tap-pad"
      role="button"
      aria-label={label}
      accessibilityHint={hint}
      accessibilityActions={[{ name: 'activate', label }]}
      onAccessibilityAction={(event) => {
        if (event.nativeEvent.actionName === 'activate') activate();
      }}
      {...(idle ? { onPress: start } : {})}
      {...(Platform.OS === 'web'
        ? { tabIndex: phase === 'complete' ? -1 : 0 }
        : {
            'aria-disabled': !enabled,
            disabled: !enabled,
            onPressIn: () => {
              haptics.tap();
              onTap();
            },
          })}
      style={[
        styles.pad,
        {
          backgroundColor: look.face,
          borderColor: phase === 'complete' ? colors.surfaceEdge : look.face,
        },
        surface,
      ]}
    >
      <Animated.View
        aria-hidden
        style={[StyleSheet.absoluteFill, { backgroundColor: colors.onHero }, flashStyle]}
      />
      {idle ? (
        <View style={styles.start}>
          <Icon name="metronome" size={40} color={look.text} strokeWidth={1.8} />
          <AppText variant="title2" role="none" style={{ color: look.text }}>
            {startLabel}
          </AppText>
        </View>
      ) : (
        <>
          <Beats
            count={rhythmBeatCount(item)}
            current={phase === 'complete' ? rhythmBeatCount(item) : beat}
            color={phase === 'complete' ? colors.primary : look.text}
          />
          <View style={styles.middle}>
            {phase === 'count-in' ? (
              <Animated.View style={popStyle}>
                <AppText style={[styles.number, { color: look.text }]}>{String(beat)}</AppText>
              </Animated.View>
            ) : (
              <AppText variant="title1" role="none" style={{ color: look.text }}>
                {phase === 'recording'
                  ? t('exercise.rhythmTap')
                  : phase === 'complete'
                    ? t('exercise.rhythmTaps', { count })
                    : '…'}
              </AppText>
            )}
          </View>
          <View style={styles.track}>
            <RhythmTrack
              item={item}
              line={phase === 'complete' ? colors.borderStrong : look.mark}
              marks={taps.map((ms) => ({ ms, color: look.mark }))}
            />
          </View>
        </>
      )}
    </AnimatedPressable>
  );
}

/** Grundschläge des Takts; die schon gezählten sind gefüllt. */
function Beats({
  count,
  current,
  color,
}: {
  readonly count: number;
  readonly current: number;
  readonly color: string;
}) {
  return (
    <View style={styles.beats}>
      {Array.from({ length: count }, (_, index) => (
        <View
          key={index}
          style={[
            styles.beat,
            { borderColor: color },
            index < current ? { backgroundColor: color } : null,
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  pad: {
    height: 196,
    borderRadius: RADIUS.sheet,
    borderWidth: 2,
    marginBottom: KEY.edge,
    padding: SPACE.l,
    overflow: 'hidden',
  },
  start: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: SPACE.m },
  beats: { flexDirection: 'row', justifyContent: 'center', gap: SPACE.m, height: 12 },
  beat: { width: 12, height: 12, borderRadius: 6, borderWidth: 2 },
  middle: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  number: { fontFamily: FONT_FAMILIES.extrabold, fontSize: 72, lineHeight: 80 },
  track: { height: 32 },
});
