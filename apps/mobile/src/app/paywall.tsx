import { LAYOUT, SPACE } from '@harmonia/ui';
import type { RibbonNote } from '@harmonia/ui/native';
import { AppText, Button, ListGroup, ListItem } from '@harmonia/ui/native';
import Constants from 'expo-constants';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Linking, StyleSheet, View } from 'react-native';

import { refreshAccess, useAccess } from '@/access/state';
import { trackAnalytics } from '@/analytics/track';
import { purchaseBilling, refreshBilling, restoreBilling, useBilling } from '@/billing/state';
import { premiumCheckoutAvailable } from '@/billing/store';
import { BannerStage, BannerTitle } from '@/components/banner-stage';
import { Columns } from '@/components/columns';
import { EnergyCard } from '@/components/energy-card';
import { Page } from '@/components/page';
import { PlanCard } from '@/components/plan-card';
import type { PlanDockProps } from '@/components/plan-dock';
import { PlanDock } from '@/components/plan-dock';
import { PlanKeys } from '@/components/plan-keys';
import { Section } from '@/components/section';
import { useLocale } from '@/i18n';
import { legalConfig, legalReady } from '@/legal/config';

/** Das Band läuft auf die Krone zu. */
const NOTES: readonly Omit<RibbonNote, 'at'>[] = [
  { position: 1 },
  { position: 3 },
  { position: 5 },
  { position: 6 },
];

const TIER_ICONS = { free: 'note', premium: 'crown', max: 'sparkle' } as const;

/**
 * Kaufseite. Oben steht, worum es geht, darunter Preise und Vergleich, der Kauf in der festen Leiste.
 * Ohne freigegebenen Kauf gibt es nichts zu vergleichen: Dann bleibt es bei einem Satz und dem Weg zurück.
 */
