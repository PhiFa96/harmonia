import { authorizeStart, accessOwner } from '@/access/state';
import { EnergyCard } from '@/components/energy-card';
import { focusOn } from '@/components/focus-on';
import { Page } from '@/components/page';
import type { MenuSet } from '@/components/practice-menu';
import { PracticeMenu } from '@/components/practice-menu';
import { ResultStage } from '@/components/result-stage';
import { PRACTICE_CONTENT_VERSION } from '@harmonia/exercises';
import { randomUUID } from 'expo-crypto';
import { recordPractice } from '@/state/motivation';
import type { ExerciseSession } from '@harmonia/exercises';
import {
  answerSession,
  currentItem,
  exercisePrompt,
  nextExercise,
  revealHint,
  sessionSummary,
  skipAuralExercises,
  skipVoiceExercise,
} from '@harmonia/exercises';
import { SPACE } from '@harmonia/ui';
import { AppText, Button, Card } from '@harmonia/ui/native';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ViewInstance, ScrollViewInstance } from 'react-native';
import { AccessibilityInfo, Platform, StyleSheet, View } from 'react-native';

import { DetailRow } from '@/components/detail-row';
import { ExerciseTask } from '@/components/exercise-task';
import { WaitNote } from '@/components/wait-note';
import {
  createPitchInputSession,
  createPracticeSession,
  createTonalitySession,
  createChordSession,
  createRhythmSession,
  createKnowledgeSession,
  createHarmonySession,
} from '@/exercises/practice';
import { useLocale } from '@/i18n';

/** Ab diesem Anteil richtiger Antworten feiert der Abschluss mit. */
const GOOD_ROUND = 0.8;

export default function PracticeScreen() {
  const { t } = useTranslation();
  const locale = useLocale();
  const [session, setSession] = useState<ExerciseSession | null>(null);
  const [seed, setSeed] = useState(0);
  const [answer, setAnswer] = useState<string | null>(null);
  const [mode, setMode] = useState<MenuSet>('reading');
  const run = useRef(0);
  const scroll = useRef<ScrollViewInstance>(null);
  const question = useRef<ViewInstance>(null);
  const item = session ? currentItem(session) : undefined;
  const index = session?.index;
  const prompt = item ? exercisePrompt(item, locale) : '';
  const started = session !== null;
  const summary = session ? sessionSummary(session) : undefined;
  const pending = useRef(false);
  const [accessPending, setAccessPending] = useState(false),
    [accessError, setAccessError] = useState(false);
  const start = async (selected = mode) => {
    if (pending.current) return;
    pending.current = true;
    setAccessPending(true);
    setAccessError(false);
    const actor = accessOwner(),
      nextSeed = Date.now() + run.current++;
    try {
      const grant = await authorizeStart(randomUUID(), {
        kind: 'practice',
        set: selected,
        contentVersion: PRACTICE_CONTENT_VERSION,
        seed: nextSeed,
      });
      if (actor !== accessOwner()) return;
      if (!grant.allowed) {
        if (grant.reason === 'limit' || grant.reason === 'premium')
          router.push({ pathname: '/paywall', params: { reason: grant.reason } });
        else setAccessError(true);
        return;
      }
      setMode(selected);
      setAnswer(null);
      setSeed(nextSeed);
      setSession(
        {
          reading: createPracticeSession,
          pitch: createPitchInputSession,
          tonality: createTonalitySession,
          chords: createChordSession,
          rhythm: createRhythmSession,
          knowledge: createKnowledgeSession,
          harmony: createHarmonySession,
        }[selected](nextSeed),
      );
      scroll.current?.scrollTo({ y: 0, animated: false });
    } catch {
      setAccessError(true);
      // Die Meldung steht oben; gestartet wird oft weiter unten auf der Seite.
      scroll.current?.scrollTo({ y: 0, animated: false });
    } finally {
      pending.current = false;
      setAccessPending(false);
    }
  };
  useFocusEffect(
    useCallback(() => {
      if (!started) return;
      scroll.current?.scrollTo({ y: 0, animated: false });
      if (Platform.OS === 'web') focusOn(question.current);
      else if (Platform.OS === 'ios')
        AccessibilityInfo.announceForAccessibility(prompt || t('exercise.complete'));
    }, [index, item, prompt, started, t]),
  );

  return (
    <Page ref={scroll} spread={!session}>
      {accessError ? (
        <AppText role="alert" tone="danger">
          {t('paywall.accessError')}
        </AppText>
      ) : null}
      {accessPending ? <WaitNote text={t('paywall.loading')} /> : null}
      {!session ? (
        <>
          <View>
            <AppText variant="title1">{t('tabs.practice')}</AppText>
            <AppText tone="muted">{t('exercise.menuIntro')}</AppText>
          </View>
          <EnergyCard />
          <PracticeMenu
            pending={accessPending}
            onStart={(selected) => {
              void start(selected);
            }}
          />
        </>
      ) : item ? (
        <>
          <ExerciseTask
            session={session}
            reportSource={{
              kind: 'practice',
              set: mode,
              contentVersion: 1,
              seed,
              index: session.index,
            }}
            item={item}
            answer={answer}
            question={question}
            scroll={scroll}
            progressText={t('exercise.progress', {
              current: session.index + 1,
              total: session.items.length,
            })}
            progressLabel={t('exercise.progressLabel')}
            hearingPausedText={t('exercise.hearingPaused')}
            continueLabel={t(
              currentItem(nextExercise(session)) ? 'exercise.next' : 'exercise.finish',
            )}
            onSelect={setAnswer}
            onCheck={(value) => {
              setSession(answerSession(session, value));
            }}
            onHint={() => {
              setSession(revealHint(session));
            }}
            onSkip={() => {
              setAnswer(null);
              setSession(skipAuralExercises(session));
            }}
            onSkipVoice={() => {
              setAnswer(null);
              setSession(skipVoiceExercise(session));
            }}
            onNext={() => {
              setAnswer(null);
              const next = nextExercise(session);
              setSession(next);
              if (!currentItem(next)) void recordPractice().catch(() => undefined);
            }}
          />
        </>
      ) : summary ? (
        <>
          <ResultStage
            title={t('exercise.complete')}
            titleRef={question}
            score={{ correct: summary.correct, total: summary.answered }}
            summary={
              summary.answered === 0
                ? t('exercise.noAnswers')
                : t('exercise.summary', { correct: summary.correct, answered: summary.answered })
            }
            celebrate={summary.answered > 0 && summary.correct / summary.answered >= GOOD_ROUND}
          />
          <Card style={styles.details}>
            <DetailRow
              icon="check"
              text={t('exercise.independent', { count: summary.independentCorrect })}
            />
            {summary.assisted > 0 ? (
              <DetailRow
                icon="book"
                text={t('exercise.assistedSummary', { count: summary.assisted })}
              />
            ) : null}
            {summary.skipped > 0 ? (
              <DetailRow
                icon="headphones"
                text={t('exercise.skippedSummary', { count: summary.skipped })}
              />
            ) : null}
          </Card>
          <Button
            label={t('exercise.restart')}
            disabled={accessPending}
            onPress={() => {
              void start();
            }}
          />
          <Button
            size="medium"
            variant="ghost"
            label={t('exercise.chooseSet')}
            onPress={() => {
              setSession(null);
              setAnswer(null);
              setMode('reading');
            }}
          />
        </>
      ) : null}
    </Page>
  );
}
const styles = StyleSheet.create({ details: { gap: SPACE.m } });
