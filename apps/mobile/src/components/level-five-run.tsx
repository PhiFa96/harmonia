import type { LevelFivePreviewState } from '@harmonia/content';
import { PASS_PERCENT } from '@harmonia/content';
import type { LessonSession } from '@harmonia/exercises';
import { activeLessonSession, currentItem, lessonSummary } from '@harmonia/exercises';
import { SPACE } from '@harmonia/ui';
import { AppText, Button, Card } from '@harmonia/ui/native';
import type { RefObject } from 'react';
import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import type { ScrollViewInstance, ViewInstance } from 'react-native';
import { Platform, StyleSheet, View } from 'react-native';

import { useContentText } from '@/content/use-content-text';
import { ExerciseTask } from './exercise-task';
import { LessonIntroduction } from './lesson-introduction';
import type { LevelFiveFlow } from './level-five-overview';
import { LevelFiveStatus } from './level-five-overview';
import { Page } from './page';
import { ResultStage } from './result-stage';
import { StepDock } from './step-dock';
import { RoundRecap } from './task-progress';

/** Durchgang einer Entwurfslektion der Stufe 5: Karten, Aufgaben, Wiederholung, Ergebnis */
export function LevelFiveRun({
  flow,
  state,
}: {
  readonly flow: LevelFiveFlow;
  readonly state: LevelFivePreviewState;
}) {
  const { t } = useTranslation();
  const text = useContentText();
  const scroll = useRef<ScrollViewInstance>(null);
  const question = useRef<ViewInstance>(null);
  const { draft, lesson: content, session: lesson } = state;
  const session = lesson ? activeLessonSession(lesson) : undefined;
  const item = session ? currentItem(session) : undefined;
  const toTop = () => {
    scroll.current?.scrollTo({ y: 0, animated: false });
  };
  const place = `${lesson?.phase ?? 'cards'}:${String(session?.index ?? 0)}`;
  useEffect(() => {
    toTop();
    if (Platform.OS === 'web')
      (question.current as unknown as HTMLElement | null)?.focus({ preventScroll: true });
  }, [place]);
  const ended = lesson !== null && !item && lesson.phase !== 'review-intro';
  return (
    <Page ref={scroll} title={text(content.titleKey)} headerSpread>
      {!lesson ? (
        <LessonIntroduction
          lesson={content}
          disabled={flow.busy}
          initialCard={draft.introCard}
          onCardChange={toTop}
          onCardSave={(index) => {
            void flow.change({ type: 'card', index });
          }}
          onStart={() => {
            void flow.change({ type: 'start' });
          }}
        />
      ) : item && session ? (
        <View pointerEvents={flow.busy ? 'none' : 'auto'} style={styles.task}>
          <ExerciseTask
            item={item}
            session={session}
            answer={draft.answer ?? null}
            question={question}
            scroll={scroll}
            reportSource={{
              kind: 'lesson',
              lessonId: content.id,
              contentVersion: content.contentVersion,
              seed: lesson.seed,
              round: lesson.phase === 'review' ? 'review' : 'initial',
              index:
                lesson.phase === 'review'
                  ? (lesson.reviewOrigins[session.index] ?? session.index)
                  : session.index,
            }}
            progressText={`${String(session.index + 1)} / ${String(session.items.length)}`}
            progressLabel={t('exercise.levelFiveTitle')}
            hearingPausedText=""
            continueLabel={t('exercise.levelFiveNext')}
            onSelect={(answer) => {
              void flow.change({ type: 'select', answer });
            }}
            onCheck={(answer) => {
              void flow.change({ type: 'act', action: { type: 'answer', answer } });
            }}
            onHint={() => {
              void flow.change({ type: 'act', action: { type: 'hint' } });
            }}
            onSkip={() => {
              /* Diese Vorschau hat keine reinen Höraufgaben. */
            }}
            onNext={() => {
              void flow.change({ type: 'act', action: { type: 'next' } });
            }}
          />
        </View>
      ) : lesson.phase === 'review-intro' ? (
        <ReviewIntro
          lesson={lesson}
          titleRef={question}
          disabled={flow.busy}
          onStart={() => {
            void flow.change({ type: 'act', action: { type: 'review' } });
          }}
        />
      ) : (
        <RunResult lesson={lesson} titleRef={question} />
      )}
      <LevelFiveStatus flow={flow} />
      {ended ? (
        <StepDock label={t('exercise.levelFiveBack')} disabled={flow.busy} onNext={flow.back} />
      ) : (
        <Button
          variant="ghost"
          label={t('exercise.levelFiveBack')}
          disabled={flow.busy}
          onPress={flow.back}
        />
      )}
    </Page>
  );
}

function ReviewIntro({
  lesson,
  titleRef,
  disabled,
  onStart,
}: {
  readonly lesson: LessonSession;
  readonly titleRef: RefObject<ViewInstance | null>;
  readonly disabled: boolean;
  readonly onStart: () => void;
}) {
  const { t } = useTranslation();
  const title = t('lesson.reviewTitle');
  return (
    <>
      <View ref={titleRef} aria-label={title} {...(Platform.OS === 'web' ? { tabIndex: -1 } : {})}>
        <AppText variant="title1">{title}</AppText>
      </View>
      <Card style={styles.recap}>
        <RoundRecap
          session={lesson.initial}
          label={t('exercise.levelFiveTitle')}
          text={t('lesson.initialResult', lessonSummary(lesson))}
        />
        <AppText>{t('exercise.levelFiveReview')}</AppText>
      </Card>
      <StepDock label={t('exercise.levelFiveReviewStart')} disabled={disabled} onNext={onStart} />
    </>
  );
}

function RunResult({
  lesson,
  titleRef,
}: {
  readonly lesson: LessonSession;
  readonly titleRef: RefObject<ViewInstance | null>;
}) {
  const { t } = useTranslation();
  const { answered, correct, unresolved } = lessonSummary(lesson);
  return (
    <View testID="level-five-complete">
      <ResultStage
        title={t('exercise.satbDone')}
        titleRef={titleRef}
        score={{ correct, total: answered }}
        summary={t('exercise.levelFiveDone', { correct, total: answered, remaining: unresolved })}
        celebrate={answered > 0 && correct * 100 >= answered * PASS_PERCENT}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  task: { gap: SPACE.l },
  recap: { gap: SPACE.m },
});
