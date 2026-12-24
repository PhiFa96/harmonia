import { DURATION, FONT_FAMILIES, RADIUS, SPACE, TOUCH } from '@harmonia/ui';
import { AppText, Icon, ProgressRing, useUiTheme } from '@harmonia/ui/native';
import { Link } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, ReduceMotion } from 'react-native-reanimated';

import { useAuthState } from '@/auth';
import { useLearningState } from '@/state/learning';
import { currentMotivation, useMotivation } from '@/state/motivation';

/** Serie und Tagesziel auf einen Blick; führt zu den Einzelheiten im Profil. */
export function LearningStatus({ detailed = false }: { readonly detailed?: boolean }) {
  const { t } = useTranslation();
  const { colors } = useUiTheme();
  const state = useMotivation();
  const auth = useAuthState();
  useLearningState((s) => s.rows);
  const [, setNow] = useState(0);
  useEffect(() => {
    // Mitternacht setzt das Tagesziel zurück, auch wenn die App offen bleibt.
    const timer = setInterval(() => {
      setNow(Date.now());
    }, 60_000);
    return () => {
      clearInterval(timer);
    };
  }, []);
  if (state.phase !== 'ready' || state.scope !== (auth.session?.user.id ?? 'guest')) return null;

  const { summary, preferences } = currentMotivation();
  const series = t('motivation.series', { count: summary.streak.current });
  const daily = t('motivation.dailyProgress', { xp: summary.todayXP, goal: preferences.dailyGoal });
  const share = Math.min(1, summary.todayXP / preferences.dailyGoal);
  return (
    <Animated.View entering={FadeIn.duration(DURATION.reduced).reduceMotion(ReduceMotion.Never)}>
      <Link href="/profile" asChild>
        <Pressable
          role="link"
          aria-label={`${series}, ${daily}`}
          style={StyleSheet.flatten([styles.status, detailed ? styles.detailed : null])}
        >
          <View style={styles.part}>
            <Icon
              name="flame"
              size={24}
              color={summary.streak.current > 0 ? colors.accent : colors.borderStrong}
              filled={summary.streak.current > 0}
            />
            <AppText variant="small" style={styles.value}>
              {detailed ? series : String(summary.streak.current)}
            </AppText>
          </View>
          <View style={styles.part}>
            <View aria-hidden>
              <ProgressRing
                size={24}
                thickness={5}
                value={share}
                label={t('motivation.dailyTitle')}
                valueText={daily}
                color={share >= 1 ? colors.success : colors.primary}
                trackColor={colors.surfaceEdge}
              />
            </View>
            <AppText variant="small" style={styles.value}>
              {detailed ? daily : `${String(summary.todayXP)}/${String(preferences.dailyGoal)}`}
            </AppText>
          </View>
        </Pressable>
      </Link>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  status: {
    minHeight: TOUCH.min,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.l,
    borderRadius: RADIUS.input,
    paddingHorizontal: SPACE.xs,
  },
  detailed: { flexDirection: 'column', alignItems: 'flex-start', gap: SPACE.m },
  part: { flexDirection: 'row', alignItems: 'center', gap: SPACE.s - 2 },
  value: { fontFamily: FONT_FAMILIES.bold },
});
