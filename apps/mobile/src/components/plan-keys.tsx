import { FONT_FAMILIES, SPACE } from '@harmonia/ui';
import { AppText, Chip, KeySurface, useUiTheme } from '@harmonia/ui/native';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import type { ViewInstance } from 'react-native';
import { Platform, StyleSheet, View } from 'react-native';

import type { BillingOffer } from '@/billing/model';
import { compareAnnual } from '@/billing/plans';
import { useLocale } from '@/i18n';
import { ChoiceMark } from './choice-mark';
import { useWebChoiceInput } from './use-web-choice-input';

export interface PlanKeysProps {
  readonly offers: readonly BillingOffer[];
  /** Kennung des gewählten Angebots */
  readonly selected: string | null;
  readonly onSelect: (id: string) => void;
}

/**
 * Zahlungsweisen als Tasten. Am größten steht, was tatsächlich abgebucht wird; der umgerechnete
 * Monatspreis und die Ersparnis sind Zusatzangaben.
 */
export function PlanKeys({ offers, selected, onSelect }: PlanKeysProps) {
  const { t } = useTranslation();
  const { colors } = useUiTheme();
  const locale = useLocale();
  const group = useRef<ViewInstance>(null);
  const mixed = new Set(offers.map(({ tier }) => tier)).size > 1;
  useWebChoiceInput(group, {
    choices: offers.map(({ id }) => id),
    enabled: offers.length > 0,
    select: onSelect,
  });
  return (
    <View ref={group} role="radiogroup" aria-label={t('paywall.period')} style={styles.group}>
      {offers.map((offer) => {
        const checked = offer.id === selected;
        const period = t(`paywall.${offer.period}`);
        const tier = mixed ? t(`billing.tier_${offer.tier}`) : null;
        const annual = compareAnnual(offer, offers, locale);
        const perMonth = annual ? t('paywall.perMonth', { price: annual.perMonth }) : null;
        const saving = annual?.saving ? t('paywall.saving', { percent: annual.saving }) : null;
        const total = t(`billing.${offer.period}`, { price: offer.price });
        return (
          <KeySurface
            key={offer.id}
            role="radio"
            aria-label={[tier, period, total, perMonth, saving].filter(Boolean).join(', ')}
            aria-checked={checked}
            {...(Platform.OS === 'web' ? { tabIndex: checked ? 0 : -1 } : {})}
            onPress={() => {
              onSelect(offer.id);
            }}
            held={checked}
            face={checked ? colors.primarySoft : colors.surface}
            border={checked ? colors.primary : colors.surfaceEdge}
            edge={checked ? colors.primary : colors.surfaceEdge}
            style={styles.plan}
          >
            <ChoiceMark checked={checked} />
            <View style={styles.texts}>
              {tier ? (
                <AppText variant="small" tone="muted">
                  {tier}
                </AppText>
              ) : null}
              <View style={styles.name}>
                <AppText tone={checked ? 'primary' : 'default'} style={styles.period}>
                  {period}
                </AppText>
                {saving ? <Chip tone="success" label={saving} /> : null}
              </View>
              {perMonth ? (
                <AppText variant="footnote" tone="muted">
                  {perMonth}
                </AppText>
              ) : null}
            </View>
            <View style={styles.price}>
              <AppText variant="title2" role="none">
                {offer.price}
              </AppText>
              <AppText variant="footnote" tone="muted">
                {t(`paywall.per_${offer.period}`)}
              </AppText>
            </View>
          </KeySurface>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: SPACE.m },
  plan: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.m,
    minHeight: 76,
    paddingHorizontal: SPACE.l,
    paddingVertical: SPACE.m,
  },
  texts: { flex: 1, gap: SPACE.xs },
  name: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: SPACE.s },
  period: { fontFamily: FONT_FAMILIES.bold, lineHeight: 24 },
  price: { alignItems: 'flex-end' },
});
