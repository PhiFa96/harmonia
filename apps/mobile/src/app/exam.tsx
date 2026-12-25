import type { ExamRun, ExamTemplateId } from '@harmonia/content';
import {
  answerExam,
  availableExamTemplates,
  createExamRun,
  examEndKey,
  examResult,
  finishExam,
  skipExamAural,
} from '@harmonia/content';
import { catalogue, examTemplates } from '@harmonia/content/catalogue';
import { currentItem, exercisePrompt } from '@harmonia/exercises';
import { AppText, BottomSheet, Button } from '@harmonia/ui/native';
import { router, useFocusEffect, usePreventRemove } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ScrollViewInstance, ViewInstance } from 'react-native';
import { AccessibilityInfo, Platform } from 'react-native';

import { ExamHud } from '@/components/exam-hud';
import { ExamLobby } from '@/components/exam-lobby';
import { ExamResult } from '@/components/exam-result';
import { ExerciseTask } from '@/components/exercise-task';
import { Page } from '@/components/page';
import { releaseRoute } from '@/components/release-route';
import { RestStage } from '@/components/rest-stage';
import { useWide } from '@/components/use-wide';
import { useLocale } from '@/i18n';

function ExamScreen() {
  const { t } = useTranslation();
  const locale = useLocale();
  const wide = useWide();
  const [chosen, setChosen] = useState<ExamTemplateId | null>(null);
  const [run, setRun] = useState<ExamRun | null>(null);
  const [answer, setAnswer] = useState<string | null>(null);
  const [now, setNow] = useState(Date.now);
  const [error, setError] = useState(false);
  /** Welcher Schritt gerade noch einmal bestätigt wird, weil er Punkte kostet */
  const [asking, setAsking] = useState<'submit' | 'skip' | null>(null);
  const [paused, setPaused] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const repeatExit = useRef<(() => void) | null>(null);
  const scroll = useRef<ScrollViewInstance>(null);
  const question = useRef<ViewInstance>(null);
  const resultHeading = useRef<ViewInstance>(null);
  const templates = availableExamTemplates(catalogue, examTemplates);
  const template = templates.find((entry) => entry.id === chosen) ?? templates[0];
  const item = run ? currentItem(run.session) : undefined;
  const index = run?.session.index;
  const active = run && run.endedAt === undefined;

  useEffect(() => {
    if (!active) return;
    const timer = setInterval(() => {
      const instant = Date.now();
      setNow(instant);
      setRun((current) => (current ? finishExamIfExpired(current, instant) : current));
    }, 1000);
    return () => {
      clearInterval(timer);
    };
  }, [active]);

  useFocusEffect(
    useCallback(() => {
      if (!active || !item || paused) return;
      scroll.current?.scrollTo({ y: 0, animated: false });
      const prompt = exercisePrompt(item, locale);
      if (Platform.OS === 'web')
        (question.current as unknown as HTMLElement | null)?.focus({ preventScroll: true });
      else if (Platform.OS === 'ios') AccessibilityInfo.announceForAccessibility(prompt);
    }, [active, index, item, locale, paused]),
  );

  // Zurück-Geste, Android-Zurücktaste, Tab- und Browserwechsel verwerfen einen laufenden Durchgang
  // nicht ohne Rückfrage (wie in der Lektion). Nach dem Ende gibt es nichts mehr zu schützen.
  usePreventRemove(!!active && !leaving, ({ repeat }) => {
    repeatExit.current = repeat;
    setPaused(true);
  });
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined' || !active) return;
    const href = window.location.href;
    const historyState: unknown = window.history.state;
    const onPop = (event: PopStateEvent) => {
      if (leaving || window.location.href === href) return;
      event.stopImmediatePropagation();
      window.history.pushState(historyState, '', href);
      repeatExit.current = null;
      setPaused(true);
    };
    window.addEventListener('popstate', onPop, true);
    return () => {
      window.removeEventListener('popstate', onPop, true);
    };
  }, [active, leaving]);
  useEffect(() => {
    if (!leaving) return;
    const repeat = repeatExit.current;
    repeatExit.current = null;
    if (repeat) repeat();
    else if (router.canGoBack()) router.back();
    else router.replace('/');
  }, [leaving]);

  function start(id: ExamTemplateId) {
    try {
      const instant = Date.now();
      setRun(createExamRun(catalogue, examTemplates, id, instant, instant));
      setNow(instant);
      setAnswer(null);
      setError(false);
      setAsking(null);
      setPaused(false);
    } catch {
      setError(true);
    }
  }

  const result = run?.endedAt !== undefined ? examResult(run) : undefined;
  const endKey = run && result ? examEndKey(run, result) : undefined;
  const ended = !!result;
  // Beim Ende ersetzt die Auswertung die Aufgabe: Fokus auf die Überschrift und eine Ansage,
  // damit besonders ein Fristablauf mitten in der Antwort nicht unbemerkt bleibt.
  useEffect(() => {
    if (!result || !endKey) return;
    scroll.current?.scrollTo({ y: 0, animated: false });
    if (Platform.OS === 'web')
      (resultHeading.current as unknown as HTMLElement | null)?.focus({ preventScroll: true });
    else
      AccessibilityInfo.announceForAccessibility(
        t('exam.resultAnnouncement', {
          reason: t(`exam.end_${endKey}`),
          points: result.points,
          maximum: result.maxPoints,
        }),
      );
    // Nur beim Übergang in den Endzustand; Sprachwechsel ändert die Ansage nicht erneut.
  }, [ended]);

  if (!run)
    return (
      <ExamLobby
        templates={templates}
        selected={template}
        onSelect={setChosen}
        failed={error}
        onStart={() => {
          if (template) start(template.id);
        }}
      />
    );
  if (ended)
    return (
      <Page ref={scroll} title={t('exam.title')} spread>
        <ExamResult
          run={run}
          titleRef={resultHeading}
          onAgain={() => {
            setRun(null);
          }}
        />
      </Page>
    );
  const count = run.session.items.length;
  const name = t(`exam.template_${run.template.id}`);
  return (
    <Page
      ref={scroll}
      // Am Handy bleibt neben dem Pfeil nur Platz für den Namen der Prüfung.
      title={wide ? `${t('exam.title')} · ${name}` : name}
      headerSpread
      pinned={<ExamHud remaining={run.deadlineAt - now} total={run.deadlineAt - run.startedAt} />}
    >
      {paused ? (
        <>
          <RestStage
            title={t('exam.leaveTitle')}
            text={t('exam.leaveHint')}
            progress={run.session.index / count}
            action={
              <Button
                variant="hero"
                label={t('exam.leaveContinue')}
                onPress={() => {
                  setPaused(false);
                  repeatExit.current = null;
                }}
              />
            }
          />
          <Button
            variant="ghost"
            label={t('exam.leaveConfirm')}
            onPress={() => {
              setLeaving(true);
            }}
          />
        </>
      ) : item ? (
        <>
          <ExerciseTask
            key={run.session.index}
            hintsAllowed={false}
            resultsHidden
            scrollAfterCheck={false}
            session={run.session}
            item={item}
            answer={answer}
            question={question}
            scroll={scroll}
            progressText={t('exercise.progress', {
              current: run.session.index + 1,
              total: count,
            })}
            progressLabel={t('exercise.progressLabel')}
            progressNote={t(
              `exam.area_${run.template.questions[run.session.index]?.area ?? 'theory'}`,
            )}
            hearingPausedText={t('exercise.hearingPaused')}
            continueLabel={t('exercise.next')}
            checkLabel={t('exam.submitAnswer')}
            onSelect={setAnswer}
            onCheck={(value) => {
              const instant = Date.now();
              setRun((current) => (current ? answerExam(current, value, instant) : current));
              setAnswer(null);
            }}
            onHint={() => undefined}
            onSkip={() => {
              setAsking('skip');
            }}
            onNext={() => undefined}
          />
          <Button
            variant="ghost"
            label={t('exam.submitEarly')}
            onPress={() => {
              setAsking('submit');
            }}
          />
        </>
      ) : null}
      <Confirmation
        visible={asking === 'submit'}
        title={t('exam.submitEarly')}
        text={t('exam.confirmSubmit')}
        confirm={t('exam.confirmYes')}
        onConfirm={() => {
          setRun((current) => (current ? finishExam(current, Date.now()) : current));
          setAsking(null);
        }}
        onClose={() => {
          setAsking(null);
        }}
      />
      <Confirmation
        visible={asking === 'skip'}
        title={t('exam.skipAural')}
        text={t('exam.confirmSkip')}
        confirm={t('exam.skipAural')}
        onConfirm={() => {
          const instant = Date.now();
          setRun((current) => (current ? skipExamAural(current, instant) : current));
          setAnswer(null);
          setAsking(null);
        }}
        onClose={() => {
          setAsking(null);
        }}
      />
    </Page>
  );
}

/** Rückfrage vor einem Schritt, der Punkte kostet; Weiterarbeiten ist die größere Taste. */
function Confirmation({
  visible,
  title,
  text,
  confirm,
  onConfirm,
  onClose,
}: {
  readonly visible: boolean;
  readonly title: string;
  readonly text: string;
  readonly confirm: string;
  readonly onConfirm: () => void;
  readonly onClose: () => void;
}) {
  const { t } = useTranslation();
  return (
    <BottomSheet visible={visible} title={title} closeLabel={t('common.close')} onClose={onClose}>
      <AppText>{text}</AppText>
      <Button label={t('exam.continue')} onPress={onClose} />
      <Button variant="ghost" label={confirm} onPress={onConfirm} />
    </BottomSheet>
  );
}

function finishExamIfExpired(run: ExamRun, now: number): ExamRun {
  return now >= run.deadlineAt ? finishExam(run, now) : run;
}

export default releaseRoute('exam', ExamScreen);
