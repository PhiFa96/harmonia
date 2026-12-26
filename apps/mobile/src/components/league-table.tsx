import type { LeagueSnapshot } from '@harmonia/content';
import { leagueOutcome } from '@harmonia/content';
import { formatNumber } from '@harmonia/i18n';
import { SPACE } from '@harmonia/ui';
import type { IconName } from '@harmonia/ui/native';
import { AppText, Card, Icon, useUiTheme } from '@harmonia/ui/native';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { useLocale } from '@/i18n';
import { RankRow } from './rank-row';

type Cohort = NonNullable<LeagueSnapshot['cohort']>;
type Entry = Cohort['entries'][number];

const ZONES = [
  { outcome: 'promoted', icon: 'chevronUp' },
  { outcome: 'stayed', icon: 'minus' },
  { outcome: 'relegated', icon: 'chevronDown' },
] as const satisfies readonly { readonly outcome: string; readonly icon: IconName }[];

function Row({ entry }: { readonly entry: Entry }) {
  const { t } = useTranslation();
  const locale = useLocale();
  const rank = formatNumber(entry.rank, locale);
  const xp = formatNumber(entry.xp, locale);
  const name = entry.isYou
    ? t('leagues.you')
    : t('leagues.alias', { number: formatNumber(entry.slot, locale) });
  return (
    <RankRow
      own={entry.isYou}
      rank={rank}
      name={name}
      value={t('leagues.points', { xp })}
      label={t('leagues.row', { rank, name, xp })}
    />
  );
}

/** Rangliste der eigenen Gruppe, geordnet nach Aufstieg, Ligaerhalt und Abstieg. */
export function LeagueTable({ cohort, tier }: { readonly cohort: Cohort; readonly tier: number }) {
  const { t } = useTranslation();
  const { colors } = useUiTheme();
  const zones = ZONES.map((zone) => ({
    ...zone,
    entries: cohort.entries.filter(
      ({ rank }) =>
        leagueOutcome(rank, cohort.entries.length, tier, cohort.movement) === zone.outcome,
    ),
  })).filter(({ entries }) => entries.length > 0);
  return (
    <Card padding={SPACE.s} style={styles.table}>
      {zones.map(({ outcome, icon, entries }) => (
        <View key={outcome} style={styles.zone}>
          <View style={styles.zoneTitle}>
            <View aria-hidden>
              <Icon
                name={icon}
                size={18}
                strokeWidth={2.6}
                color={outcome === 'promoted' ? colors.success : colors.textMuted}
              />
            </View>
            <AppText variant="small" tone={outcome === 'promoted' ? 'success' : 'muted'}>
              {t(`leagues.zone_${outcome}`)}
            </AppText>
          </View>
          <View role="list">
            {entries.map((entry) => (
              <Row key={entry.slot} entry={entry} />
            ))}
          </View>
        </View>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  table: { gap: SPACE.m },
  zone: { gap: SPACE.xs },
  zoneTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.xs,
    paddingHorizontal: SPACE.s,
    paddingTop: SPACE.xs,
  },
});
