import { releaseRoute } from '@/components/release-route';
import type { ReactNode } from 'react';
import { useCallback, useState } from 'react';
import { router, useFocusEffect } from 'expo-router';
import { Linking, Platform, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import type { LeagueSnapshot } from '@harmonia/content';
import { LEAGUE_LEVELS } from '@harmonia/content';
import { formatDate, formatNumber } from '@harmonia/i18n';
import { SPACE } from '@harmonia/ui';
import { AppText, Button, Card, ListGroup, ListItem } from '@harmonia/ui/native';
import { useLocale } from '@/i18n';
import { useAuthState } from '@/auth';
import { useDeviceState } from '@/state/device';
import { useMotivation, syncMotivation } from '@/state/motivation';
import { usePrivacy } from '@/privacy/state';
import { optInReminders, reconcileReminders } from '@/reminders';
import { BannerTitle } from '@/components/banner-stage';
import { Columns } from '@/components/columns';
import { DetailRow } from '@/components/detail-row';
import { IconTile } from '@/components/entry-card';
import { LeagueLevels } from '@/components/league-levels';
import { LeagueStage } from '@/components/league-stage';
import { LeagueTable } from '@/components/league-table';
import { Page } from '@/components/page';
import { Section } from '@/components/section';
import { useWide } from '@/components/use-wide';
import {
  useLeagues,
  refreshLeagues,
  changeLeagueConsent,
  acknowledgeLeagueResult,
} from '@/state/leagues';

/** Tag ohne Uhrzeit, wie ihn der Server für die Liga-Woche angibt */
const utcDay = (value: string) => new Date(value + 'T00:00:00Z');

function useLeagueFormat() {
  const { t } = useTranslation();
  const locale = useLocale();
  return {
    level: (tier: number) => t(`leagues.level_${LEAGUE_LEVELS[tier] ?? 'pp'}`),
    date: (value: string) =>
      formatDate(utcDay(value), locale, { dateStyle: 'medium', timeZone: 'UTC' }),
    number: (value: number) => formatNumber(value, locale),
  };
}

/** Ergebnis der letzten Woche; ungelesen steht es ganz oben. */
function WeeklyResult({
  result,
  busy,
  onAcknowledge,
}: {
  readonly result: NonNullable<LeagueSnapshot['result']>;
  readonly busy: boolean;
  readonly onAcknowledge: () => void;
}) {
  const { t } = useTranslation();
  const { level, date, number } = useLeagueFormat();
  const wide = useWide();
  return (
    <Card style={[styles.card, wide ? styles.cardWide : null]}>
      <View style={[styles.result, wide ? styles.grow : null]}>
        <IconTile icon={result.outcome === 'promoted' ? 'trophy' : 'calendar'} />
        <View style={[styles.grow, styles.resultTexts]}>
          <AppText variant="title3">{t('leagues.resultTitle')}</AppText>
          <AppText>
            {t(`leagues.result_${result.outcome}`, { level: level(result.nextTier) })}
          </AppText>
          <AppText tone="muted">
            {t('leagues.result', {
              date: date(result.weekStart),
              rank: number(result.rank),
              xp: number(result.xp),
            })}
          </AppText>
        </View>
      </View>
      {result.seen ? null : (
        <Button
          size="medium"
          variant="secondary"
          disabled={busy}
          label={t('leagues.ack')}
          onPress={onAcknowledge}
        />
      )}
    </Card>
  );
}

function LeaguesScreen() {
  const { t } = useTranslation(),
    locale = useLocale(),
    { level, date, number } = useLeagueFormat();
  const owner = useAuthState((s) => s.session?.user.id ?? null);
  const state = useLeagues(),
    motivation = useMotivation(),
    privacy = usePrivacy();
  const memory = useDeviceState((s) => s.storage === 'memory');
  const [busy, setBusy] = useState(false),
    [failed, setFailed] = useState(false);
  const mine = owner !== null && state.owner === owner;
  const data = mine ? state.data : null;
  useFocusEffect(
    useCallback(() => {
      void refreshLeagues();
    }, []),
  );
  const perform = (work: () => Promise<void>) => {
    if (busy) return;
    setBusy(true);
    setFailed(false);
    void work()
      .catch(() => {
        setFailed(true);
      })
      .finally(() => {
        setBusy(false);
      });
  };
  const layout = (stage: ReactNode, first: ReactNode, second: ReactNode) => (
    <Page spread>
      <View>
        <AppText variant="title1">{t('leagues.title')}</AppText>
        <AppText tone="muted">{t('leagues.intro')}</AppText>
      </View>
      {stage}
      <Columns first={first} second={second} />
    </Page>
  );
  const levels = (
    <Section title={t('leagues.levelsTitle')}>
      <AppText tone="muted">{t('leagues.levelsBody')}</AppText>
      <LeagueLevels {...(data ? { tier: data.tier } : {})} />
    </Section>
  );
  if (!owner)
    return layout(
      <LeagueStage
        tier={0}
        action={
          <Button
            variant="hero"
            label={t('leagues.account')}
            onPress={() => {
              router.push('/account');
            }}
          />
        }
      >
        <BannerTitle>{t('leagues.guestTitle')}</BannerTitle>
        <AppText tone="onHeroMuted">{t('leagues.guest')}</AppText>
      </LeagueStage>,
      levels,
      <Section title={t('leagues.howTitle')}>
        <Card style={styles.card}>
          <DetailRow icon="bolt" text={t('leagues.xpRule')} />
          <DetailRow icon="shield" text={t('leagues.privacy')} />
        </Card>
      </Section>,
    );

  const cohort = data?.cohort;
  const own = cohort?.entries.find((entry) => entry.isYou);
  const news = data?.result && !data.result.seen;
  const result = data?.result ? (
    <WeeklyResult
      result={data.result}
      busy={busy}
      onAcknowledge={() => {
        const week = data.result?.weekStart;
        if (week) perform(() => acknowledgeLeagueResult(week));
      }}
    />
  ) : null;
  const status = (
    <>
      {state.loading ? <AppText aria-live="polite">{t('leagues.loading')}</AppText> : null}
      {mine && state.error ? (
        <AppText role="alert" tone="danger">
          {t('leagues.error')}
        </AppText>
      ) : null}
      {failed ? (
        <AppText role="alert" tone="danger">
          {t('leagues.actionError')}
        </AppText>
      ) : null}
    </>
  );
  const refresh = (
    <Button
      size="medium"
      variant="secondary"
      icon="refresh"
      disabled={state.loading}
      label={t('leagues.refresh')}
      onPress={() => {
        void refreshLeagues();
      }}
    />
  );
  if (!data) return layout(status, refresh, levels);
  const lastDay = new Date(Date.parse(data.weekEnd) - 86400000).toISOString().slice(0, 10);
  return layout(
    <>
      {status}
      {news ? result : null}
      <LeagueStage
        tier={data.tier}
        celebrate={news === true && data.result?.outcome === 'promoted'}
        action={
          <Button
            variant="hero"
            label={t('leagues.learn')}
            onPress={() => {
              router.push('/');
            }}
          />
        }
      >
        <AppText variant="small" tone="onHeroMuted">
          {t('leagues.week', { start: date(data.weekStart), end: date(lastDay) })}
        </AppText>
        <BannerTitle>{level(data.tier)}</BannerTitle>
        <AppText tone="onHeroMuted">
          {cohort && own
            ? t('leagues.place', {
                rank: number(own.rank),
                size: number(cohort.entries.length),
                xp: number(own.xp),
              })
            : t('leagues.empty')}
        </AppText>
      </LeagueStage>
    </>,
    <>
      {cohort ? (
        <Section title={t('leagues.table')}>
          {state.error ? <AppText>{t('leagues.stale')}</AppText> : null}
          <LeagueTable cohort={cohort} tier={data.tier} />
          <AppText variant="footnote" tone="muted">
            {t('leagues.forecast')}
          </AppText>
        </Section>
      ) : null}
      {refresh}
      {news ? null : result}
    </>,
    <>
      {levels}
      <Section title={t('leagues.howTitle')}>
        <Card style={styles.card}>
          <DetailRow icon="bolt" text={t('leagues.xpRule')} />
          {cohort ? (
            <DetailRow icon="trophy" text={t('leagues.rules', { count: cohort.movement })} />
          ) : null}
          <DetailRow
            icon="clock"
            text={t('leagues.boundary', {
              date: formatDate(utcDay(data.weekEnd), locale, {
                dateStyle: 'medium',
                timeStyle: 'short',
              }),
            })}
          />
          <DetailRow icon="shield" text={t('leagues.privacy')} />
        </Card>
      </Section>
      <Section title={t('leagues.pushTitle')}>
        <AppText tone="muted">{t('leagues.pushBody')}</AppText>
        {Platform.OS === 'web' ? (
          <AppText tone="muted">{t('leagues.pushWeb')}</AppText>
        ) : memory ? (
          <AppText>{t('leagues.pushUnavailable')}</AppText>
        ) : (
          <>
            <ListGroup>
              <ListItem
                last
                icon="bell"
                label={t('leagues.pushTitle')}
                toggle={{
                  value: data.pushConsent && privacy.choices.push,
                  onValueChange: (enabled) => {
                    perform(async () => {
                      if (enabled) await optInReminders('league');
                      else await changeLeagueConsent(false);
                      await syncMotivation();
                      await reconcileReminders();
                    });
                  },
                }}
              />
            </ListGroup>
            {motivation.permission === 'denied' ? (
              <>
                <AppText>{t('leagues.pushPermission')}</AppText>
                <Button
                  variant="secondary"
                  label={t('motivation.openSettings')}
                  onPress={() => {
                    void Linking.openSettings().catch(() => undefined);
                  }}
                />
              </>
            ) : null}
            {data.pushConsent && privacy.choices.push && motivation.permission === 'unknown' ? (
              <Button
                disabled={busy}
                label={t('motivation.allowNotifications')}
                onPress={() => {
                  perform(() => optInReminders('league'));
                }}
              />
            ) : null}
            {data.pushConsent && privacy.choices.push ? (
              <AppText variant="footnote">
                {t(
                  motivation.scope === owner && motivation.data?.server?.pushRegistered
                    ? 'leagues.pushRegistered'
                    : 'leagues.pushPending',
                )}
              </AppText>
            ) : null}
          </>
        )}
      </Section>
    </>,
  );
}

const styles = StyleSheet.create({
  card: { gap: SPACE.m },
  cardWide: { flexDirection: 'row', alignItems: 'center', gap: SPACE.xl },
  result: { flexDirection: 'row', gap: SPACE.m },
  resultTexts: { gap: SPACE.xs },
  grow: { flex: 1 },
});

export default releaseRoute('leagues', LeaguesScreen);
