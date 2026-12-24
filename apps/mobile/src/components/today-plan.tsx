import { catalogue } from '@harmonia/content/catalogue';
import {
  dueFromEarlierDays,
  REVIEW_LESSON_ID,
  todayPlan,
  WEAKNESS_LESSON_ID,
  weaknessPlan,
} from '@harmonia/content';
import type { PathLesson, TodayStep } from '@harmonia/content';
import type { Wave } from '@harmonia/ui';
import { LAYOUT, RADIUS, SPACE } from '@harmonia/ui';
import type { IconName, RibbonNote } from '@harmonia/ui/native';
import { AppText, Button, Chip, Icon, KeyCard, Stage, useUiTheme } from '@harmonia/ui/native';
import { router } from 'expo-router';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { useContentText } from '@/content/use-content-text';
import { currentStep, lastLessonId } from '@/state/current-step';
import { useLearningState } from '@/state/learning';
import { useLearningRatings } from '@/storage/use-learning-ratings';
import { useReviews } from '@/storage/use-reviews';
import { IconTile } from './entry-card';
import { Grid } from './grid';
import { useDueReviews } from './review-entry';
import { useWide } from './use-wide';

const STEP_ICONS: Readonly<Record<TodayStep['kind'], IconName>> = {
  resume: 'play',
  review: 'refresh',
  lesson: 'note',
  weakness: 'target',
};

/** Höhe des Notenbands über dem Text auf schmalen Bildschirmen (pt) */
const BAND = 76;
/** Notenband der Bühne: auf dem Handy über dem Text, auf breiten Bildschirmen rechts daneben */
const RIBBONS = {
  narrow: {
    gap: 9,
    opacity: 0.3,
    wave: (width: number): Wave => ({
      axis: 'x',
      center: BAND * 0.68,
      amplitude: BAND * 0.12,
      length: width * 0.9,
      phase: 2.6,
    }),
  },
  wide: {
    gap: 13,
    opacity: 0.34,
    wave: (width: number, height: number): Wave => ({
      axis: 'x',
      center: height * 0.54,
      amplitude: height * 0.11,
      length: width * 0.52,
      phase: 1.2,
    }),
    fade: [0.44, 0.64],
  },
} as const;
/** Bereich der Bühne, über den sich die Noten verteilen */
const SPREAD = { narrow: [0.1, 0.9], wide: [0.6, 0.95] } as const;

/** Lage der Lektionen auf dem Band; jede behält ihren Ton, während der Lernweg weiterläuft. */
const MELODY = [2, 3, 5, 4, 6, 3, 1, 4, 5, 7, 6, 4] as const;
const SHOWN = 5;

/** Fünf Lektionen rund um den Schritt: geschafft weiß, dieser gelb, die nächsten blass. */
function pathNotes(
  lessons: readonly PathLesson[],
  id: string | undefined,
  [from, to]: readonly [number, number],
): RibbonNote[] {
  const here = lessons.findIndex((lesson) => lesson.id === id);
  const start = Math.max(0, Math.min(here - 1, lessons.length - SHOWN));
  return lessons.slice(start, start + SHOWN).map((_, offset) => {
    const index = start + offset;
    return {
      at: from + ((to - from) * offset) / (SHOWN - 1),
      position: MELODY[index % MELODY.length] ?? 4,
      accent: index === here,
      faint: here !== -1 && index > here,
    };
  });
}

/** Ein klarer nächster Schritt mit Begründung statt vieler gleichrangiger Einstiege (ADR 0094). */
export function TodayPlan() {
  const { t } = useTranslation();
  const text = useContentText();
  const { colors } = useUiTheme();
  const layout = useWide() ? 'wide' : 'narrow';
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
  const last = lastLessonId(rows);
  const steps = todayPlan({
    path,
    drafts,
    due: dueFromEarlierDays(catalogue, reviews, due, new Date(Date.now()).setHours(0, 0, 0, 0)),
    weakness,
    lastLessonId: last,
  });
  const lessons = path.flatMap((unit) => unit.lessons);
  const lessonTitle = (id: string) => {
    if (id === REVIEW_LESSON_ID) return t('review.skillsTitle');
    if (id === WEAKNESS_LESSON_ID) return t('adaptive.weaknessTitle');
    const lesson = lessons.find((value) => value.id === id);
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
  const [first, ...more] = steps;
  const main = first && describe(first);
  const learning = steps.some((step) => step.kind === 'lesson' || step.kind === 'resume');
  const focus = first?.kind === 'resume' ? first.lessonId : currentStep(path, last)?.lessonId;
  return (
    <View style={styles.plan} testID="today-plan">
      <Stage
        ribbon={{ ...RIBBONS[layout], notes: pathNotes(lessons, focus, SPREAD[layout]) }}
        style={[styles.stage, layout === 'wide' ? styles.stageWide : styles.stageNarrow]}
      >
        <View style={[styles.texts, layout === 'wide' ? styles.textsWide : null]}>
          <View style={styles.eyebrow}>
            <AppText variant="overline" role="heading" tone="onHeroMuted">
              {t('today.title')}
            </AppText>
            {more.length ? <Chip tone="hero" label={t('today.step', { count: 1 })} /> : null}
          </View>
          <AppText variant={layout === 'wide' ? 'display' : 'title1'} tone="onHero">
            {main ? main.title : t('today.doneTitle')}
          </AppText>
          {main ? <AppText tone="onHeroMuted">{main.reason}</AppText> : null}
          {learning ? null : <AppText tone="onHeroMuted">{t('today.done')}</AppText>}
        </View>
        <Button
          testID={`today-${first?.kind ?? 'practice'}`}
          variant="hero"
          label={main ? main.action : t('tutor.practice')}
          onPress={
            main
              ? main.open
              : () => {
                  router.push('/practice');
                }
          }
          style={layout === 'wide' ? styles.actionWide : null}
        />
      </Stage>
      {more.length ? (
        <Grid columns={layout === 'wide' ? more.length : 1}>
          {more.map((step, index) => {
            const view = describe(step);
            return (
              <KeyCard
                key={step.kind}
                testID={`today-${step.kind}`}
                label={view.title}
                face={colors.surface}
                edge={colors.surfaceEdge}
                border={colors.surfaceEdge}
                onPress={view.open}
                style={styles.step}
              >
                <IconTile icon={STEP_ICONS[step.kind]} />
                <View style={styles.stepTexts}>
                  <AppText variant="overline" tone="muted">
                    {t('today.step', { count: index + 2 })}
                  </AppText>
                  <AppText variant="title3">{view.title}</AppText>
                  <AppText variant="small" tone="muted">
                    {view.reason}
                  </AppText>
                </View>
                <Icon name="chevronRight" color={colors.primary} />
              </KeyCard>
            );
          })}
        </Grid>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  plan: { gap: SPACE.m },
  stage: { borderRadius: RADIUS.sheet, gap: SPACE.xl },
  stageNarrow: { padding: SPACE.xl, paddingTop: SPACE.xl + BAND },
  stageWide: { padding: SPACE.xxl },
  texts: { gap: SPACE.xs },
  textsWide: { maxWidth: LAYOUT.maxContentWidth * 0.8 },
  eyebrow: { flexDirection: 'row', alignItems: 'center', gap: SPACE.m },
  actionWide: { alignSelf: 'flex-start', minWidth: 240 },
  step: { flexGrow: 1, flexDirection: 'row', alignItems: 'center', gap: SPACE.m, padding: SPACE.l },
  stepTexts: { flex: 1, gap: 2 },
});
