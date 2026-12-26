import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'expo-router';
import { SPACE } from '@harmonia/ui';
import { AppText, Icon, KeyCard, useUiTheme } from '@harmonia/ui/native';
import { StyleSheet, View } from 'react-native';
import { bank, initializePlacement, usePlacementState } from '@/state/placement';
import { useDeviceState } from '@/state/device';
import { PlacementStatus } from './placement-status';
import { useLearningState } from '@/state/learning';
import { useAuthState } from '@/auth';
import { EMPTY_PLACEMENT } from '@/placement/model';
import { IconTile } from './entry-card';

/**
 * Einstufungstest auf der Startseite, solange er dort hilft: vor der ersten geschafften Lektion, wenn er
 * gewünscht ist oder gerade pausiert. Danach steht er im Profil.
 */
export function PlacementEntry() {
  const { t } = useTranslation(),
    { colors } = useUiTheme(),
    router = useRouter(),
    store = usePlacementState();
  const learning = useLearningState(),
    owner = useAuthState((s) => s.session?.user.id ?? 'guest');
  const { active, last } =
    learning.phase === 'ready' && learning.scope === owner ? store.data : EMPTY_PLACEMENT;
  const requested = useDeviceState((s) => s.data?.placement === 'requested');
  useEffect(() => {
    void initializePlacement();
  }, []);
  const started = learning.path.some((unit) => unit.completed > 0);
  if (!bank.areas.length || (!active && (last || (started && !requested)))) return null;
  const action = t(active ? 'placement.resume' : 'placement.open');
  return (
    <>
      <KeyCard
        label={action}
        face={colors.surface}
        edge={colors.surfaceEdge}
        border={colors.surfaceEdge}
        onPress={() => {
          router.push('/placement');
        }}
        style={styles.card}
      >
        <IconTile icon="target" />
        <View style={styles.texts}>
          <AppText variant="title3">{t('placement.title')}</AppText>
          <AppText variant="small" tone="muted">
            {t(active ? 'placement.paused' : requested ? 'placement.requested' : 'placement.offer')}
          </AppText>
          <AppText variant="small" tone="primary">
            {action}
          </AppText>
        </View>
        <Icon name="chevronRight" color={colors.primary} />
      </KeyCard>
      <PlacementStatus />
    </>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: SPACE.m, padding: SPACE.l },
  texts: { flex: 1, gap: SPACE.xs },
});
