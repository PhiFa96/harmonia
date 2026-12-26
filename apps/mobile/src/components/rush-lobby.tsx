import type { RushLeaderboard, RushMode, RushStatus, RushView } from '@harmonia/content';
import { formatDate, formatNumber } from '@harmonia/i18n';
import { SPACE } from '@harmonia/ui';
import type { IconName } from '@harmonia/ui/native';
import { AppText, Card } from '@harmonia/ui/native';
import { router } from 'expo-router';
import type { ReactNode, RefObject } from 'react';
import { useTranslation } from 'react-i18next';
import type { ViewInstance } from 'react-native';
import { StyleSheet } from 'react-native';

import { useLocale } from '@/i18n';
import { AccountStage } from './account-stage';
import type { BannerNote } from './banner-stage';
import { BannerStage, BannerTitle } from './banner-stage';
import { Columns } from './columns';
import { DetailRow } from './detail-row';
import { ResultStage } from './result-stage';
import { RushBoard } from './rush-board';
import { RushModes } from './rush-modes';
import { Section } from './section';
import { StartDock } from './start-dock';
import { SubPage } from './sub-page';

const NOTES = 8;
/** Die Noten steigen und rücken dabei immer dichter zusammen, wie bei einem Accelerando. */
const MOTIF: readonly BannerNote[] = Array.from({ length: NOTES }, (_, index) => ({
  position: index,
  at: 1 - (1 - index / (NOTES - 1)) ** 1.35,
  accent: index === NOTES - 1,
}));

export interface RushLobbyProps {
  /** `null` ohne Konto und solange der Stand noch lädt */
  readonly status: RushStatus | null;
  /** Der letzte beendete oder abgebrochene Lauf */
  readonly last: RushView | null;
  /** Er wurde eben gerade gespielt. */
  readonly justPlayed: boolean;
  /** Ziel für den Fokus nach dem Wechsel auf das Ergebnis */
  readonly titleRef: RefObject<ViewInstance | null>;
  readonly mode: RushMode;
  readonly onMode: (mode: RushMode) => void;
  readonly scope: RushLeaderboard['scope'];
  readonly onScope: (scope: RushLeaderboard['scope']) => void;
  readonly board: RushLeaderboard | null;
  /** Meldung, wenn etwas nicht geladen werden konnte */
  readonly problem: ReactNode;
  readonly starting: boolean;
  readonly onStart: () => void;
}

/** Startseite von Theorie-Rush: Ergebnis oder Einladung, Spielmodus, Regeln und Bestenliste. */
export function RushLobby({
  status,
  last,
  justPlayed,
  titleRef,
  mode,
  onMode,
  scope,
  onScope,
  board,
  problem,
  starting,
  onStart,
}: RushLobbyProps) {
  const { t } = useTranslation();
  const locale = useLocale();
  const finished = last?.state === 'finished' ? last : null;
  return (
    <SubPage title={t('rush.title')} intro={t('rush.entry')} spread>
      {problem}
      {finished ? (
        <RushResult run={finished} justPlayed={justPlayed} titleRef={titleRef} />
      ) : (
        <BannerStage notes={MOTIF}>
          <BannerTitle>{t('rush.stageTitle')}</BannerTitle>
          <AppText tone="onHeroMuted">{t('rush.lives')}</AppText>
        </BannerStage>
      )}
      {last?.state === 'abandoned' ? (
        <Card style={styles.notice}>
          <AppText variant="title3">{t('rush.abandoned')}</AppText>
          <AppText tone="muted">{t('rush.noReward')}</AppText>
        </Card>
      ) : null}
      <Columns
        first={
          <>
            <Section title={t('rush.modeTitle')}>
              <RushModes selected={mode} onSelect={onMode} />
            </Section>
            <RushRules
              reset={
                status
                  ? formatDate(new Date(status.resetAt), locale, {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })
                  : null
              }
            />
          </>
        }
        second={<RushBoard mode={mode} scope={scope} board={board} onScope={onScope} />}
      />
      {status || !problem ? (
        <StartDock
          note={
            status
              ? t('rush.allowance', { remaining: status.remaining, limit: status.limit })
              : t('rush.loading')
          }
          action={{
            icon: 'play',
            label: t('rush.start'),
            disabled: starting || !status || status.remaining === 0,
            onPress: onStart,
          }}
          other={
            status?.remaining === 0
              ? {
                  label: t('rush.upgrade'),
                  onPress: () => {
                    router.push('/subscription');
                  },
                }
              : undefined
          }
        />
      ) : null}
    </SubPage>
  );
}

/** Dieselbe Seite ohne Konto: worum es geht und der Weg zum Konto */
export function RushGuest() {
  const { t } = useTranslation();
  return (
    <SubPage title={t('rush.title')} intro={t('rush.entry')} spread>
      <AccountStage notes={MOTIF} title={t('rush.stageTitle')} text={t('rush.guest')} />
      <RushRules />
    </SubPage>
  );
}

/** Regeln; für Gäste steht die Drei-Fehler-Regel mit dabei, sonst nennt sie schon die Bühne. */
function RushRules({ reset }: { readonly reset?: string | null }) {
  const { t } = useTranslation();
  const rules: readonly (readonly [IconName, string] | null)[] = [
    reset === undefined ? ['note', t('rush.lives')] : null,
    ['steps', t('rush.levels')],
    ['star', t('rush.scoring')],
    ['bolt', t('rush.rewards')],
    ['globe', t('rush.running')],
    reset ? ['calendar', t('rush.reset', { date: reset })] : null,
  ];
  return (
    <Section title={t('rush.howTitle')}>
      <Card style={styles.rules}>
        {rules.map((rule) =>
          rule ? <DetailRow key={rule[0]} icon={rule[0]} text={rule[1]} /> : null,
        )}
      </Card>
    </Section>
  );
}

function RushResult({
  run,
  justPlayed,
  titleRef,
}: {
  readonly run: RushView;
  readonly justPlayed: boolean;
  readonly titleRef: RefObject<ViewInstance | null>;
}) {
  const { t } = useTranslation();
  const locale = useLocale();
  return (
    <ResultStage
      titleRef={titleRef}
      title={t('rush.points', { score: formatNumber(run.score, locale) })}
      score={{ correct: run.correct, total: run.index }}
      summary={t('rush.resultScore', {
        correct: formatNumber(run.correct, locale),
        mistakes: run.mistakes,
      })}
      chips={[
        ...(justPlayed ? [] : [{ icon: 'calendar' as const, label: t('rush.lastResult') }]),
        {
          icon: run.mode === 'survival' ? 'infinity' : 'clock',
          label: t(`rush.mode_${run.mode}`),
        },
      ]}
      celebrate={justPlayed && run.correct > 0}
    >
      <AppText tone="onHeroMuted" style={styles.center}>
        {t('rush.reward', { xp: formatNumber(run.xp, locale) })}
      </AppText>
    </ResultStage>
  );
}

const styles = StyleSheet.create({
  notice: { gap: SPACE.xs },
  rules: { gap: SPACE.l },
  center: { textAlign: 'center' },
});
