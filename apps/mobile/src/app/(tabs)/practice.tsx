import { enabledInRelease } from '@/content/release-scope';
import { ChoirEntry } from '@/components/choir-entry';
import { LevelFiveEntry } from '@/components/level-five-entry';
import { PartWritingEntry } from '@/components/part-writing-entry';
import { RushEntry } from '@/components/rush-entry';
import { ExamEntry } from '@/components/exam-entry';
import { DuelEntry } from '@/components/duel-entry';
import { DailyPuzzleEntry } from '@/components/daily-puzzle-entry';
import { FriendsEntry } from '@/components/friends-entry';
import { TunerEntry } from '@/components/tuner-entry';
import { authorizeStart, accessOwner } from '@/access/state';
import { PiecesEntry } from '@/components/pieces-entry';
import { ReviewEntry } from '@/components/review-entry';
import { EnergyCard } from '@/components/energy-card';
import { WeaknessEntry } from '@/components/weakness-entry';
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
import { LAYOUT, SPACE } from '@harmonia/ui';
import { historyStops } from '@harmonia/content/history-journey';
import { AppText, Button, Card } from '@harmonia/ui/native';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ViewInstance, ScrollViewInstance } from 'react-native';
import { AccessibilityInfo, Platform, ScrollView, StyleSheet, View } from 'react-native';

import { ExerciseTask } from '@/components/exercise-task';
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

