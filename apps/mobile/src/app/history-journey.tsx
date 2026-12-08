import { releaseRoute } from '@/components/release-route';
import {
  createHistoryQuestion,
  createHistoryInterview,
  askHistoryInterview,
  chooseHistoryAnswer,
  checkHistoryQuestion,
  revealHistoryHint,
  revealHistorySolution,
  knowledgeArticleHref,
  knowledgeArticleParts,
  knowledgeChunkFingerprint,
} from '@harmonia/content';
import type { HistoryChoice, HistoryStop, HistoryQuestionState } from '@harmonia/content';
import { historyStops } from '@harmonia/content/history-journey';
import { catalogue, knowledgeStages } from '@harmonia/content/catalogue';
import { contentTranslator, createHistoryJourneyText } from '@harmonia/i18n';
import type { HistoryJourneyText } from '@harmonia/i18n';
import { contentMessages } from '@harmonia/i18n/content-messages';
import { historyJourneyMessages } from '@harmonia/i18n/history-journey';
import { parseScore } from '@harmonia/notation';
import { LAYOUT, SPACE } from '@harmonia/ui';
import { AppText, Button, Card, MusicText } from '@harmonia/ui/native';
import { CryptoDigestAlgorithm, digestStringAsync } from 'expo-crypto';
import { router, Stack, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, StyleSheet, View } from 'react-native';
import { ArticleExample } from '@/components/article-example';
import { useExercisePlayback } from '@/components/use-exercise-playback';
import { useLocale } from '@/i18n';

type Step = 'scene' | 'interview' | 'knowledge' | 'listening' | 'complete';
const STEPS: readonly Step[] = ['scene', 'interview', 'knowledge', 'listening', 'complete'];

