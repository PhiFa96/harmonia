import type { Wave } from '@harmonia/ui';
import { LAYOUT, RADIUS, SPACE } from '@harmonia/ui';
import { AppText, Button, Card, Icon, Segments, Stage, useUiTheme } from '@harmonia/ui/native';
import Constants from 'expo-constants';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Linking, StyleSheet, View } from 'react-native';

import { refreshAccess, useAccess } from '@/access/state';
import { trackAnalytics } from '@/analytics/track';
import { purchaseBilling, refreshBilling, restoreBilling, useBilling } from '@/billing/state';
import { premiumCheckoutAvailable } from '@/billing/store';
import { Columns } from '@/components/columns';
import { EnergyCard } from '@/components/energy-card';
import { EntryCard } from '@/components/entry-card';
import { Page } from '@/components/page';
import { PlanCard } from '@/components/plan-card';
import { useWide } from '@/components/use-wide';
import { useLocale } from '@/i18n';
import { legalConfig, legalReady } from '@/legal/config';

const RIBBON = {
  gap: 12,
  opacity: 0.2,
  wave: (width: number, height: number): Wave => ({
    axis: 'x',
    center: height * 0.24,
    amplitude: height * 0.09,
    length: width,
    phase: 2.4,
  }),
  notes: [
    { at: 0.1, position: 1 },
    { at: 0.24, position: 3 },
    { at: 0.77, position: 3 },
    { at: 0.91, position: 2, accent: true },
  ],
} as const;

const TIER_ICONS = { free: 'note', premium: 'crown', max: 'sparkle' } as const;

