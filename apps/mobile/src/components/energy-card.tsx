import { SPACE } from '@harmonia/ui';
import { AppText, Button, Card, ProgressBar } from '@harmonia/ui/native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { refreshAccess, useAccess } from '@/access/state';
import { useLocale } from '@/i18n';
import { legalReady } from '@/legal/config';
import { IconTile } from './entry-card';

/** Lernenergie; erscheint nur, wenn es etwas zu kaufen gibt und der Vorrat deshalb begrenzt ist. */
export function EnergyCard({ offer = true }: { offer?: boolean }) {
  const { t } = useTranslation();
  const router = useRouter();
  const locale = useLocale();
  const { status: checked, last, loading, error } = useAccess();
  // Während der Prüfung steht der letzte Stand da. Sonst wächst die Karte danach und schiebt die Seite nach unten.
  const status = checked ?? (loading ? last : null);
  // Ohne freigegebene Rechtstexte gibt es nichts zu kaufen; das steht schon vor der Prüfung fest.
  if (!legalReady() || (status && !status.policy.checkoutEnabled)) return null;
  const total = status?.policy.energyCapacity ?? 0;
  const remaining = status?.remaining ?? null;
  const level = !status
    ? t(loading ? 'paywall.loading' : 'paywall.accessError')
    : remaining === null
      ? t('paywall.unlimited')
      : t('paywall.remaining', { count: remaining, total });
  return (
    <Card style={styles.card}>
      <View style={styles.head}>
        <IconTile icon={status && remaining === null ? 'infinity' : 'bolt'} />
        <View style={styles.texts}>
          <AppText variant="title3">{t('paywall.energy')}</AppText>
          <AppText tone="muted" {...(status ? { 'aria-live': 'polite' as const } : {})}>
            {level}
          </AppText>
        </View>
      </View>
      {status && remaining !== null ? (
        <>
          <ProgressBar
            label={t('paywall.energy')}
            value={total > 0 ? remaining / total : 0}
            valueText={level}
          />
          {remaining < total ? (
            <AppText>
              {t('paywall.nextEnergy', {
                time: new Intl.DateTimeFormat(locale, {
                  hour: '2-digit',
                  minute: '2-digit',
                }).format(new Date(status.resetAt)),
              })}
            </AppText>
          ) : null}
          <AppText variant="footnote" tone="muted">
            {t('paywall.refill', { minutes: status.policy.energyRefillSeconds / 60 })}
          </AppText>
          <AppText variant="footnote" tone="muted">
            {t('paywall.reservation')}
          </AppText>
        </>
      ) : null}
      {error ? (
        <Button
          variant="secondary"
          size="medium"
          label={t('billing.refresh')}
          onPress={() => void refreshAccess()}
        />
      ) : null}
      {offer ? (
        <Button
          variant="secondary"
          size="medium"
          label={t('paywall.title')}
          onPress={() => {
            router.push({ pathname: '/paywall', params: { reason: 'settings' } });
          }}
        />
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: SPACE.m },
  head: { flexDirection: 'row', alignItems: 'center', gap: SPACE.m },
  texts: { flex: 1 },
});
