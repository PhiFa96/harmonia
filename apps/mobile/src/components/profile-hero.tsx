import type { Wave } from '@harmonia/ui';
import { LAYOUT, RADIUS, SPACE } from '@harmonia/ui';
import { AppText, Button, Icon, StagePanel, useUiTheme } from '@harmonia/ui/native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { useAuthState } from '@/auth';
import { configuredAuth } from '@/auth/config';
import { useDeviceState } from '@/state/device';
import { useProfile } from '@/state/profile';
import { useWide } from './use-wide';

/** Notenzeile hinter dem Kopf: Sie kommt rechts neben dem Text ins Bild, auf dem Handy darunter. */
const RIBBONS = {
  narrow: {
    gap: 10,
    opacity: 0.2,
    wave: (width: number, height: number): Wave => ({
      axis: 'x',
      center: height - SPACE.xl,
      amplitude: SPACE.m,
      length: width * 1.2,
      phase: 2.6,
    }),
  },
  wide: {
    gap: 12,
    opacity: 0.22,
    wave: (width: number, height: number): Wave => ({
      axis: 'x',
      center: 0,
      amplitude: height * 0.66,
      length: width * 1.4,
      phase: -2,
    }),
    notes: [
      { at: 0.7, position: 1 },
      { at: 0.78, position: 3 },
      { at: 0.86, position: 4 },
      { at: 0.94, position: 6, accent: true },
    ],
  },
} as const;

/** Kopf des Profils: Name, Lernziel und für Gäste der Weg zum gesicherten Fortschritt. */
export function ProfileHero() {
  const { t } = useTranslation();
  const { colors } = useUiTheme();
  const router = useRouter();
  const wide = useWide();
  const data = useDeviceState((s) => s.data);
  const session = useAuthState((s) => s.session);
  const owner = session?.user.id ?? 'guest';
  const name = useProfile((s) => (s.scope === owner ? s.data?.settings.displayName : null));
  if (!data) return null;
  const initial = name ? Array.from(name)[0] : undefined;
  const goal = data.goal ? t(`onboarding.goal_${data.goal}`) : '';
  const experience = data.experience ? t(`onboarding.experience_${data.experience}`) : '';
  return (
    <StagePanel
      ribbon={RIBBONS[wide ? 'wide' : 'narrow']}
      style={[styles.stage, wide ? styles.stageWide : null]}
    >
      <View style={[styles.person, wide ? styles.grow : null]}>
        <View aria-hidden style={[styles.avatar, { backgroundColor: colors.accent }]}>
          {initial === undefined ? (
            <Icon name="person" size={36} color={colors.onAccent} filled />
          ) : (
            <AppText variant="display" role="none" tone="onAccent">
              {initial.toLocaleUpperCase()}
            </AppText>
          )}
        </View>
        <View style={styles.texts}>
          <AppText variant="title1" tone="onHero">
            {name ?? t('profile.yours')}
          </AppText>
          <AppText tone="onHeroMuted">
            {wide
              ? t('onboarding.profileSummary', { goal, experience })
              : // Auf dem Handy bricht die Zeile immer um, der Trennpunkt hinge dann am Ende.
                `${goal}\n${experience}`}
          </AppText>
        </View>
      </View>
      {!session && configuredAuth() ? (
        <View style={styles.guest}>
          <AppText variant="small" tone="onHeroMuted" style={styles.hint}>
            {t('profile.guestHint')}
          </AppText>
          <Button
            variant="hero"
            size="medium"
            label={t('profile.guestAction')}
            onPress={() => {
              router.push('/account');
            }}
            style={styles.action}
          />
        </View>
      ) : null}
    </StagePanel>
  );
}

const styles = StyleSheet.create({
  stage: { borderRadius: RADIUS.sheet, padding: SPACE.xl, gap: SPACE.l },
  stageWide: { flexDirection: 'row', alignItems: 'center', gap: SPACE.xxl },
  person: { flexDirection: 'row', alignItems: 'center', gap: SPACE.l },
  grow: { flex: 1 },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: { flex: 1, gap: SPACE.xs },
  guest: { gap: SPACE.m, maxWidth: LAYOUT.maxContentWidth * 0.6 },
  hint: { flexShrink: 1 },
  action: { alignSelf: 'flex-start' },
});