function HistoryJourneyScreen() {
  const { t } = useTranslation();
  const locale = useLocale();
  const historyText = useMemo(
    () => createHistoryJourneyText(locale, historyJourneyMessages),
    [locale],
  );
  const [selected, setSelected] = useState<HistoryStop | null>(null);
  const [step, setStep] = useState<Step>('scene');
  const [question, setQuestion] = useState(createHistoryQuestion);
  const [interview, setInterview] = useState(createHistoryInterview);
  const [sourceError, setSourceError] = useState(false);
  const sourceRequest = useRef(0);
  useFocusEffect(
    useCallback(
      () => () => {
        sourceRequest.current++;
      },
      [],
    ),
  );
  const cancelSource = () => {
    sourceRequest.current++;
    setSourceError(false);
  };
  const copy = selected ? historyText(selected.id) : null;
  const chooseStop = (stop: HistoryStop | null) => {
    cancelSource();
    setSelected(stop);
    setStep('scene');
    setQuestion(createHistoryQuestion());
    setInterview(createHistoryInterview());
  };
  const next = () => {
    cancelSource();
    setStep(STEPS[STEPS.indexOf(step) + 1] ?? 'complete');
    setQuestion(createHistoryQuestion());
    setInterview(createHistoryInterview());
  };
  const back = () => {
    cancelSource();
    const previous = STEPS[STEPS.indexOf(step) - 1];
    if (previous) {
      setStep(previous);
      setQuestion(createHistoryQuestion());
      setInterview(createHistoryInterview());
    } else chooseStop(null);
  };
  const openSource = async (stop: HistoryStop) => {
    const request = ++sourceRequest.current;
    setSourceError(false);
    try {
      const article = catalogue.knowledgeArticles.find(
        (entry) => entry.id === stop.source.articleId,
      );
      const stage = knowledgeStages[stop.source.articleId];
      if (!article || !stage) throw new Error('Missing source');
      const translate = contentTranslator(locale, contentMessages);
      const part = knowledgeArticleParts(article, stage, locale, translate).find(
        (entry) => entry.section === stop.source.section && entry.part === 0,
      );
      if (!part) throw new Error('Missing source section');
      const id = await digestStringAsync(
        CryptoDigestAlgorithm.SHA256,
        knowledgeChunkFingerprint(part),
      );
      if (request === sourceRequest.current) router.push(knowledgeArticleHref({ ...part, id }));
    } catch {
      if (request === sourceRequest.current) setSourceError(true);
    }
  };
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Stack.Screen options={{ headerShown: true, title: t('historyJourney.title') }} />
      <View style={styles.content}>
        <MusicText variant="title1" role="heading">
          {t('historyJourney.title')}
        </MusicText>
        {historyStops.length ? (
          <>
            <AppText>{t('historyJourney.intro')}</AppText>
            <Card>
              <AppText>{t('historyJourney.draft')}</AppText>
            </Card>
          </>
        ) : null}
        {!selected ? (
          historyStops.length ? (
            historyStops.map((stop) => (
              <Button
                key={stop.id}
                variant="secondary"
                label={historyText(stop.id).title}
                onPress={() => {
                  chooseStop(stop);
                }}
              />
            ))
          ) : (
            <AppText>{t('historyJourney.unavailable')}</AppText>
          )
        ) : copy ? (
          <>
            <MusicText variant="title2" role="heading">
              {copy.title}
            </MusicText>
            {step === 'scene' ? (
              <>
                <AppText variant="title3" role="heading">
                  {t('historyJourney.scene')}
                </AppText>
                <AppText>{copy.scene}</AppText>
                <ArticleExample
                  example={{ score: selected.sceneScore, caption: copy.modelCaption }}
                  locale={locale}
                />
              </>
            ) : null}
            {step === 'interview' ? (
              <Card>
                <View style={styles.content}>
                  <AppText variant="title3" role="heading">
                    {t('historyJourney.interview')}
                  </AppText>
                  <AppText>{t('historyJourney.fictional')}</AppText>
                  <MusicText variant="title3">{copy.personaName}</MusicText>
                  <AppText>{t('historyJourney.interviewChoose')}</AppText>
                  {copy.personaPrompts.map((prompt, index) => (
                    <Button
                      key={index}
                      label={prompt}
                      variant={interview.selected === index ? 'primary' : 'secondary'}
                      selected={interview.selected === index}
                      onPress={() => {
                        setInterview((state) => askHistoryInterview(state, index as HistoryChoice));
                      }}
                    />
                  ))}
                  <AppText variant="footnote" tone="muted">
                    {t('historyJourney.interviewProgress', {
                      count: interview.asked.length,
                      total: 3,
                    })}
                  </AppText>
                  {interview.selected !== null ? (
                    <AppText
                      key={interview.selected}
                      testID="history-interview-reply"
                      aria-live="polite"
                    >
                      {copy.personaReplies[interview.selected]}
                    </AppText>
                  ) : null}
                </View>
              </Card>
            ) : null}
            {step === 'knowledge' || step === 'listening' ? (
              <Question
                key={`${selected.id}:${step}`}
                stop={selected}
                step={step}
                copy={copy}
                question={question}
                onChoice={(value) => {
                  setQuestion((state) => chooseHistoryAnswer(state, value));
                }}
                onCheck={(ready) => {
                  setQuestion((state) =>
                    checkHistoryQuestion(
                      state,
                      step === 'knowledge' ? selected.knowledgeAnswer : selected.listeningAnswer,
                      ready,
                    ),
                  );
                }}
                onSkip={next}
                onHint={() => {
                  setQuestion(revealHistoryHint);
                }}
                onSolution={(ready) => {
                  setQuestion((state) => revealHistorySolution(state, ready));
                }}
              />
            ) : null}
            {step === 'complete' ? (
              <Card>
                <AppText>{t('historyJourney.complete')}</AppText>
              </Card>
            ) : null}
            <Button
              variant="secondary"
              label={t('historyJourney.source')}
              onPress={() => {
                void openSource(selected);
              }}
            />
            {sourceError ? <AppText role="alert">{t('historyJourney.sourceError')}</AppText> : null}
            <View style={styles.actions}>
              <Button variant="ghost" label={t('historyJourney.back')} onPress={back} />
              <Button
                label={t(
                  step === 'complete'
                    ? 'historyJourney.finish'
                    : question.feedback === 'revealed'
                      ? 'historyJourney.nextRevealed'
                      : 'historyJourney.next',
                )}
                disabled={
                  (step === 'interview' && interview.selected === null) ||
                  ((step === 'knowledge' || step === 'listening') &&
                    question.feedback !== 'correct' &&
                    question.feedback !== 'revealed')
                }
                onPress={() => {
                  if (step === 'complete') chooseStop(null);
                  else next();
                }}
              />
            </View>
          </>
        ) : null}
      </View>
    </ScrollView>
  );
}

