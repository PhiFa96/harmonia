import { catalogue } from '@harmonia/content/catalogue';
import {
  dueFromEarlierDays,
  isPracticeLesson,
  REVIEW_LESSON_ID,
  todayPlan,
  WEAKNESS_LESSON_ID,
  weaknessPlan,
} from '@harmonia/content';
import type { TodayStep } from '@harmonia/content';
import { SPACE } from '@harmonia/ui';
import { AppText, Button, Card } from '@harmonia/ui/native';
import { router } from 'expo-router';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { useContentText } from '@/content/use-content-text';
import { useLearningState } from '@/state/learning';
import { useLearningRatings } from '@/storage/use-learning-ratings';
import { useReviews } from '@/storage/use-reviews';
import { useDueReviews } from './review-entry';

/** Ein klarer nächster Schritt mit Begründung statt vieler gleichrangiger Einstiege (ADR 0094). */
export function TodayPlan() {
  const { t } = useTranslation();
  const text = useContentText();
  const due = useDueReviews();
  const reviews = useReviews();
  const ratings = useLearningRatings();
  const path = useLearningState((state) => state.path);
  const drafts = useLearningState((state) => state.drafts);
  const rows = useLearningState((state) => state.rows);
  const weakness = useMemo(
    () =>
      weaknessPlan(
        catalogue,
        ratings,
        path
          .flatMap((unit) => unit.lessons)
          .filter((lesson) => lesson.status !== 'locked')
          .map((lesson) => lesson.id),
        Date.now(),
      ) !== undefined,
    [path, ratings],
  );
  // Lade- und Fehlerzustand zeigt der Lernweg darunter.
  if (!due.ready || !path.length) return null;
  const last = rows.reduce<{ id: string; at: number } | undefined>((latest, { event }) => {
    if (event.kind !== 'lesson' || isPracticeLesson(event.lessonId)) return latest;
    return !latest || event.finishedAt > latest.at
      ? { id: event.lessonId, at: event.finishedAt }
      : latest;
  }, undefined);
  const steps = todayPlan({
    path,
    drafts,
    due: dueFromEarlierDays(catalogue, reviews, due, new Date(Date.now()).setHours(0, 0, 0, 0)),
    weakness,
    lastLessonId: last?.id,
  });
  const lessonTitle = (id: string) => {
    if (id === REVIEW_LESSON_ID) return t('review.skillsTitle');
    if (id === WEAKNESS_LESSON_ID) return t('adaptive.weaknessTitle');
    const lesson = path.flatMap((unit) => unit.lessons).find((value) => value.id === id);
    return lesson ? text(lesson.titleKey) : '';
  };
  const openLesson = (id: string) => {
    router.push({ pathname: '/lesson', params: { id } });
  };
  const describe = (step: TodayStep) => {
    switch (step.kind) {
      case 'resume':
        return {
          title: t('today.resumeTitle'),
          reason: lessonTitle(step.lessonId),
          action: t('today.resumeAction'),
          open: () => {
            openLesson(step.lessonId);
          },
        };
      case 'review':
        return {
          title: t('today.reviewTitle'),
          reason: t('today.reviewReason', { count: step.count }),
          action: t('today.reviewAction'),
          open: () => {
            router.push('/review');
          },
        };
      case 'lesson':
        return {
          title: text(step.lesson.titleKey),
          reason: t(
            (
              {
                first: 'today.lessonReasonFirst',
                retry: 'today.lessonReasonRetry',
                continue: 'today.lessonReasonContinue',
                new: 'today.lessonReasonNew',
              } as const
            )[step.reason],
          ),
          action: t('today.lessonAction'),
          open: () => {
            openLesson(step.lesson.id);
          },
        };
      case 'weakness':
        return {
          title: t('today.weaknessTitle'),
          reason: t('today.weaknessReason'),
          action: t('today.weaknessAction'),
          open: () => {
            openLesson(WEAKNESS_LESSON_ID);
          },
        };
    }
  };
  return (
    <Card>
      <View style={styles.content} testID="today-plan">
        <AppText variant="title2">{t('today.title')}</AppText>
        {steps.some((step) => step.kind === 'lesson' || step.kind === 'resume') ? null : (
          <AppText>{t('today.done')}</AppText>
        )}
        {steps.map((step, index) => {
          const view = describe(step);
          return (
            <View key={step.kind} style={styles.step}>
              {steps.length > 1 ? (
                <AppText variant="overline" tone="muted">
                  {t('today.step', { count: index + 1 })}
                </AppText>
              ) : null}
              <AppText variant="title3">{view.title}</AppText>
              <AppText tone="muted">{view.reason}</AppText>
              <Button
                testID={`today-${step.kind}`}
                variant={index === 0 ? 'primary' : 'secondary'}
                {...(index === 0 ? {} : { size: 'medium' as const })}
                label={view.action}
                onPress={view.open}
              />
            </View>
          );
        })}
      </View>
    </Card>
  );
}
const styles = StyleSheet.create({ content: { gap: SPACE.l }, step: { gap: SPACE.s } });
