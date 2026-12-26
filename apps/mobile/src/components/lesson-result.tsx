import type { LessonProgress, lessonPlan, PathLesson } from '@harmonia/content';
import { REVIEW_LESSON_ID, skillResults } from '@harmonia/content';
import type { LessonSession } from '@harmonia/exercises';
import { lessonSummary } from '@harmonia/exercises';
import { SPACE } from '@harmonia/ui';
import type { ChipProps } from '@harmonia/ui/native';
import { AppText, Button, Card, ProgressBar } from '@harmonia/ui/native';
import type { RefObject } from 'react';
import { useTranslation } from 'react-i18next';
import type { ViewInstance } from 'react-native';
import { StyleSheet, View } from 'react-native';

import { useContentText } from '@/content/use-content-text';
import type { useLessonResult } from '@/storage/use-lesson-result';
import { DockBar, Docked } from './action-dock';
import { Columns } from './columns';
import { DetailRow } from './detail-row';
import { LessonCompletionStatus } from './lesson-completion-status';
import { LessonMastery } from './lesson-mastery';
import { ResultStage } from './result-stage';

export interface LessonResultProps {
  readonly content: NonNullable<ReturnType<typeof lessonPlan>>;
  readonly lesson: LessonSession;
  /** Ziel für den Fokus nach dem Wechsel auf das Ergebnis */
  readonly titleRef: RefObject<ViewInstance | null>;
  /** Freies Üben ohne Freischaltung, XP und Münzen */
  readonly practice: boolean;
  readonly progress: LessonProgress;
  readonly reward: {
    readonly xp: number;
    readonly coins: number;
    readonly streak: number;
    /** Vom Server bestätigt; sonst auf diesem Gerät berechnet */
    readonly confirmed: boolean;
  };
  readonly today: { readonly xp: number; readonly goal: number };
  readonly storage: ReturnType<typeof useLessonResult>;
  /** Nächste Lektion des Lernwegs nach dem Bestehen */
  readonly following: PathLesson | undefined;
  /** Die Lektion war schon vor diesem Durchgang bestanden. */
  readonly repeated: boolean;
  readonly onRestart: () => void;
  readonly onOpen: (lessonId: string) => void;
  readonly onLeave: () => void;
}