function Question({
  stop,
  step,
  copy,
  question,
  onChoice,
  onCheck,
  onSkip,
  onHint,
  onSolution,
}: {
  readonly stop: HistoryStop;
  readonly step: 'knowledge' | 'listening';
  readonly copy: HistoryJourneyText;
  readonly question: HistoryQuestionState;
  readonly onChoice: (value: HistoryChoice) => void;
  readonly onCheck: (ready: boolean) => void;
  readonly onSkip: () => void;
  readonly onHint: () => void;
  readonly onSolution: (ready: boolean) => void;
}) {
  const { t } = useTranslation();
  const score = useMemo(
    () => (step === 'listening' ? parseScore(stop.listeningScore) : undefined),
    [step, stop.listeningScore],
  );
  const audio = useExercisePlayback(score);
  const listening = step === 'listening';
  const options = listening ? copy.listeningOptions : copy.knowledgeOptions;
  const hints = listening ? copy.listeningHints : copy.knowledgeHints;
  const answer = listening ? stop.listeningAnswer : stop.knowledgeAnswer;
  const explanation = listening ? copy.listeningExplanation : copy.knowledgeExplanation;
  const complete = question.feedback === 'correct' || question.feedback === 'revealed';
  const ready = !listening || audio.heard;
  return (
    <Card>
      <View style={styles.content}>
        <AppText variant="title3" role="heading">
          {t(listening ? 'historyJourney.listening' : 'historyJourney.knowledge')}
        </AppText>
        {listening ? (
          <>
            <AppText>{copy.modelCaption}</AppText>
            <Button
              variant="secondary"
              icon="speaker"
              label={t(audio.playing ? 'historyJourney.stop' : 'historyJourney.play')}
              onPress={
                audio.playing
                  ? audio.stop
                  : () => {
                      void audio.play();
                    }
              }
            />
            {audio.error ? <AppText role="alert">{t('historyJourney.audioError')}</AppText> : null}
          </>
        ) : null}
        <AppText>{listening ? copy.listeningPrompt : copy.knowledgePrompt}</AppText>
        {options.map((option, index) => (
          <Button
            key={index}
            variant={question.choice === index ? 'primary' : 'secondary'}
            selected={question.choice === index}
            label={option}
            disabled={complete}
            onPress={() => {
              onChoice(index as HistoryChoice);
            }}
          />
        ))}
        <Button
          label={t('historyJourney.check')}
          disabled={question.choice === null || question.feedback !== 'unanswered' || !ready}
          onPress={() => {
            onCheck(ready);
          }}
        />
        {listening && !complete ? (
          <Button variant="ghost" label={t('historyJourney.skipListening')} onPress={onSkip} />
        ) : null}
        {question.feedback === 'revealed' && question.choice !== null ? (
          <AppText testID="history-chosen-answer">
            {t('historyJourney.selectedAnswer', { answer: options[question.choice] ?? '' })}
          </AppText>
        ) : null}
        {question.feedback !== 'unanswered' ? (
          <AppText
            key={`${String(question.attempts)}:${question.feedback}`}
            testID="history-question-feedback"
            aria-live="polite"
          >
            {question.feedback === 'revealed'
              ? t('historyJourney.revealed', { answer: options[answer] ?? '' })
              : t(
                  question.feedback === 'correct'
                    ? 'historyJourney.correct'
                    : 'historyJourney.incorrect',
                )}{' '}
            {complete ? explanation : ''}
          </AppText>
        ) : null}
        {!complete && question.hintLevel > 0 ? (
          <View style={styles.content} testID="history-hints" aria-live="polite">
            {hints.slice(0, question.hintLevel).map((hint, index) => (
              <View key={index}>
                <AppText variant="title3">
                  {t('historyJourney.hint', { level: index + 1, total: hints.length })}
                </AppText>
                <AppText>{hint}</AppText>
              </View>
            ))}
            {question.hintLevel === 1 ? (
              <Button variant="secondary" label={t('historyJourney.moreHint')} onPress={onHint} />
            ) : (
              <Button
                variant="secondary"
                label={t('historyJourney.showSolution')}
                disabled={!ready}
                onPress={() => {
                  onSolution(ready);
                }}
              />
            )}
          </View>
        ) : null}
      </View>
    </Card>
  );
}
const styles = StyleSheet.create({
  container: { padding: LAYOUT.screenPadding, paddingBottom: SPACE.xxxl },
  content: { width: '100%', maxWidth: LAYOUT.maxContentWidth, alignSelf: 'center', gap: SPACE.m },
  actions: { flexDirection: 'row', gap: SPACE.m, flexWrap: 'wrap' },
});

export default releaseRoute('phaseFour', HistoryJourneyScreen);