export default function PaywallScreen() {
  const { t } = useTranslation();
  const { colors } = useUiTheme();
  const locale = useLocale();
  const router = useRouter();
  const wide = useWide();
  const params = useLocalSearchParams<{ reason?: string }>();
  const billing = useBilling();
  const access = useAccess();
  const [period, setPeriod] = useState<'monthly' | 'annual'>('monthly');
  const [linkError, setLinkError] = useState(false);
  const core = Constants.expoConfig?.extra?.['releaseScope'] === 'kern-v1';
  const tiers = core ? (['free', 'premium'] as const) : (['free', 'premium', 'max'] as const);
  const legal = legalConfig();
  const reason =
    params.reason === 'onboarding' ||
    params.reason === 'limit' ||
    (!core && (params.reason === 'premium' || params.reason === 'tutor'))
      ? params.reason
      : 'settings';
  useEffect(() => {
    void refreshAccess();
  }, []);
  useEffect(() => {
    trackAnalytics({ name: 'paywall_viewed', reason });
  }, [reason]);
  const active = access.status?.tier !== 'free' && !!access.status;
  const checkout = access.status?.policy.checkoutEnabled === true;
  const guestCheckout = billing.phase === 'guest' && checkout;
  const availableCheckout = checkout && (!core || premiumCheckoutAvailable(billing, access.owner));
  const offers = billing.offers.filter((offer) => !core || offer.tier === 'premium');
  const canBuy =
    legalReady() &&
    availableCheckout &&
    billing.phase === 'ready' &&
    billing.status?.configured &&
    !billing.busy &&
    !billing.customer?.active &&
    !active &&
    !['pending', 'storePending'].includes(billing.notice ?? '');
  const limited = guestCheckout || availableCheckout;
  // Ohne freigegebenen Kauf gibt es nichts zu vergleichen: Dann bleibt es bei einem Satz und dem Weg zurück.
  const selling = checkout || offers.length > 0 || active;
  const ready = !selling && reason === 'onboarding';
  const close = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };
  const open = (url: string) => {
    void Linking.openURL(url).catch(() => {
      setLinkError(true);
    });
  };
  const documents = [
    { key: 'terms', url: locale === 'de' ? legal.termsDe : legal.termsEn },
    { key: 'privacy', url: locale === 'de' ? legal.privacyDe : legal.privacyEn },
    { key: 'imprint', url: legal.imprint },
  ] as const;

  const purchase = (
    <View style={styles.group}>
      {offers.length ? (
        <Segments
          label={t('paywall.period')}
          options={(['monthly', 'annual'] as const).map((value) => ({
            value,
            label: t(`paywall.${value}`),
          }))}
          selected={period}
          onSelect={setPeriod}
        />
      ) : null}
      {offers
        .filter((offer) => offer.period === period)
        .map((offer) => (
          <Card key={offer.id} style={[styles.offer, { borderColor: colors.primary }]}>
            <AppText variant="small" tone="muted">
              {t(`billing.tier_${offer.tier}`)}
            </AppText>
            <AppText variant="title1" role="none">
              {t(offer.period === 'monthly' ? 'billing.monthly' : 'billing.annual', {
                price: offer.price,
              })}
            </AppText>
            <Button
              label={t(offer.period === 'monthly' ? 'billing.buyMonthly' : 'billing.buyAnnual', {
                tier: t(`billing.tier_${offer.tier}`),
              })}
              disabled={!canBuy}
              onPress={() => void purchaseBilling(offer.id, locale)}
            />
            <AppText variant="footnote" tone="muted">
              {t('billing.renewal')}
            </AppText>
          </Card>
        ))}
      {billing.phase === 'guest' ? (
        <EntryCard
          icon="person"
          title={t('onboarding.profileAccount')}
          text={t('billing.signInBody')}
          action={t('billing.signIn')}
          inviting={guestCheckout}
          onPress={() => {
            if (guestCheckout) {
              router.replace({
                pathname: '/account',
                params: { paywall: reason === 'onboarding' ? 'onboarding' : 'settings' },
              });
            } else {
              router.push('/account');
            }
          }}
        />
      ) : null}
      {!canBuy && !guestCheckout ? (
        <AppText aria-live="polite">
          {t(
            active
              ? 'billing.manageExisting'
              : billing.phase === 'loading'
                ? 'billing.loading'
                : 'paywall.unavailable',
          )}
        </AppText>
      ) : null}
      {canBuy && !offers.length ? <AppText>{t('billing.noOffers')}</AppText> : null}
      {billing.notice ? (
        <AppText aria-live="polite">{t(`billing.${billing.notice}`)}</AppText>
      ) : null}
      <EnergyCard offer={false} />
      {billing.actor ? (
        <View>
          <Button
            variant="ghost"
            size="medium"
            label={t('billing.restore')}
            disabled={billing.busy || billing.phase === 'loading'}
            onPress={() => void restoreBilling()}
          />
          <AppText variant="footnote" tone="muted">
            {t('billing.restoreBody')}
          </AppText>
          <Button
            variant="ghost"
            size="medium"
            label={t('billing.refresh')}
            disabled={billing.busy}
            onPress={() => {
              void refreshBilling();
              void refreshAccess();
            }}
          />
        </View>
      ) : null}
    </View>
  );
  const comparison = (
    <View style={styles.group}>
      <AppText variant="title2">{t(core ? 'paywall.compare_core' : 'paywall.compare')}</AppText>
      {tiers.map((tier) => (
        <PlanCard
          key={tier}
          icon={TIER_ICONS[tier]}
          title={t(`billing.tier_${tier}`)}
          highlighted={tier === 'premium'}
          features={[
            { text: t(core ? 'paywall.course_free' : `paywall.course_${tier}`), included: true },
            tier === 'free' && limited
              ? { text: t('paywall.energyLimited'), included: false }
              : { text: t('paywall.unlimited'), included: true },
            ...(core ? [] : [{ text: t(`paywall.tutor_${tier}`), included: tier !== 'free' }]),
          ]}
        >
          {tier === 'max' ? (
            <AppText variant="footnote" tone="muted">
              {t('paywall.maxPreparing')}
            </AppText>
          ) : null}
        </PlanCard>
      ))}
      <AppText variant="footnote" tone="muted">
        {t('paywall.learningRule')}
      </AppText>
    </View>
  );

  return (
    <Page spread>
      <Stack.Screen
        options={{ headerShown: true, title: t(ready ? 'paywall.readyTitle' : 'paywall.title') }}
      />
      <Stage ribbon={RIBBON} celebrate={ready} style={styles.stage}>
        <View aria-hidden style={[styles.medal, { backgroundColor: colors.accent }]}>
          <Icon name={ready ? 'note' : 'crown'} size={44} color={colors.onAccent} filled />
        </View>
        <View style={styles.pitch}>
          <AppText variant={wide ? 'display' : 'title1'} tone="onHero" style={styles.center}>
            {t(ready ? 'paywall.ready' : 'paywall.headline')}
          </AppText>
          <AppText tone="onHeroMuted" style={styles.center}>
            {t(
              ready
                ? 'paywall.readyBody'
                : selling
                  ? `paywall.reason_${reason}`
                  : 'paywall.unavailable',
            )}
          </AppText>
        </View>
        <Button
          variant="hero"
          label={t(reason === 'onboarding' ? 'paywall.skip' : 'paywall.close')}
          onPress={close}
          style={styles.close}
        />
      </Stage>
      {selling ? (
        <>
          <Columns first={purchase} second={comparison} />
          <AppText variant="footnote" tone="muted">
            {t('paywall.purchaseTerms')}
          </AppText>
        </>
      ) : null}
      {ready ? null : (
        <View style={styles.links}>
          <Button
            variant="ghost"
            size="medium"
            label={t('billing.title')}
            onPress={() => {
              router.push('/subscription');
            }}
          />
          {documents.map(({ key, url }) =>
            url ? (
              <Button
                key={key}
                variant="ghost"
                size="medium"
                label={t(`paywall.${key}`)}
                onPress={() => {
                  open(url);
                }}
              />
            ) : null,
          )}
        </View>
      )}
      {linkError ? <AppText role="alert">{t('billing.linkError')}</AppText> : null}
    </Page>
  );
}

const styles = StyleSheet.create({
  stage: { borderRadius: RADIUS.sheet, padding: SPACE.xl, gap: SPACE.l, alignItems: 'center' },
  medal: {
    width: 88,
    height: 88,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pitch: { gap: SPACE.s, maxWidth: LAYOUT.maxContentWidth },
  center: { textAlign: 'center' },
  close: { width: '100%', maxWidth: LAYOUT.maxContentWidth / 2 },
  group: { gap: SPACE.l },
  offer: { borderWidth: 2, padding: SPACE.xl, gap: SPACE.m },
  links: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center' },
});