/** Ergebnis einer Lektion oder eines Übungsdurchgangs mit dem nächsten Schritt in der Leiste. */
export function LessonResult({
  content,
  lesson,
  titleRef,
  practice,
  progress,
  reward,
  today,
  storage,
  following,
  repeated,
  onRestart,
  onOpen,
  onLeave,
}: LessonResultProps) {
  const { t } = useTranslation();
  const text = useContentText();
  const summary = lessonSummary(lesson);
  const passed = !practice && progress.passed;
  const finished = storage.status === 'saved' || storage.status === 'memory';
  const next = following && following.id !== content.id ? following : undefined;
  const daily = t('motivation.dailyProgress', today);
  const chips: Pick<ChipProps, 'icon' | 'label'>[] = practice
    ? []
    : [
        { icon: 'star', label: t('flow.xp', { count: reward.xp }) },
        ...(reward.streak > 0
          ? [{ icon: 'flame', label: t('flow.streak', { count: reward.streak }) } as const]
          : []),
        ...(reward.coins > 0
          ? [{ icon: 'coin', label: t('motivation.coinsEarned', { count: reward.coins }) } as const]
          : []),
      ];
  const restart = (
    <Button
      variant={next ? 'secondary' : 'primary'}
      label={t(practice ? 'exercise.restart' : 'lesson.restart')}
      disabled={!finished}
      onPress={onRestart}
    />
  );
  const hint = next
    ? t('mastery.nextReason')
    : !practice && !passed && !repeated
      ? t('mastery.retryReason')
      : undefined;
  return (
    <>
      <Columns
        first={
          <>
            <ResultStage
              title={t(
                practice ? 'exercise.complete' : passed ? 'lesson.passed' : 'lesson.complete',
              )}
              titleRef={titleRef}
              score={{ correct: summary.correct, total: summary.answered }}
              summary={t('lesson.initialResult', summary)}
              chips={chips}
              celebrate={passed}
            >
              {practice ? null : (
                <LessonCompletionStatus
                  onHero
                  progress={progress}
                  minimumChoirCorrect={content.minimumChoirCorrect}
                />
              )}
            </ResultStage>
            <View style={styles.saved}>
              <AppText
                variant="footnote"
                aria-live="polite"
                tone={storage.status === 'error' ? 'danger' : 'muted'}
                style={styles.center}
              >
                {t(
                  storage.status === 'memory'
                    ? 'onboarding.temporaryHint'
                    : storage.status === 'saved'
                      ? 'lesson.saved'
                      : storage.status === 'error'
                        ? 'lesson.saveError'
                        : 'lesson.saving',
                )}
              </AppText>
              {storage.status === 'error' ? (
                <Button label={t('lesson.retrySave')} onPress={storage.retrySave} />
              ) : null}
            </View>
            <LessonMastery results={skillResults(content, lesson)} />
          </>
        }
        second={
          <>
            {practice ? null : (
              <Card style={styles.card}>
                <View style={styles.goal}>
                  <AppText variant="title3">{t('motivation.dailyTitle')}</AppText>
                  <AppText variant="small" tone="muted">
                    {daily}
                  </AppText>
                </View>
                <ProgressBar
                  value={today.goal > 0 ? Math.min(1, today.xp / today.goal) : 1}
                  label={t('motivation.dailyTitle')}
                  valueText={daily}
                />
              </Card>
            )}
            <Card style={styles.card}>
              {summary.accuracy !== null ? (
                <DetailRow
                  icon="target"
                  text={t('lesson.accuracy', { value: Math.round(summary.accuracy * 100) })}
                />
              ) : null}
              <DetailRow
                icon="check"
                text={t('exercise.independent', { count: summary.independentCorrect })}
              />
              {summary.assisted > 0 ? (
                <DetailRow
                  icon="bulb"
                  text={t('exercise.assistedSummary', { count: summary.assisted })}
                />
              ) : null}
              {summary.skipped > 0 ? (
                <DetailRow
                  icon="headphones"
                  text={t('exercise.skippedSummary', { count: summary.skipped })}
                />
              ) : null}
              {summary.reviewTotal > 0 ? (
                <DetailRow
                  icon="refresh"
                  text={t('lesson.reviewResult', {
                    correct: summary.reviewCorrect,
                    count: summary.reviewAnswered,
                  })}
                />
              ) : null}
              {summary.reviewAssisted > 0 ? (
                <DetailRow
                  icon="bulb"
                  text={t('lesson.reviewAssisted', { count: summary.reviewAssisted })}
                />
              ) : null}
              {summary.reviewSkipped > 0 ? (
                <DetailRow
                  icon="headphones"
                  text={t('lesson.reviewSkipped', { count: summary.reviewSkipped })}
                />
              ) : null}
              {/* Ohne Fehler sagt schon der Ring alles. */}
              {summary.reviewTotal > 0 ? (
                <DetailRow
                  icon="note"
                  text={
                    summary.unresolved > 0
                      ? t('lesson.unresolved', { count: summary.unresolved })
                      : t('lesson.allResolved')
                  }
                />
              ) : null}
              {storage.attempt ? (
                <DetailRow
                  icon="clock"
                  text={t('lesson.duration', {
                    minutes: Math.floor(storage.attempt.durationMs / 60000),
                    seconds: Math.floor(storage.attempt.durationMs / 1000) % 60,
                  })}
                />
              ) : null}
            </Card>
            <View style={styles.notes}>
              {practice ? (
                <AppText variant="footnote" tone="muted">
                  {t(
                    content.id === REVIEW_LESSON_ID
                      ? 'review.noRewards'
                      : 'adaptive.practiceResult',
                  )}
                </AppText>
              ) : (
                <>
                  {summary.reviewTotal > 0 || !progress.passed ? (
                    <AppText variant="footnote" tone="muted">
                      {t('path.resultHint')}
                    </AppText>
                  ) : null}
                  {reward.confirmed ? null : (
                    <AppText variant="footnote" tone="muted">
                      {t('flow.localReward')}
                    </AppText>
                  )}
                </>
              )}
            </View>
          </>
        }
      />
      <View style={styles.actions}>
        {next ? restart : null}
        <Button
          size="medium"
          variant="ghost"
          label={t(practice ? 'adaptive.returnPractice' : 'lesson.home')}
          disabled={!finished}
          onPress={onLeave}
        />
      </View>
      <Docked>
        <DockBar>
          {hint === undefined ? null : (
            <AppText variant="footnote" tone="muted">
              {hint}
            </AppText>
          )}
          {next ? (
            <Button
              testID="lesson-next"
              label={t('mastery.next', { title: text(next.titleKey) })}
              disabled={!finished}
              onPress={() => {
                onOpen(next.id);
              }}
            />
          ) : (
            restart
          )}
        </DockBar>
      </Docked>
    </>
  );
}

const styles = StyleSheet.create({
  card: { gap: SPACE.m },
  saved: { gap: SPACE.m },
  center: { textAlign: 'center' },
  goal: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    columnGap: SPACE.m,
  },
  notes: { gap: SPACE.s },
  actions: { gap: SPACE.m },
});