export default function PracticeScreen() {
  const { t } = useTranslation();
  const locale = useLocale();
  const [session, setSession] = useState<ExerciseSession | null>(null);
  const [seed, setSeed] = useState(0);
  const [answer, setAnswer] = useState<string | null>(null);
  const [mode, setMode] = useState<
    'reading' | 'pitch' | 'tonality' | 'chords' | 'rhythm' | 'knowledge' | 'harmony'
  >('reading');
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
    } finally {
      pending.current = false;
      setAccessPending(false);
    }
  };
  useFocusEffect(
    useCallback(() => {
      if (!started) return;
      scroll.current?.scrollTo({ y: 0, animated: false });
      if (Platform.OS === 'web')
        (question.current as unknown as HTMLElement | null)?.focus({ preventScroll: true });
      else if (Platform.OS === 'ios')
        AccessibilityInfo.announceForAccessibility(prompt || t('exercise.complete'));
    }, [index, item, prompt, started, t]),
  );

  return (
    <ScrollView ref={scroll} contentContainerStyle={styles.container}>
      <View style={styles.content}>
        {accessError ? <AppText role="alert">{t('paywall.accessError')}</AppText> : null}
        {accessPending ? <AppText aria-live="polite">{t('paywall.loading')}</AppText> : null}
        {!session ? (
          <>
            <AppText variant="title1">{t('exercise.title')}</AppText>
            <AppText tone="muted">{t('exercise.intro')}</AppText>
            <EnergyCard />
            {enabledInRelease('rush') ? <RushEntry /> : null}
            {enabledInRelease('exam') ? <ExamEntry /> : null}
            {enabledInRelease('duel') ? <DuelEntry /> : null}
            {enabledInRelease('dailyPuzzle') ? <DailyPuzzleEntry /> : null}
            {enabledInRelease('friends') ? <FriendsEntry /> : null}
            {enabledInRelease('phaseFour') ? <LevelFiveEntry /> : null}
            {enabledInRelease('microphone') ? <TunerEntry /> : null}
            {enabledInRelease('phaseFour') ? <PartWritingEntry /> : null}
            {enabledInRelease('phaseFour') ? <ChoirEntry /> : null}
            <ReviewEntry />
            <PiecesEntry />
            {enabledInRelease('phaseFour') && historyStops.length ? (
              <Card>
                <Button
                  variant="secondary"
                  label={t('historyJourney.title')}
                  onPress={() => {
                    router.push('/history-journey');
                  }}
                />
              </Card>
            ) : null}
            <WeaknessEntry />
            <Card>
              <View style={styles.types}>
                {(
                  ['NOTE_NAME', 'INTERVAL_IDENTIFY_VISUAL', 'INTERVAL_IDENTIFY_AURAL'] as const
                ).map((type) => (
                  <AppText key={type} variant="title3">
                    {t(`exercise.type_${type}`)}
                  </AppText>
                ))}
              </View>
            </Card>
            <Button
              label={t('exercise.start')}
              disabled={accessPending}
              onPress={() => {
                void start('reading');
              }}
            />
            <Card>
              <AppText variant="title3">{t('exercise.constructionStart')}</AppText>
              <AppText tone="muted">{t('exercise.constructionIntro')}</AppText>
            </Card>
            <Button
              variant="secondary"
              label={t('exercise.constructionStart')}
              disabled={accessPending}
              onPress={() => {
                void start('pitch');
              }}
            />
            <Card>
              <AppText variant="title3">{t('exercise.tonalityStart')}</AppText>
              <AppText tone="muted">{t('exercise.tonalityIntro')}</AppText>
            </Card>
            <Button
              variant="secondary"
              label={t('exercise.tonalityStart')}
              disabled={accessPending}
              onPress={() => {
                void start('tonality');
              }}
            />
            <Card>
              <AppText variant="title3">{t('exercise.chordStart')}</AppText>
              <AppText tone="muted">{t('exercise.chordIntro')}</AppText>
            </Card>
            <Button
              variant="secondary"
              label={t('exercise.chordStart')}
              disabled={accessPending}
              onPress={() => {
                void start('chords');
              }}
            />
            <Card>
              <AppText variant="title3">{t('exercise.rhythmStart')}</AppText>
              <AppText tone="muted">{t('exercise.rhythmIntro')}</AppText>
            </Card>
            <Button
              variant="secondary"
              label={t('exercise.rhythmStart')}
              disabled={accessPending}
              onPress={() => {
                void start('rhythm');
              }}
            />
            <Card>
              <AppText variant="title3">{t('exercise.harmonyStart')}</AppText>
              <AppText tone="muted">{t('exercise.harmonyIntro')}</AppText>
            </Card>
            <Button
              variant="secondary"
              label={t('exercise.harmonyStart')}
              disabled={accessPending}
              onPress={() => {
                void start('harmony');
              }}
            />
            <Card>
              <AppText variant="title3">{t('exercise.knowledgeStart')}</AppText>
              <AppText tone="muted">{t('exercise.knowledgeIntro')}</AppText>
            </Card>
            <Button
              variant="secondary"
              label={t('exercise.knowledgeStart')}
              disabled={accessPending}
              onPress={() => {
                void start('knowledge');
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
            <View
              ref={question}
              aria-label={t('exercise.complete')}
              {...(Platform.OS === 'web' ? { tabIndex: -1 } : {})}
            >
              <AppText variant="title1">{t('exercise.complete')}</AppText>
            </View>
            <Card>
              <View style={styles.types}>
                <AppText variant="title2">
                  {summary.answered === 0
                    ? t('exercise.noAnswers')
                    : t('exercise.summary', {
                        correct: summary.correct,
                        answered: summary.answered,
                      })}
                </AppText>
                <AppText>
                  {t('exercise.independent', { count: summary.independentCorrect })}
                </AppText>
                {summary.assisted > 0 ? (
                  <AppText>{t('exercise.assistedSummary', { count: summary.assisted })}</AppText>
                ) : null}
                {summary.skipped > 0 ? (
                  <AppText>{t('exercise.skippedSummary', { count: summary.skipped })}</AppText>
                ) : null}
              </View>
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
        {!item ? (
          <Button
            size="medium"
            variant="ghost"
            label={t('exercise.noteInput')}
            onPress={() => {
              router.push('/note-input');
            }}
          />
        ) : null}
      </View>
    </ScrollView>
  );
}
const styles = StyleSheet.create({
  container: { padding: LAYOUT.screenPadding, paddingBottom: SPACE.xxxl },
  content: { width: '100%', maxWidth: LAYOUT.maxContentWidth, alignSelf: 'center', gap: SPACE.m },
  types: { gap: SPACE.l },
});
