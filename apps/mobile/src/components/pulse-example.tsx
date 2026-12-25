import { rhythmBeatCount } from '@harmonia/exercises';
import type { RhythmItem } from '@harmonia/exercises';
import { RADIUS, SPACE, TOUCH } from '@harmonia/ui';
import { AppText, moveTo, useUiTheme } from '@harmonia/ui/native';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';

/** So weit springt die Zählzeit hoch, die gerade klingt (pt). */
const HOP = 6;

/** Gleichmäßige Zählzeiten; die Eins ist kräftiger. Beim Abspielen springt die klingende hoch und wird gelb. */
export function PulseExample({
  item,
  beat = null,
}: {
  readonly item: RhythmItem;
  /** Gerade klingende Zählzeit ab 0 */
  readonly beat?: number | null;
}) {
  const { t } = useTranslation();
  const count = rhythmBeatCount(item);
  return (
    <View style={styles.container}>
      <View
        accessible
        role="img"
        aria-label={t('exercise.pulseDescription', { count, bpm: item.bpm })}
        testID="pulse-example"
      >
        <View aria-hidden importantForAccessibility="no-hide-descendants" style={styles.row}>
          {Array.from({ length: count }, (_, index) => (
            <Beat key={index} number={index + 1} sounding={beat === index} />
          ))}
        </View>
      </View>
      <AppText variant="small" tone="muted">
        {t('exercise.pulseGroup', { count, bpm: item.bpm })}
      </AppText>
    </View>
  );
}

function Beat({ number, sounding }: { readonly number: number; readonly sounding: boolean }) {
  const { colors, reduceMotion } = useUiTheme();
  const hop = useSharedValue(0);
  useEffect(() => {
    hop.value = moveTo(sounding ? 1 : 0, 'firm', reduceMotion);
  }, [hop, reduceMotion, sounding]);
  const movement = useAnimatedStyle(() => ({
    transform: [{ translateY: reduceMotion ? 0 : -HOP * hop.value }],
  }));
  const first = number === 1;
  const look = sounding
    ? { backgroundColor: colors.accent, borderColor: colors.accentEdge }
    : first
      ? { backgroundColor: colors.primarySoft, borderColor: colors.primary }
      : { backgroundColor: colors.surface, borderColor: colors.surfaceEdge };
  return (
    <Animated.View style={[styles.beat, look, movement]}>
      <AppText
        variant="title2"
        role="none"
        style={{ color: sounding ? colors.onAccent : first ? colors.primaryText : colors.text }}
      >
        {String(number)}
      </AppText>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: { gap: SPACE.m, paddingTop: HOP },
  row: { flexDirection: 'row', gap: SPACE.s, justifyContent: 'center' },
  beat: {
    flex: 1,
    maxWidth: 96,
    minHeight: TOUCH.buttonLarge + SPACE.s,
    borderWidth: 2,
    borderBottomWidth: 5,
    borderRadius: RADIUS.control,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
