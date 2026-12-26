import type { PuzzleView } from '@harmonia/content';
import { formatDate } from '@harmonia/i18n';
import { SPACE } from '@harmonia/ui';
import type { IconName } from '@harmonia/ui/native';
import { AppText, Button, Card, Chip } from '@harmonia/ui/native';
import type { ReactNode, RefObject } from 'react';
import { useTranslation } from 'react-i18next';
import type { ScrollViewInstance, ViewInstance } from 'react-native';
import { Platform, StyleSheet, View } from 'react-native';

import { useLocale } from '@/i18n';
import { AccountStage } from './account-stage';
import { BannerStage, BannerTitle } from './banner-stage';
import { DetailRow } from './detail-row';
import { puzzleDate, usePuzzleWeek } from './puzzle-week';
import { Section } from './section';
import { SubPage } from './sub-page';
import { useShare } from './use-share';

export interface PuzzleLobbyProps {
  readonly scroll: RefObject<ScrollViewInstance | null>;
  /** Ziel für den Fokus nach dem Wechsel auf das Ergebnis */
  readonly titleRef: RefObject<ViewInstance | null>;
  /** Heutiges Datum in der Zeitzone des Geräts */
  readonly day: string;
  readonly timeZone: string;
  /** `null`, bis der Server geantwortet hat */
  readonly view: PuzzleView | null;
  /** Das Rätsel wurde eben gerade beantwortet. */
  readonly justPlayed: boolean;
  /** Meldung, wenn etwas nicht geladen werden konnte */
  readonly problem: ReactNode;
  readonly onStart: () => void;
}

/** Seite des täglichen Rätsels vor und nach der Antwort */
export function PuzzleLobby({
  scroll,
  titleRef,
  day,
  timeZone,
  view,
  justPlayed,
  problem,
  onStart,
}: PuzzleLobbyProps) {
  const { t } = useTranslation();
  const locale = useLocale();
  const week = usePuzzleWeek(day, view);
  const date = formatDate(puzzleDate(day), locale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  });
  return (
    <SubPage ref={scroll} title={t('puzzle.title')} intro={t('puzzle.entry')} spread>
      {problem}
      {view?.completed ? (
        <PuzzleResult
          view={view}
          week={week}
          date={date}
          justPlayed={justPlayed}
          titleRef={titleRef}
        />
      ) : (
        <BannerStage
          {...week}
          {...(view?.question
            ? {
                action: (
                  <Button variant="hero" icon="play" label={t('puzzle.start')} onPress={onStart} />
                ),
              }
            : {})}
        >
          {view?.available ? (
            <View style={styles.chips}>
              <Chip
                tone="hero"
                icon="steps"
                label={t('puzzle.difficulty', { count: view.difficulty ?? 1 })}
              />
              <StreakChip days={view.streak} />
            </View>
          ) : null}
          <BannerTitle>{date}</BannerTitle>
          <AppText tone="onHeroMuted">
            {t(
              view === null
                ? 'puzzle.loading'
                : view.available
                  ? 'puzzle.oneAttempt'
                  : 'puzzle.unavailable',
            )}
          </AppText>
        </BannerStage>
      )}
      <PuzzleRules timeZone={timeZone} />
    </SubPage>
  );
}

/** Dieselbe Seite ohne Konto: worum es geht und der Weg zum Konto */
export function PuzzleGuest({
  day,
  timeZone,
}: {
  readonly day: string;
  readonly timeZone: string;
}) {
  const { t } = useTranslation();
  return (
    <SubPage title={t('puzzle.title')} intro={t('puzzle.entry')} spread>
      <AccountStage
        {...usePuzzleWeek(day, null)}
        title={t('puzzle.stageTitle')}
        text={t('puzzle.guest')}
      />
      <PuzzleRules timeZone={timeZone} />
    </SubPage>
  );
}

function PuzzleResult({
  view,
  week,
  date,
  justPlayed,
  titleRef,
}: {
  readonly view: PuzzleView;
  readonly week: ReturnType<typeof usePuzzleWeek>;
  readonly date: string;
  readonly justPlayed: boolean;
  readonly titleRef: RefObject<ViewInstance | null>;
}) {
  const { t } = useTranslation();
  const { outcome, share } = useShare();
  const solved = view.correct === true;
  const text = t('puzzle.shareText', {
    day: view.day,
    symbol: solved ? '🟩' : '⬜',
    status: t(solved ? 'puzzle.shareSolved' : 'puzzle.shareUnsolved'),
    streak: view.streak,
  });
  return (
    <BannerStage
      {...week}
      celebrate={justPlayed && solved}
      action={
        <View style={styles.share}>
          <Button
            variant="hero"
            label={t('puzzle.share')}
            onPress={() => {
              share(text);
            }}
          />
          {outcome === null ? null : (
            <AppText
              role={outcome === 'done' ? 'status' : 'alert'}
              variant="small"
              tone="onHero"
              style={styles.outcome}
            >
              {t(outcome === 'done' ? 'puzzle.shared' : 'friends.shareFailed')}
            </AppText>
          )}
        </View>
      }
    >
      <View style={styles.chips}>
        <Chip tone="hero" icon="calendar" label={date} />
        <StreakChip days={view.streak} />
      </View>
      <View ref={titleRef} {...(Platform.OS === 'web' ? { tabIndex: -1 } : {})}>
        <BannerTitle>{t(solved ? 'puzzle.correct' : 'puzzle.incorrect')}</BannerTitle>
      </View>
      <AppText tone="onHeroMuted">{t('puzzle.tomorrow')}</AppText>
      <AppText selectable variant="small" tone="onHeroMuted">
        {text}
      </AppText>
    </BannerStage>
  );
}

function StreakChip({ days }: { readonly days: number }) {
  const { t } = useTranslation();
  return days === 0 ? null : (
    <Chip tone="hero" icon="flame" label={t('puzzle.streak', { count: days })} />
  );
}

function PuzzleRules({ timeZone }: { readonly timeZone: string }) {
  const { t } = useTranslation();
  const rules: readonly (readonly [IconName, string])[] = [
    ['people', t('puzzle.ruleShared')],
    ['target', t('puzzle.ruleAttempt')],
    ['flame', t('puzzle.ruleStreak')],
    ['bolt', t('puzzle.ruleXp')],
    ['clock', t('puzzle.reset', { zone: timeZone })],
  ];
  return (
    <Section title={t('rush.howTitle')}>
      <Card style={styles.rows}>
        {rules.map(([icon, text]) => (
          <DetailRow key={icon} icon={icon} text={text} />
        ))}
      </Card>
    </Section>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.s, paddingBottom: SPACE.s },
  share: { gap: SPACE.s },
  outcome: { textAlign: 'center' },
  rows: { gap: SPACE.l },
});
