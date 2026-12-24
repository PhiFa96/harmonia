import { SPACE } from '@harmonia/ui';
import type { IconName } from '@harmonia/ui/native';
import {
  AppText,
  Button,
  Card,
  Chip,
  Icon,
  KeyCard,
  ProgressRing,
  StatTile,
  useUiTheme,
} from '@harmonia/ui/native';
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { useAuthState } from '@/auth';
import { useLocale } from '@/i18n';
import { useLearningState } from '@/state/learning';
import {
  buyFreeze,
  currentMotivation,
  initializeMotivation,
  syncMotivation,
  useMotivation,
} from '@/state/motivation';
import { DetailRow } from './detail-row';
import { IconTile } from './entry-card';
import { Grid } from './grid';

type MotivationView = ReturnType<typeof currentMotivation>;

/** Höchstvorrat an Streak-Schutz; steht so auch im Text `motivation.stock`. */
const FREEZE_LIMIT = 2;

/** Stand des angemeldeten Kontos; „hidden“, solange er lädt oder noch zu einem anderen Konto gehört. */
function useMotivationView(): MotivationView | 'hidden' | 'error' {
  const state = useMotivation();
  const auth = useAuthState();
  useLearningState((s) => s.rows);
  const [, setNow] = useState(Date.now());
  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now());
    }, 30000);
    return () => {
      clearInterval(timer);
    };
  }, []);
  if (state.scope !== (auth.session?.user.id ?? 'guest') || state.phase === 'loading')
    return 'hidden';
  return state.phase === 'error' ? 'error' : currentMotivation(Date.now());
}

function LoadError() {
  const { t } = useTranslation();
  return (
    <Card>
      <AppText tone="danger">{t('motivation.loadError')}</AppText>
      <Button
        label={t('motivation.retry')}
        onPress={() => {
          void initializeMotivation();
        }}
      />
    </Card>
  );
}

/** Meldungen zu Speichern und Abgleich; ohne Fehler nichts */
function StorageNotes() {
  const { t } = useTranslation();
  const { sync, writeError } = useMotivation();
  return (
    <>
      {writeError ? (
        <AppText role="alert" tone="danger">
          {t('motivation.writeError')}
        </AppText>
      ) : null}
      {sync === 'error' ? (
        <>
          <AppText tone="danger">{t('motivation.syncError')}</AppText>
          <Button
            variant="ghost"
            size="medium"
            label={t('motivation.retry')}
            onPress={() => {
              void syncMotivation();
            }}
          />
        </>
      ) : null}
    </>
  );
}

/** Tagesziel als Ring mit Erklärung daneben */
function DailyGoal({
  view,
  size,
  children,
}: {
  readonly view: MotivationView;
  readonly size: number;
  readonly children?: ReactNode;
}) {
  const { t } = useTranslation();
  const { colors } = useUiTheme();
  const xp = view.summary.todayXP;
  const goal = view.preferences.dailyGoal;
  const progress = t('motivation.dailyProgress', { xp, goal });
  const reached = xp >= goal;
  return (
    <View style={styles.goal}>
      <ProgressRing
        size={size}
        thickness={size / 8}
        value={Math.min(1, xp / goal)}
        label={t('motivation.dailyTitle')}
        valueText={progress}
        color={reached ? colors.success : colors.accent}
      >
        <Icon
          name={reached ? 'check' : 'bolt'}
          size={size * 0.38}
          color={reached ? colors.success : colors.accentText}
          filled
          strokeWidth={3}
        />
      </ProgressRing>
      <View style={styles.texts}>
        <AppText variant="small" tone="muted">
          {t('motivation.dailyTitle')}
        </AppText>
        <AppText variant="title2" role="none" aria-live="polite">
          {progress}
        </AppText>
        {children}
      </View>
    </View>
  );
}

/** Tagesziel, Serie und Münzen auf einer Karte; die ganze Karte führt zu den Einzelheiten im Profil. */
export function MotivationCard() {
  const { t } = useTranslation();
  const { colors } = useUiTheme();
  const view = useMotivationView();
  if (view === 'hidden') return null;
  if (view === 'error') return <LoadError />;
  return (
    <>
      <KeyCard
        label={t('motivation.details')}
        face={colors.surface}
        edge={colors.surfaceEdge}
        border={colors.surfaceEdge}
        onPress={() => {
          router.push('/profile');
        }}
        style={styles.card}
      >
        <DailyGoal view={view} size={64}>
          <View style={styles.chips}>
            <Chip
              tone="accent"
              icon="flame"
              label={t('motivation.series', { count: view.summary.streak.current })}
            />
            <Chip icon="coin" label={t('motivation.coins', { count: view.summary.coins })} />
          </View>
        </DailyGoal>
      </KeyCard>
      <StorageNotes />
    </>
  );
}

