import { SPACE } from '@harmonia/ui';
import type { RibbonNote } from '@harmonia/ui/native';
import { AppText, Button, Card, ListGroup, ListItem } from '@harmonia/ui/native';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Linking, StyleSheet } from 'react-native';

import { useAccess } from '@/access/state';
import { refreshBilling, restoreBilling, useBilling } from '@/billing/state';
import { BannerStage, BannerTitle } from '@/components/banner-stage';
import { SubPage } from '@/components/sub-page';
import { useLocale } from '@/i18n';

/** Aufsteigende Töne bis zur gelben Note */
const NOTES: readonly Omit<RibbonNote, 'at'>[] = [
  { position: 0 },
  { position: 2 },
  { position: 4 },
  { position: 6, accent: true },
];

/** Abonnement: oben der eigene Zugang und der nächste Schritt, darunter die selteneren Aktionen. */
export default function SubscriptionScreen() {
  const { t } = useTranslation();
  const locale = useLocale();
  const router = useRouter();
  const state = useBilling();
  const access = useAccess((current) => current.status);
  const [linkError, setLinkError] = useState(false);
  useEffect(() => {
    setLinkError(false);
  }, [state.actor]);
  const active =
    state.status?.entitlements.filter((e) => e.active && Date.parse(e.expires_at) > Date.now()) ??
    [];
  // Ist der Kauf auf diesem Gerät nicht eingerichtet, kennt nur der Server den Zugang, z. B. aus einem
  // Abo, das auf dem Handy abgeschlossen wurde.
  const tier = active.some((e) => e.entitlement === 'max')
    ? 'max'
    : active.length
      ? 'premium'
      : state.status
        ? 'free'
        : (access?.tier ?? 'free');
  const guest = state.phase === 'guest';
  const locked = state.busy || state.phase === 'loading';
  const unconfigured = state.phase === 'unconfigured' || state.status?.configured === false;
  const managementUrl = state.customer?.managementUrl ?? null;
  const manage = () => {
    if (managementUrl)
      void Linking.openURL(managementUrl).catch(() => {
        setLinkError(true);
      });
  };
  const action = guest ? (
    <Button
      variant="hero"
      label={t('billing.signIn')}
      onPress={() => {
        router.push('/account');
      }}
    />
  ) : !active.length ? (
    <Button
      variant="hero"
      label={t('paywall.title')}
      onPress={() => {
        router.push({ pathname: '/paywall', params: { reason: 'settings' } });
      }}
    />
  ) : managementUrl ? (
    <Button variant="hero" label={t('billing.manage')} disabled={state.busy} onPress={manage} />
  ) : undefined;
  return (
    <SubPage title={t('billing.title')} intro={t('billing.accountBound')}>
      <BannerStage notes={NOTES} wide={false} action={action}>
        {guest || state.status || access ? (
          <BannerTitle>{t('billing.status', { tier: t(`billing.tier_${tier}`) })}</BannerTitle>
        ) : null}
        {guest ? <AppText tone="onHeroMuted">{t('billing.signInBody')}</AppText> : null}
        {active.map((e) => (
          <AppText key={e.entitlement} tone="onHeroMuted">
            {t(e.will_renew === false && !e.billing_issue ? 'billing.ends' : 'billing.validUntil', {
              date: new Intl.DateTimeFormat(locale, { dateStyle: 'long' }).format(
                new Date(e.expires_at),
              ),
            })}
          </AppText>
        ))}
        {state.phase === 'loading' ? (
          <AppText tone="onHeroMuted" aria-live="polite">
            {t('billing.loading')}
          </AppText>
        ) : null}
        {!guest && unconfigured ? (
          <AppText tone="onHeroMuted">{t('billing.unconfigured')}</AppText>
        ) : null}
        {state.phase === 'error' ? (
          <AppText tone="onHeroMuted" aria-live="polite">
            {t('billing.error')}
          </AppText>
        ) : null}
        {state.customer?.active || active.length ? (
          <AppText tone="onHeroMuted">{t('billing.manageExisting')}</AppText>
        ) : null}
      </BannerStage>
      {active.some((e) => e.billing_issue) ? (
        <Card style={styles.notes}>
          <AppText role="alert">{t('billing.billingIssue')}</AppText>
        </Card>
      ) : null}
      {state.notice || linkError ? (
        <Card style={styles.notes}>
          {state.notice ? (
            <AppText aria-live="polite">{t(`billing.${state.notice}`)}</AppText>
          ) : null}
          {linkError ? <AppText role="alert">{t('billing.linkError')}</AppText> : null}
        </Card>
      ) : null}
      {guest ? null : (
        <ListGroup>
          {managementUrl && !active.length ? (
            <ListItem
              icon="sliders"
              label={t('billing.manage')}
              disabled={state.busy}
              onPress={manage}
            />
          ) : null}
          {state.phase === 'unconfigured' ? null : (
            <>
              <ListItem
                icon="crown"
                label={t('billing.restore')}
                description={t('billing.restoreBody')}
                disabled={locked}
                onPress={() => void restoreBilling()}
              />
              <ListItem
                icon="refresh"
                label={t('billing.refresh')}
                disabled={locked}
                onPress={() => void refreshBilling()}
              />
            </>
          )}
          <ListItem
            icon="document"
            label={t('withdrawal.title')}
            onPress={() => {
              router.push('/withdraw');
            }}
            last
          />
        </ListGroup>
      )}
      {state.status?.simulation ? (
        <AppText variant="footnote" tone="muted">
          {t('billing.simulation')}
        </AppText>
      ) : null}
    </SubPage>
  );
}

const styles = StyleSheet.create({ notes: { gap: SPACE.s } });
