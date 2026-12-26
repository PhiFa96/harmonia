import { currentMotivation, useMotivation } from '@/state/motivation';
import { catalogue } from '@harmonia/content/catalogue';
import {
  lessonProgress,
  lessonPlan,
  lessonReward,
  DEFAULT_REWARD_RULE,
  rewardRuleAt,
  validateLearningEvent,
  adaptiveLessonPlan,
  weaknessPlan,
  WEAKNESS_LESSON_ID,
  REVIEW_LESSON_ID,
  isAdaptivePlanKey,
  isPracticeLesson,
  practiceSourceLessons,
  reviewSkillPlan,
  dueReviews,
  nextLesson,
} from '@harmonia/content';
import {
  activeLessonSession,
  currentItem,
  exercisePrompt,
  lessonSummary,
  nextExercise,
} from '@harmonia/exercises';
import { SPACE } from '@harmonia/ui';
import { AppText, Button, Card, Chip } from '@harmonia/ui/native';
import { router, useFocusEffect, useLocalSearchParams, usePreventRemove } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import type { ViewInstance, ScrollViewInstance } from 'react-native';
import { AccessibilityInfo, Platform, StyleSheet, View } from 'react-native';
import { DockBar, Docked } from '@/components/action-dock';
import { ExerciseTask } from '@/components/exercise-task';
import { playAnswerSound } from '@/audio/answer-sounds';
import { focusOn } from '@/components/focus-on';
import { LessonIntroduction } from '@/components/lesson-introduction';
import { LessonResult } from '@/components/lesson-result';
import { Page } from '@/components/page';
import { RestStage } from '@/components/rest-stage';
import { RoundRecap } from '@/components/task-progress';
import { RuleLookup } from '@/components/rule-lookup';
import type { StopStageProps } from '@/components/stop-stage';
import { StopStage } from '@/components/stop-stage';
import { WaitNote } from '@/components/wait-note';
import { useLocale } from '@/i18n';
import { useLessonFlow } from '@/storage/use-lesson-flow';
import { useLessonResult } from '@/storage/use-lesson-result';
import { selectedLesson } from '@/content';
import { useContentText } from '@/content/use-content-text';
import { useLearningState } from '@/state/learning';
import { useAuthState } from '@/auth';
import { useLearningRatings } from '@/storage/use-learning-ratings';
import { useReviews } from '@/storage/use-reviews';
import { lessonSelectionGroup } from '@/content/adaptive-config';