export default function PaywallScreen() {
  const { t } = useTranslation();
  const locale = useLocale();
  const router = useRouter();
  const params = useLocalSearchParams<{ reason?: string }>();
  const billing = useBilling();
  const access = useAccess();
  const [choice, setChoice] = useState<string | null>(null);
  // Gefeiert wird nur der Kauf auf dieser Seite, nicht jeder spätere Besuch.
  const [acted, setActed] = useState(false);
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

  const { notice } = billing;
  const tier = access.status?.tier ?? 'free';
  const active = tier !== 'free';
  const checkout = access.status?.policy.checkoutEnabled === true;
  const guestCheckout = billing.phase === 'guest' && checkout;
  const availableCheckout = checkout && (!core || premiumCheckoutAvailable(billing, access.owner));
  const offers = billing.offers.filter((offer) => !core || offer.tier === 'premium');
  // Bezahlt, aber vom Server noch nicht bestätigt: Bis dahin darf niemand ein zweites Mal kaufen.
  const waiting =
    notice === 'pending' ||
    notice === 'storePending' ||
    billing.customer?.active === true ||
    billing.status?.entitlements.some((entitlement) => entitlement.active) === true;
  const canBuy =
    legalReady() &&
    availableCheckout &&
    billing.phase === 'ready' &&
    billing.status?.configured === true &&
    !billing.busy &&
    !active &&
    !waiting;
  const selling = checkout || offers.length > 0 || active;
  const stage =
    acted && (notice === 'purchased' || notice === 'restored')
      ? 'done'
      : active
        ? 'active'
        : waiting
          ? 'waiting'
          : selling
            ? 'offer'
            : reason === 'onboarding'
              ? 'ready'
              : 'closed';
  const plan =
    offers.find(({ id }) => id === choice) ??
    offers.find(({ period }) => period === 'monthly') ??
    offers[0];

  const close = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };
  const refresh = () => {
    void refreshBilling();
    void refreshAccess();
  };
  const signIn = () => {
    router.replace({
      pathname: '/account',
      params: { paywall: reason === 'onboarding' ? 'onboarding' : 'settings' },
    });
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

  const back = {
    label: t(reason === 'onboarding' ? 'paywall.skip' : 'paywall.close'),
    onPress: close,
  };
  const { title, text, action } = {
    done: {
      title: t('paywall.done', { tier: t(`billing.tier_${active ? tier : 'premium'}`) }),
      text: t('paywall.doneBody'),
      action: { label: t('paywall.close'), onPress: close },
    },
    active: {
      title: t('billing.status', { tier: t(`billing.tier_${tier}`) }),
      text: t('billing.manageExisting'),
      action: {
        label: t('billing.manage'),
        onPress: () => {
          router.push('/subscription');
        },
      },
    },
    waiting: {
      title: t('paywall.waiting'),
      text: t(notice === 'storePending' ? 'billing.storePending' : 'billing.pending'),
      action: { label: t('billing.refresh'), onPress: refresh },
    },
    offer: { title: t('paywall.headline'), text: t(`paywall.reason_${reason}`), action: null },
    ready: { title: t('paywall.ready'), text: t('paywall.readyBody'), action: back },
    closed: { title: t('paywall.headline'), text: t('paywall.unavailable'), action: back },
  }[stage];

  const dock = ((): Omit<PlanDockProps, 'back'> => {
    if (guestCheckout)
      return {
        notice: t('billing.signInBody'),
        action: { label: t('billing.signIn'), disabled: false, onPress: signIn },
      };
    if (billing.phase === 'error')
      return {
        notice: t('billing.error'),
        action: { label: t('billing.refresh'), disabled: billing.busy, onPress: refresh },
      };
    if (!plan)
      return {
        notice: t(
          billing.phase === 'loading'
            ? 'billing.loading'
            : canBuy
              ? 'billing.noOffers'
              : 'paywall.unavailable',
        ),
      };
    return {
      price: t(`billing.${plan.period}`, { price: plan.price }),
      notice: billing.busy
        ? t('billing.loading')
        : notice
          ? t(`billing.${notice}`)
          : canBuy
            ? undefined
            : t('paywall.unavailable'),
      action: {
        label: t(plan.period === 'monthly' ? 'billing.buyMonthly' : 'billing.buyAnnual', {
          tier: t(`billing.tier_${plan.tier}`),
        }),
        disabled: !canBuy,
        onPress: () => {
          setActed(true);
          void purchaseBilling(plan.id, locale);
        },
      },
    };
  })();

  const purchase = (
    <>
      {offers.length && stage === 'offer' ? (
        <Section title={t('paywall.period')}>
          <PlanKeys offers={offers} selected={plan?.id ?? null} onSelect={setChoice} />
          <AppText variant="footnote" tone="muted">
            {t('billing.renewal')}
          </AppText>
        </Section>
      ) : null}
      <EnergyCard offer={false} />
      {billing.actor && stage === 'offer' ? (
        <ListGroup>
          <ListItem
            icon="crown"
            label={t('billing.restore')}
            description={t('billing.restoreBody')}
            disabled={billing.busy || billing.phase === 'loading'}
            onPress={() => {
              setActed(true);
              void restoreBilling();
            }}
          />
          <ListItem
            icon="refresh"
            label={t('billing.refresh')}
            disabled={billing.busy}
            onPress={refresh}
            last
          />
        </ListGroup>
      ) : null}
    </>
  );
  const comparison = (
    <Section title={t(core ? 'paywall.compare_core' : 'paywall.compare')}>
      {tiers.map((name) => (
        <PlanCard
          key={name}
          icon={TIER_ICONS[name]}
          title={t(`billing.tier_${name}`)}
          highlighted={name === 'premium'}
          features={[
            { text: t(core ? 'paywall.course_free' : `paywall.course_${name}`), included: true },
            name === 'free' && (guestCheckout || availableCheckout)
              ? { text: t('paywall.energyLimited'), included: false }
              : { text: t('paywall.unlimited'), included: true },
            ...(core ? [] : [{ text: t(`paywall.tutor_${name}`), included: name !== 'free' }]),
          ]}
        >
          {name === 'max' ? (
            <AppText variant="footnote" tone="muted">
              {t('paywall.maxPreparing')}
            </AppText>
          ) : null}
        </PlanCard>
      ))}
      <AppText variant="footnote" tone="muted">
        {t('paywall.learningRule')}
      </AppText>
    </Section>
  );

  return (
    <Page title={t(stage === 'ready' ? 'paywall.readyTitle' : 'paywall.title')} spread>
      <BannerStage
        notes={NOTES}
        medal={stage === 'ready' ? 'note' : 'crown'}
        celebrate={stage === 'ready' || stage === 'done'}
        {...(action
          ? {
              action: <Button variant="hero" label={action.label} onPress={action.onPress} />,
            }
          : {})}
      >
        <BannerTitle live>{title}</BannerTitle>
        <AppText tone="onHeroMuted" aria-live="polite">
          {text}
        </AppText>
      </BannerStage>
      {stage === 'offer' || stage === 'active' ? (
        <>
          <Columns first={purchase} second={comparison} />
          <AppText variant="footnote" tone="muted" style={styles.terms}>
            {t('paywall.purchaseTerms')}
          </AppText>
        </>
      ) : null}
      {stage === 'ready' ? null : (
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
      {stage === 'offer' ? <PlanDock {...dock} back={back} /> : null}
    </Page>
  );
}

const styles = StyleSheet.create({
  terms: { maxWidth: LAYOUT.maxContentWidth },
  links: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: SPACE.xs },
});