/** Vorrat an Streak-Schutz samt Regeln und Kauf mit Münzen */
function Protection({ view }: { readonly view: MotivationView }) {
  const { t } = useTranslation();
  const { colors } = useUiTheme();
  const rejected = useMotivation((s) => s.data?.purchases.some((p) => p.rejected) === true);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const { summary, rule } = view;
  const available = summary.streak.freezesAvailable;
  const buy = async () => {
    if (busy) return;
    setBusy(true);
    setFailed(false);
    try {
      await buyFreeze();
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };
  return (
    <Card style={styles.protection}>
      <View style={styles.goal}>
        <IconTile icon="shield" />
        <View style={styles.texts}>
          <AppText variant="title3">{t('motivation.protection')}</AppText>
          <AppText variant="small" tone="muted">
            {t('motivation.stock', { available })}
          </AppText>
        </View>
        <View aria-hidden style={styles.shields}>
          {Array.from({ length: FREEZE_LIMIT }, (_, index) => (
            <Icon
              key={index}
              name="shield"
              size={28}
              color={index < available ? colors.primary : colors.surfaceEdge}
              filled={index < available}
            />
          ))}
        </View>
      </View>
      <AppText>{t('motivation.protectionHint')}</AppText>
      <View style={styles.rules}>
        <DetailRow
          icon="calendar"
          text={t('motivation.nextFreeze', { count: summary.streak.daysUntilFreeze })}
        />
        <DetailRow
          icon="coin"
          text={t('motivation.coinRules', { first: rule.newCoins, repeat: rule.repeatCoins })}
        />
      </View>
      <Button
        variant="secondary"
        size="medium"
        label={t('motivation.buyFreeze', { cost: rule.freezePrice })}
        disabled={busy || summary.coins < rule.freezePrice || available >= FREEZE_LIMIT}
        onPress={() => {
          void buy();
        }}
      />
      {rejected ? <AppText tone="danger">{t('motivation.purchaseRejected')}</AppText> : null}
      {failed ? <AppText tone="danger">{t('motivation.buyError')}</AppText> : null}
    </Card>
  );
}

/** Ausführlicher Stand im Profil: Tagesziel, Kennzahlen und Streak-Schutz */
export function MotivationOverview() {
  const { t } = useTranslation();
  const locale = useLocale();
  const view = useMotivationView();
  if (view === 'hidden') return null;
  if (view === 'error') return <LoadError />;
  const { summary, preferences } = view;
  const { streak } = summary;
  const number = (value: number) => new Intl.NumberFormat(locale).format(value);
  const stats: readonly {
    readonly key: string;
    readonly icon: IconName;
    readonly tone: 'primary' | 'accent' | 'success';
    readonly value: number;
    readonly label: string;
  }[] = [
    {
      key: 'series',
      icon: 'flame',
      tone: 'accent',
      value: streak.current,
      label: t('motivation.stat_series', { count: streak.current }),
    },
    {
      key: 'longest',
      icon: 'trophy',
      tone: 'primary',
      value: streak.longest,
      label: t('motivation.stat_longest'),
    },
    {
      key: 'xp',
      icon: 'star',
      tone: 'success',
      value: summary.totalXP,
      label: t('motivation.stat_xp'),
    },
    {
      key: 'coins',
      icon: 'coin',
      tone: 'accent',
      value: summary.coins,
      label: t('motivation.stat_coins', { count: summary.coins }),
    },
  ];
  return (
    <View style={styles.overview}>
      <Card>
        <DailyGoal view={view} size={96}>
          <AppText tone="muted">
            {t(
              summary.todayXP >= preferences.dailyGoal
                ? 'motivation.goalReached'
                : 'motivation.goalRemaining',
              { xp: Math.max(0, preferences.dailyGoal - summary.todayXP) },
            )}
          </AppText>
        </DailyGoal>
        <StorageNotes />
      </Card>
      <Grid columns={2}>
        {stats.map(({ key, value, ...stat }) => (
          <StatTile key={key} {...stat} value={number(value)} style={styles.stat} />
        ))}
      </Grid>
      <Protection view={view} />
      {view.estimated ? (
        <AppText variant="footnote" tone="muted">
          {t('motivation.estimated')}
        </AppText>
      ) : null}
      {streak.travel ? (
        <AppText variant="footnote" tone="muted">
          {t('motivation.travel')}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  overview: { gap: SPACE.m },
  card: { padding: SPACE.l },
  goal: { flexDirection: 'row', alignItems: 'center', gap: SPACE.l },
  texts: { flex: 1, gap: SPACE.xs },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.s, marginTop: SPACE.xs },
  stat: { flexGrow: 1 },
  protection: { gap: SPACE.l },
  rules: { gap: SPACE.m },
  shields: { flexDirection: 'row', gap: SPACE.xs },
});