export default function LessonScreen() {
  const { t } = useTranslation();
  const contentText = useContentText();
  const { id } = useLocalSearchParams();
  const learning = useLearningState();
  const owner = useAuthState((s) => s.session?.user.id ?? 'guest');
  const ratings = useLearningRatings();
  const reviews = useReviews();
  const frozenReview = useRef<{
    owner: string;
    plan: NonNullable<ReturnType<typeof lessonPlan>>;
  } | null>(null);
  if (frozenReview.current?.owner !== owner || id !== REVIEW_LESSON_ID || learning.scope !== owner)
    frozenReview.current = null;
  const selectedContent = useMemo(() => {
    if (id === REVIEW_LESSON_ID) {
      const saved = learning.drafts[REVIEW_LESSON_ID];
      const reached = learning.path
        .flatMap((u) => u.lessons)
        .filter((l) => l.status !== 'locked')
        .map((l) => l.id);
      return (
        (saved && lessonPlan(catalogue, id, saved.planKey)) ??
        reviewSkillPlan(
          catalogue,
          dueReviews(catalogue, reviews, Date.now(), reached).skills.map((s) => s.id),
          reached,
        )
      );
    }
    if (id === WEAKNESS_LESSON_ID) {
      const saved = learning.drafts[WEAKNESS_LESSON_ID];
      return (
        (saved && lessonPlan(catalogue, id, saved.planKey)) ??
        weaknessPlan(
          catalogue,
          ratings,
          learning.path
            .flatMap((u) => u.lessons)
            .filter((l) => l.status !== 'locked')
            .map((l) => l.id),
          Date.now(),
        )
      );
    }
    const selected = selectedLesson(id);
    return selected
      ? lessonSelectionGroup(owner) === 'adaptive'
        ? adaptiveLessonPlan(catalogue, selected.id, ratings, Date.now())
        : lessonPlan(catalogue, selected.id)
      : undefined;
  }, [id, owner, ratings, reviews, learning.path, learning.drafts]);
  if (
    id === REVIEW_LESSON_ID &&
    learning.phase === 'ready' &&
    learning.scope === owner &&
    selectedContent &&
    !frozenReview.current
  )
    frozenReview.current = { owner, plan: selectedContent };
  // Completing the last due skill clears its draft and removes it from the queue.
  // Keep this route's plan so its saved result remains visible until the learner leaves.
  const content =
    id === REVIEW_LESSON_ID ? (frozenReview.current?.plan ?? selectedContent) : selectedContent;
  const practice = content !== undefined && isPracticeLesson(content.id);
  const status = learning.path
    .flatMap((unit) => unit.lessons)
    .find((l) => l.id === content?.id)?.status;
  if (learning.phase !== 'ready' || learning.scope !== owner)
    return (
      <Page title={t('tabs.learn')}>
        <AppText tone="muted" aria-live="polite">
          {t('path.loading')}
        </AppText>
        <Button
          variant="ghost"
          label={t('lesson.home')}
          onPress={() => {
            router.dismissTo('/');
          }}
        />
      </Page>
    );
  if (!content)
    return id === REVIEW_LESSON_ID ? (
      <LessonStop
        title={t('review.emptyTitle')}
        text={t('review.empty')}
        back={t('review.back')}
        target="/review"
      />
    ) : id === WEAKNESS_LESSON_ID ? (
      <LessonStop
        title={t('adaptive.weaknessTitle')}
        text={t('adaptive.weaknessEmpty')}
        back={t('adaptive.returnPractice')}
        target="/practice"
      />
    ) : (
      <LessonStop
        title={t('lesson.missing')}
        text={t('learn.unavailable')}
        back={t('lesson.home')}
        target="/"
      />
    );
  const reached = new Set(
    learning.path
      .flatMap((u) => u.lessons)
      .filter((l) => l.status !== 'locked')
      .map((l) => l.id),
  );
  const accessible = practice
    ? practiceSourceLessons(content.planKey).every((id) => reached.has(id))
    : status && status !== 'locked';
  if (!accessible) {
    const unit = learning.path.find((own) => own.lessons.some((l) => l.id === content.id));
    return (
      <LessonStop
        alert
        title={practice ? practiceTitle(t, content.id) : contentText(content.titleKey)}
        text={t(
          unit?.lessonOrder === 'independent'
            ? 'path.independentLessonLocked'
            : 'path.lessonLocked',
        )}
        back={t('lesson.home')}
        target="/"
      />
    );
  }
  return (
    <LessonPlayer
      key={`${owner}:${content.id}:${String(content.contentVersion)}`}
      content={content}
    />
  );
}

function practiceTitle(t: TFunction, id: string) {
  return t(id === REVIEW_LESSON_ID ? 'review.skillsTitle' : 'adaptive.weaknessTitle');
}

/** Hinweis statt Lektion, wenn es sie nicht gibt oder sie noch gesperrt ist */
function LessonStop({
  back,
  target,
  ...stage
}: Omit<StopStageProps, 'action'> & {
  readonly back: string;
  readonly target: '/' | '/practice' | '/review';
}) {
  return (
    <Page title={stage.title} titleHidden>
      <StopStage
        {...stage}
        action={
          <Button
            variant="hero"
            label={back}
            onPress={() => {
              router.dismissTo(target);
            }}
          />
        }
      />
    </Page>
  );
}

function LessonPlayer({
  content: initialContent,
}: {
  readonly content: NonNullable<ReturnType<typeof lessonPlan>>;
}) {
  const { t } = useTranslation();
  const contentText = useContentText();
  const locale = useLocale();
  const { resume } = useLocalSearchParams();
  // „Weitermachen“ auf der Startseite ist schon die Zusage, hier wird nicht noch einmal gefragt.
  const flow = useLessonFlow(initialContent, resume === 'now');
  const content = flow.plan;
  const practice = isPracticeLesson(content.id);
  const title = practice ? practiceTitle(t, content.id) : contentText(content.titleKey);
  const lesson = flow.session;
  const answer = flow.draft.answer;
  const [paused, setPaused] = useState(false);
  const [exitError, setExitError] = useState(false);
  const [leaving, setLeaving] = useState(false);
  /** Aufgabe, zu der gerade die Regel aufgeschlagen ist */
  const [ruleTask, setRuleTask] = useState<string | null>(null);
  const repeatExit = useRef<(() => void) | null>(null);
  const learning = useLearningState();
  const scroll = useRef<ScrollViewInstance>(null);
  const question = useRef<ViewInstance>(null);
  const session = lesson ? activeLessonSession(lesson) : undefined;
  const item = session ? currentItem(session) : undefined;
  const task = lesson && session ? `${lesson.phase}:${String(session.index)}` : '';
  const summary = lesson ? lessonSummary(lesson) : undefined;
  const storage = useLessonResult(
    flow.resume ? null : lesson,
    flow.draft.id,
    new Date(flow.draft.startedAt).toISOString(),
    flow.draft.finishedAt,
    flow.draft.timeZone,
  );
  usePreventRemove(
    !leaving &&
      !(
        lesson?.phase === 'complete' &&
        (storage.status === 'saved' || storage.status === 'memory')
      ),
    ({ repeat }) => {
      repeatExit.current = repeat;
      setPaused(true);
    },
  );
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;
    const href = window.location.href;
    const historyState: unknown = window.history.state;
    // Expo verarbeitet Browser-Popstate außerhalb von beforeRemove. Vor dessen Listener
    // die aktuelle Route erhalten; der bestätigte Rückweg läuft über den Router.
    const onPop = (event: PopStateEvent) => {
      if (
        leaving ||
        (lesson?.phase === 'complete' &&
          (storage.status === 'saved' || storage.status === 'memory')) ||
        window.location.href === href
      )
        return;
      event.stopImmediatePropagation();
      window.history.pushState(historyState, '', href);
      repeatExit.current = null;
      setPaused(true);
    };
    window.addEventListener('popstate', onPop, true);
    return () => {
      window.removeEventListener('popstate', onPop, true);
    };
  }, [leaving, lesson?.phase, storage.status]);
  useEffect(() => {
    if (!leaving) return;
    const repeat = repeatExit.current;
    repeatExit.current = null;
    if (repeat) repeat();
    else router.dismissTo(practice ? '/practice' : '/');
  }, [leaving, practice]);
  useEffect(() => {
    if (storage.status === 'saved' || storage.status === 'memory')
      void flow.clear().catch(() => {
        setExitError(true);
      });
  }, [storage.status, flow.clear]);
  const leave = async (discard = false) => {
    setExitError(false);
    try {
      if (discard) await flow.clear();
      else await flow.flush();
      setLeaving(true);
    } catch {
      setExitError(true);
    }
  };
  const repeated = useMemo(() => {
    const previous = learning.rows.filter(
      (row) =>
        row.event.id !== flow.draft.id &&
        row.event.kind === 'lesson' &&
        row.event.lessonId === content.id &&
        row.event.contentVersion === content.contentVersion &&
        row.event.timeZone,
    );
    return previous.some((row) => {
      try {
        return validateLearningEvent(catalogue, row.event).lesson?.passed;
      } catch {
        return false;
      }
    });
  }, [learning.rows, flow.draft.id, content.id, content.contentVersion]);
  const own = learning.rows.find((row) => row.event.id === flow.draft.id);
  const motivation = useMotivation();
  const finishedAt = flow.draft.finishedAt ?? Date.now();
  const rule = rewardRuleAt(motivation.data?.rules ?? [DEFAULT_REWARD_RULE], finishedAt);
  const xp = own?.reward?.amount ?? (lesson ? lessonReward(lesson, repeated, rule) : 0);
  const qualified = !practice && lesson ? lessonProgress(lesson).passed : false;
  const coins =
    own?.reward?.coins ?? (qualified ? (repeated ? rule.repeatCoins : rule.newCoins) : 0);
  const motivationView = currentMotivation(
    Date.now(),
    lesson?.phase === 'complete'
      ? {
          id: flow.draft.id,
          at: finishedAt,
          timeZone: flow.draft.timeZone,
          amount: xp,
          qualified,
          coins,
        }
      : undefined,
  );
  const streak = motivationView.summary.streak.current;
  const passedNow = lesson?.phase === 'complete' && !practice && qualified;
  const phaseBefore = useRef(lesson?.phase);
  useEffect(() => {
    // Nur beim Übergang, nicht beim erneuten Öffnen eines fertigen Durchgangs
    if (phaseBefore.current !== undefined && phaseBefore.current !== 'complete' && passedNow)
      playAnswerSound('complete');
    phaseBefore.current = lesson?.phase;
  }, [lesson?.phase, passedNow]);
  const heading = item
    ? exercisePrompt(item, locale)
    : lesson?.phase === 'review-intro'
      ? t('lesson.reviewTitle')
      : lesson?.phase === 'complete'
        ? t(practice ? 'exercise.complete' : passedNow ? 'lesson.passed' : 'lesson.complete')
        : title;
  const showTop = useCallback(() => {
    scroll.current?.scrollTo({ y: 0, animated: false });
  }, []);
  const focusQuestion = useCallback(() => {
    showTop();
    if (Platform.OS === 'web') focusOn(question.current);
    else if (Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(heading);
  }, [heading, showTop]);
  useFocusEffect(
    useCallback(() => {
      focusQuestion();
    }, [focusQuestion, item, lesson?.phase, flow.resume]),
  );
  const start = flow.start;
  // Karten zur aktuellen Fähigkeit; die Karten dieser Lektion stehen vorn.
  const initialIndex =
    lesson && session
      ? lesson.phase === 'review'
        ? (lesson.reviewOrigins[session.index] ?? -1)
        : session.index
      : -1;
  const skillIds = content.exerciseSources[initialIndex]?.skillIds ?? [];
  const introduced = new Set(content.introduction.map((card) => card.titleKey));
  const matching = catalogue.knowledgeCards.filter((card) =>
    card.skillIds.some((id) => skillIds.includes(id)),
  );
  const ruleCards = [
    ...matching.filter((card) => introduced.has(card.titleKey)),
    ...matching.filter((card) => !introduced.has(card.titleKey)),
  ];
  const mistakes =
    lesson?.initial.records.filter(
      (record) =>
        !record.result.correct &&
        content.exerciseSources[record.index]?.skillIds.some((id) => skillIds.includes(id)),
    ).length ?? 0;
  const following = qualified ? nextLesson(learning.path, content.id) : undefined;
  useEffect(() => {
    // Die Meldung steht oben; gestartet wird unten in der Leiste.
    if (flow.accessError) scroll.current?.scrollTo({ y: 0, animated: false });
  }, [flow.accessError]);
  const waiting = flow.resume && !paused;
  // Anteil der ersten Runde; danach fehlen nur noch die Wiederholungen.
  const progress = !lesson
    ? 0
    : lesson.phase === 'initial' && session
      ? session.index / session.items.length
      : 1;
  const complete = !waiting && !paused && lesson?.phase === 'complete';
  // Auf der ersten Karte steht der Titel groß auf der Seite, darüber wäre er doppelt.
  const cover = !waiting && !paused && !lesson && flow.draft.introCard === 0;
  return (
    <Page ref={scroll} title={title} titleHidden={cover} spread={complete} headerSpread>
      {flow.accessError ? (
        <AppText role="alert" tone="danger">
          {t('paywall.accessError')}
        </AppText>
      ) : null}
      {flow.accessPending ? <WaitNote text={t('paywall.loading')} /> : null}
      {waiting && flow.entering ? null : waiting ? (
        <>
          <RestStage
            title={t(flow.changed ? 'flow.changed' : 'flow.resumeTitle')}
            text={t(flow.changed ? 'flow.changedHint' : 'flow.resumeHint')}
            progress={flow.changed ? 0 : progress}
            action={
              <Button
                variant="hero"
                icon={flow.changed ? 'refresh' : 'play'}
                label={t(flow.changed ? 'flow.newAttempt' : 'flow.resume')}
                onPress={() => {
                  if (flow.changed) flow.restart();
                  else flow.continue();
                }}
              />
            }
          />
          {flow.changed ? null : (
            <Button
              variant="ghost"
              label={t('flow.newAttempt')}
              onPress={() => {
                flow.restart();
              }}
            />
          )}
        </>
      ) : paused ? (
        <>
          <RestStage
            title={t('flow.pauseTitle')}
            text={t('flow.pauseHint')}
            progress={progress}
            action={
              <Button
                variant="hero"
                label={t('flow.continueHere')}
                onPress={() => {
                  setPaused(false);
                  repeatExit.current = null;
                }}
              />
            }
          />
          <Button
            variant="secondary"
            label={t(practice ? 'adaptive.returnPractice' : 'flow.pauseLeave')}
            disabled={flow.status === 'saving' || flow.status === 'error'}
            onPress={() => {
              void leave();
            }}
          />
          <Button
            variant="ghost"
            label={t('flow.discard')}
            onPress={() => {
              void leave(true);
            }}
          />
          {flow.status === 'error' || exitError ? (
            <AppText role="alert" tone="danger">
              {t('flow.saveError')}
            </AppText>
          ) : null}
          {flow.status === 'error' ? (
            <Button label={t('lesson.retrySave')} onPress={flow.retry} />
          ) : null}
        </>
      ) : !lesson ? (
        <>
          {cover ? (
            <View style={styles.cover}>
              <View
                ref={question}
                aria-label={heading}
                {...(Platform.OS === 'web' ? { tabIndex: -1 } : {})}
              >
                <AppText variant="title1">{title}</AppText>
              </View>
              {practice ? (
                <AppText tone="muted">{t('adaptive.weaknessIntro')}</AppText>
              ) : (
                <View style={styles.chips}>
                  <Chip
                    tone="primary"
                    icon="note"
                    label={t('flow.mixNew', { count: content.newCount })}
                  />
                  {content.repetitionCount > 0 ? (
                    <Chip
                      icon="refresh"
                      label={t('flow.mixRepeat', { count: content.repetitionCount })}
                    />
                  ) : null}
                </View>
              )}
            </View>
          ) : null}
          {content.introduction.length > 0 ? (
            <LessonIntroduction
              lesson={content}
              showCompletionRule={!practice}
              initialCard={flow.draft.introCard}
              onCardSave={flow.card}
              onStart={start}
              onCardChange={showTop}
            />
          ) : (
            <Docked>
              <DockBar>
                <Button
                  label={t('lesson.start', { count: content.exercises.length })}
                  onPress={start}
                />
              </DockBar>
            </Docked>
          )}
          {cover && !practice && isAdaptivePlanKey(content.planKey) ? (
            <AppText variant="footnote" tone="muted">
              {t('adaptive.lessonHint')}
            </AppText>
          ) : null}
        </>
      ) : item && session ? (
        <ExerciseTask
          session={session}
          reportSource={{
            kind: 'lesson',
            lessonId: lesson.lesson.id,
            contentVersion: lesson.lesson.contentVersion,
            ...(lesson.lesson.planKey ? { planKey: lesson.lesson.planKey } : {}),
            seed: lesson.seed,
            round: lesson.phase === 'review' ? 'review' : 'initial',
            index:
              lesson.phase === 'review'
                ? (lesson.reviewOrigins[session.index] ?? -1)
                : session.index,
          }}
          item={item}
          answer={answer}
          question={question}
          scroll={scroll}
          progressText={t(
            lesson.phase === 'review' ? 'lesson.reviewProgress' : 'exercise.progress',
            { current: session.index + 1, total: session.items.length },
          )}
          progressLabel={t(
            lesson.phase === 'review' ? 'lesson.reviewProgressLabel' : 'lesson.progressLabel',
          )}
          progressNote={t(
            practice
              ? 'adaptive.practiceLabel'
              : lesson.phase === 'review'
                ? 'flow.errorPractice'
                : content.repetitionIndices.includes(session.index)
                  ? 'flow.repetition'
                  : 'flow.newMaterial',
          )}
          hearingPausedText={t('lesson.hearingPaused')}
          afterMistake={
            <RuleLookup
              key={task}
              cards={ruleCards}
              open={ruleTask === task}
              onOpenChange={(open) => {
                setRuleTask(open ? task : null);
              }}
              scroll={scroll}
              repeated={mistakes + (lesson.phase === 'review' ? 1 : 0) > 1}
            />
          }
          helpOpen={ruleTask === task}
          continueLabel={t(
            currentItem(nextExercise(session)) ? 'exercise.next' : 'lesson.roundEnd',
          )}
          onSelect={flow.select}
          onCheck={(value) => {
            flow.act({ type: 'answer', answer: value });
          }}
          onHint={() => {
            flow.act({ type: 'hint' });
          }}
          onSkip={() => {
            flow.act({ type: 'skip' });
          }}
          onSkipVoice={() => {
            flow.act({ type: 'skipVoice' });
          }}
          onNext={() => {
            flow.act({ type: 'next' });
          }}
        />
      ) : lesson.phase === 'review-intro' && summary ? (
        <>
          <View
            ref={question}
            aria-label={heading}
            {...(Platform.OS === 'web' ? { tabIndex: -1 } : {})}
          >
            <AppText variant="title1">{t('lesson.reviewTitle')}</AppText>
          </View>
          <Card style={styles.recap}>
            <RoundRecap
              session={lesson.initial}
              label={t('lesson.progressLabel')}
              text={t('lesson.initialResult', summary)}
            />
            <AppText>
              {t('lesson.reviewIntro', { count: summary.reviewTotal - summary.reviewSkipped })}
            </AppText>
            {summary.reviewSkipped > 0 ? (
              <AppText tone="muted">
                {t('lesson.reviewSkipped', { count: summary.reviewSkipped })}
              </AppText>
            ) : null}
          </Card>
          <Docked>
            <DockBar>
              <Button
                label={t('lesson.reviewStart')}
                onPress={() => {
                  flow.act({ type: 'review' });
                }}
              />
            </DockBar>
          </Docked>
        </>
      ) : lesson.phase === 'complete' ? (
        <LessonResult
          content={content}
          lesson={lesson}
          titleRef={question}
          practice={practice}
          progress={lessonProgress(lesson)}
          reward={{ xp, coins, streak, confirmed: own?.reward !== undefined }}
          today={{
            xp: motivationView.summary.todayXP,
            goal: motivationView.preferences.dailyGoal,
          }}
          storage={storage}
          following={following}
          repeated={repeated}
          onRestart={() => {
            flow.restart(true);
          }}
          onOpen={(id) => {
            router.replace({ pathname: '/lesson', params: { id } });
          }}
          onLeave={() => {
            router.dismissTo(practice ? '/practice' : '/');
          }}
        />
      ) : null}
      {!waiting && !paused && lesson?.phase !== 'complete' ? (
        <View style={styles.footer}>
          <AppText
            variant="footnote"
            tone={flow.status === 'error' ? 'danger' : 'muted'}
            style={styles.center}
            aria-live="polite"
          >
            {t(
              flow.status === 'error'
                ? 'flow.saveError'
                : flow.status === 'saving'
                  ? 'lesson.saving'
                  : flow.status === 'memory'
                    ? 'onboarding.temporaryHint'
                    : 'flow.saved',
            )}
          </AppText>
          {flow.status === 'error' ? (
            <Button label={t('lesson.retrySave')} onPress={flow.retry} />
          ) : null}
          <Button
            size="medium"
            variant="ghost"
            label={t('flow.pause')}
            onPress={() => {
              setPaused(true);
            }}
          />
        </View>
      ) : null}
    </Page>
  );
}
const styles = StyleSheet.create({
  cover: { gap: SPACE.m },
  recap: { gap: SPACE.m },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.s },
  footer: { gap: SPACE.s },
  center: { textAlign: 'center' },
});
