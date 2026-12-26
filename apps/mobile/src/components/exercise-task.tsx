import { enabledInRelease } from '@/content/release-scope';
import { ChoirAnswerInput } from './choir-answer-input';
import { VoiceLeadingAnswerInput } from './voice-leading-answer-input';
import type { ReportSource } from '@harmonia/content';
import { openReport } from '@/state/reports';
import { ContextQuestion } from './context-question';
import type { ExerciseItem, ExerciseSession } from '@harmonia/exercises';
import {
  feedbackMedia,
  exerciseDescription,
  exerciseFeedback,
  exerciseHints,
  exercisePrompt,
  evaluateExercise,
  hintText,
  isAuralExercise,
  isPitchInput,
  isVoiceItem,
  itemVariantKey,
  isIntervalReadingItem,
  intervalReadingKeyboardRange,
} from '@harmonia/exercises';
import { engineLanguage } from '@harmonia/i18n';
import { describeScore, layoutGrandStaff, layoutScore } from '@harmonia/notation';
import { ScoreView, GrandStaffView } from '@harmonia/notation/native';
import { SPACE } from '@harmonia/ui';
import { AppText, Button, Card, useUiTheme } from '@harmonia/ui/native';
import { router } from 'expo-router';
import { useEffect, useMemo, useRef } from 'react';
import type { ReactNode, RefObject } from 'react';
import { useTranslation } from 'react-i18next';
import type { ViewInstance, ScrollViewInstance } from 'react-native';
import { Platform, StyleSheet, View } from 'react-native';
import { useMusicLocale } from '@/i18n';
import { useSettings } from '@/state/settings';
import { AnswerDiagnosisCard } from './answer-diagnosis';
import { Arrive } from './arrive';
import { ExerciseChoices } from './exercise-choices';
import { ChordAnswerInput } from './chord-answer-input';
import { DictationAnswerInput } from './dictation-answer-input';
import { PitchAnswerInput } from './pitch-answer-input';
import { MicrophoneAnswerInput } from './microphone-answer-input';
import { ScaleAnswerInput } from './scale-answer-input';
import { SignatureAnswerInput } from './signature-answer-input';
import { RhythmAnswerInput } from './rhythm-answer-input';
import { PulseExample } from './pulse-example';
import { DurationQuestion } from './duration-question';
import { KeyboardExample } from './keyboard-example';
import { MatchAnswerInput } from './match-answer-input';
import { OrderAnswerInput } from './order-answer-input';
import { playAnswerSound } from '@/audio/answer-sounds';
import { ListenStage } from './listen-stage';
import { PromptText } from './prompt-text';
import { ScoreFit } from './score-fit';
import { ScoreImage } from './score-image';
import { SolutionCard } from './solution-card';
import { CheckDock, FeedbackDock } from './task-dock';
import { TaskProgress } from './task-progress';
import { feedbackCanPlay, questionMedium } from '@/exercises/exercise-media';
import { useExercisePlayback } from './use-exercise-playback';
import { useReveal } from './use-reveal';
import { openTaskTutor } from '@/tutor/state';
import { taskTutorScore } from '@/tutor/context';

interface Props {
  readonly hintsAllowed?: boolean;
  /** Während einer Prüfung: Der Fortschritt verrät nicht, welche Antworten stimmen. */
  readonly resultsHidden?: boolean;
  readonly scrollAfterCheck?: boolean;
  readonly interactionDisabled?: boolean;
  readonly session: ExerciseSession;
  readonly reportSource?: ReportSource;
  readonly onReportOpen?: () => void;
  readonly item: ExerciseItem;
  readonly answer: string | null;
  readonly question: RefObject<ViewInstance | null>;
  readonly scroll: RefObject<ScrollViewInstance | null>;
  /** Zähler, z. B. „Aufgabe 3 von 10“; eine einzelne Aufgabe kommt ohne aus. */
  readonly progressText?: string;
  readonly progressLabel?: string;
  /** Eigener Fortschritt (0 bis 1); `null` lässt nur den Zähler stehen. */
  readonly progressValue?: number | null;
  /** Woher die Aufgabe stammt, z. B. „Bekanntes festigen“; steht neben dem Zähler. */
  readonly progressNote?: string;
  /** Ersetzt das Notenbild der Frage, z. B. durch eines mit Hörprobe */
  readonly scoreCard?: ReactNode;
  readonly hearingPausedText: string;
  readonly continueLabel: string;
  /** Aufschrift der Taste, mit der die Antwort abgegeben wird. Standard: „Prüfen“ */
  readonly checkLabel?: string;
  /** Hilfe nach einer falschen Antwort, z. B. die passende Wissenskarte. */
  readonly afterMistake?: ReactNode;
  /** Die Hilfe ist aufgeschlagen und braucht den Platz; die Rückmeldung zeigt nur „Weiter“. */
  readonly helpOpen?: boolean;
  readonly onSelect: (answer: string | null) => void;
  readonly onCheck: (answer: string) => void;
  readonly onHint: () => void;
  readonly onSkip: () => void;
  readonly onSkipVoice?: () => void;
  readonly onNext: () => void;
}
export function ExerciseTask({
  hintsAllowed = true,
  resultsHidden,
  scrollAfterCheck = true,
  interactionDisabled = false,
  session,
  reportSource,
  onReportOpen,
  item,
  answer,
  question,
  scroll,
  progressText,
  progressLabel,
  progressValue,
  progressNote,
  scoreCard,
  hearingPausedText,
  continueLabel,
  checkLabel,
  afterMistake,
  helpOpen = false,
  onSelect,
  onCheck,
  onHint,
  onSkip,
  onSkipVoice,
  onNext,
}: Props) {
  const { t } = useTranslation();
  const locale = useMusicLocale();
  const music = useSettings();
  const { colors } = useUiTheme();
  const media = useMemo(() => feedbackMedia(item), [item]);
  const result = session.result;
  // Die Kadenzfrage braucht den Tonika-Dreiklang vorab; danach genügt die Akkordfolge selbst.
  const cadenceQuestion = item.type === 'CADENCE_IDENTIFY' && !result;
  const audio = useExercisePlayback(
    cadenceQuestion ? item : (media.audio ?? item),
    undefined,
    true,
  );
  const answered = useRef(result);
  useEffect(() => {
    // Nach Hörfragen bleibt es still, damit der gehörte Klang im Ohr bleibt.
    if (result && !answered.current && !isAuralExercise(item))
      playAnswerSound(result.correct ? 'correct' : 'incorrect');
    answered.current = result;
  }, [item, result]);
  const questionView = questionMedium(item, !!result || session.hintLevel === 3);
  const feedback = result ? exerciseFeedback(item, result, locale) : undefined;
  const prompt = exercisePrompt(item, locale);
  const openAnswerTutor = (mode: 'explain' | 'solution') => {
    if (!reportSource || !result) return;
    audio.stop();
    onReportOpen?.();
    openTaskTutor(
      {
        locale: locale.locale,
        noteNaming: locale.noteNaming,
        harmonySystem: music.harmonySystem,
        mode,
        hintLevel: null,
        context: { source: reportSource, answer: result.answer, checked: true },
      },
      prompt,
      taskTutorScore(item, mode, result.answer),
    );
    router.push('/tutor-task');
  };
  const rhythm = item.type === 'RHYTHM_TAP';
  // Mit jedem Hinweis und nach dem Prüfen wird die Leiste unten höher: Antworten und Erklärung rücken
  // wieder ins Bild. Beim Mittippen und Singen führt die Eingabe selbst, dort beginnt Üben als Hinweis.
  const review = useRef<ViewInstance>(null);
  useReveal(
    scroll,
    review,
    result ? scrollAfterCheck && 'result' : !rhythm && !isVoiceItem(item) && session.hintLevel,
  );
  const semitoneRange = useMemo(
    () =>
      isIntervalReadingItem(item) && item.question === 'semitones'
        ? intervalReadingKeyboardRange(item)
        : undefined,
    [item],
  );
  const outline = item.type === 'LISTENING_CHOICE' ? item.promptScore : undefined;
  // Eine Schreibaufgabe zeigt nach einer richtigen Antwort schon die Lösung.
  const showSolution = result ? !result.correct : session.hintLevel === 3;
  const checkDisabled =
    interactionDisabled ||
    answer === null ||
    !evaluateExercise(item, answer).validAnswer ||
    (!rhythm && isAuralExercise(item) && !audio.heard && session.hintLevel < 3);
  const check = () => {
    if (checkDisabled) return;
    audio.stop();
    onCheck(answer);
  };
  const skipHearing =
    isAuralExercise(item) && !isVoiceItem(item) && !result ? (
      <Button
        size="medium"
        variant="ghost"
        label={t('exercise.noHearing')}
        onPress={() => {
          audio.stop();
          onSkip();
        }}
      />
    ) : null;
  return (
    <>
      {progressText === undefined ? null : (
        <TaskProgress
          session={session}
          value={progressValue}
          resultsHidden={resultsHidden}
          label={progressLabel ?? progressText}
          text={progressText}
          note={progressNote}
        />
      )}
      {session.skipAural ? (
        <AppText variant="footnote" tone="muted" aria-live="polite">
          {hearingPausedText}
        </AppText>
      ) : null}
      {!music.sound ? (
        <Card style={styles.soundOff}>
          <AppText>{t('profile.soundDisabled')}</AppText>
          <Button
            size="medium"
            variant="secondary"
            icon="speaker"
            label={t('profile.enableSound')}
            onPress={() => {
              music.setSound(true);
            }}
          />
        </Card>
      ) : null}
      <Arrive key={`${String(session.index)}:${itemVariantKey(item)}`} style={styles.task}>
        <View
          ref={question}
          testID="exercise-question"
          aria-label={prompt}
          style={styles.question}
          {...(Platform.OS === 'web' ? { tabIndex: -1 } : {})}
        >
          <AppText variant="overline" tone="muted">
            {t(
              item.type === 'RHYTHM_TAP' && item.presentation === 'pulse'
                ? 'exercise.type_PULSE_TAP'
                : item.type === 'METER_IDENTIFY' && item.presentation === 'pickup'
                  ? 'exercise.type_PICKUP_IDENTIFY'
                  : isIntervalReadingItem(item)
                    ? `exercise.type_interval_${item.question}`
                    : item.type === 'FUNCTION_ANALYSIS' && item.notation === 'function'
                      ? 'exercise.type_FUNCTION_ANALYSIS_function'
                      : `exercise.type_${item.type}`,
            )}
          </AppText>
          <PromptText>{prompt}</PromptText>
        </View>
        {scoreCard}
        {scoreCard ? null : item.type === 'CONTEXT_CHOICE' ? (
          <Card>
            <ContextQuestion item={item} />
          </Card>
        ) : item.type === 'KNOWLEDGE_MC' && item.presentation ? (
          <Card>
            <DurationQuestion item={item} />
          </Card>
        ) : item.type === 'RHYTHM_TAP' && item.presentation === 'pulse' ? (
          <Card>
            <PulseExample item={item} />
          </Card>
        ) : questionView === 'none' ? null : questionView === 'score' && 'score' in item ? (
          <Card padding={SPACE.s}>
            {item.type === 'KEY_FIND' && item.presentation === 'grand-staff' ? (
              <ScoreFit width={layoutGrandStaff(item.score).width + 2}>
                {(staffSpace) => (
                  <ScoreImage label={exerciseDescription(item, locale)}>
                    <GrandStaffView
                      score={item.score}
                      staffSpace={staffSpace}
                      color={colors.text}
                    />
                  </ScoreImage>
                )}
              </ScoreFit>
            ) : (
              <ScoreFit
                width={layoutScore(item.score, { endBarline: 'final' }).width + 2}
                // Ein Rhythmustakt muss beim Mittippen ohne seitliches Schieben lesbar sein.
                {...(rhythm ? { min: 1 } : {})}
                {...(item.type === 'METER_IDENTIFY' && item.presentation === 'pickup'
                  ? { hint: t('exercise.pickupScroll') }
                  : {})}
              >
                {(staffSpace) => (
                  <ScoreImage label={exerciseDescription(item, locale)}>
                    <ScoreView
                      score={item.score}
                      staffSpace={staffSpace}
                      color={colors.text}
                      describeOptions={engineLanguage(locale)}
                      layoutOptions={{ endBarline: 'final' }}
                    />
                  </ScoreImage>
                )}
              </ScoreFit>
            )}
            {semitoneRange ? (
              <View testID="interval-semitone-keyboard" style={{ marginTop: SPACE.m }}>
                <KeyboardExample score={item.score} range={semitoneRange} />
              </View>
            ) : null}
          </Card>
        ) : isVoiceItem(item) ? null : (
          <ListenStage audio={audio} />
        )}
        {outline ? (
          <Card>
            <AppText>{t('exercise.listeningOutline')}</AppText>
            <ScoreFit width={layoutScore(outline, { endBarline: 'none' }).width + 2}>
              {(staffSpace) => (
                <ScoreView
                  score={outline}
                  staffSpace={staffSpace}
                  color={colors.text}
                  describeOptions={engineLanguage(locale)}
                  layoutOptions={{ endBarline: 'none' }}
                />
              )}
            </ScoreFit>
          </Card>
        ) : null}
        {item.type === 'LISTENING_CHOICE' &&
        (item.candidates || result || session.hintLevel === 3) ? (
          <View style={{ gap: SPACE.s }} testID="listening-scores">
            {(item.candidates ?? item.clips).map((score, index) => {
              const cell = item.question === 'rhythm-completion';
              const options = cell
                ? ({ endBarline: 'none', showTimeSignature: false } as const)
                : ({ endBarline: 'final' } as const);
              return (
                <Card key={index} padding={SPACE.s}>
                  <AppText variant="small" style={styles.scoreTitle}>
                    {t(
                      item.candidates
                        ? cell
                          ? 'exercise.listeningCell'
                          : 'exercise.listeningOption'
                        : 'exercise.listeningClip',
                      { count: index + 1 },
                    )}
                  </AppText>
                  <ScoreFit width={layoutScore(score, options).width + 2} min={1}>
                    {(staffSpace) => (
                      <ScoreImage
                        label={describeScore(score, engineLanguage(locale))
                          .map((event) => event.text)
                          .join('; ')}
                      >
                        <ScoreView
                          score={score}
                          staffSpace={staffSpace}
                          color={colors.text}
                          describeOptions={engineLanguage(locale)}
                          layoutOptions={options}
                        />
                      </ScoreImage>
                    )}
                  </ScoreFit>
                </Card>
              );
            })}
          </View>
        ) : null}
        {rhythm ? null : skipHearing}
        {(isVoiceItem(item) || item.type === 'CHOIR_PART') && !result && onSkipVoice ? (
          <Button
            variant="ghost"
            label={t('voice.skip')}
            onPress={() => {
              audio.stop();
              onSkipVoice();
            }}
          />
        ) : null}
        {audio.error ? (
          <AppText tone="danger" aria-live="polite">
            {t('exercise.audioError')}
          </AppText>
        ) : null}
        <View ref={review} style={styles.task}>
          {item.type === 'CHOIR_PART' ? (
            <ChoirAnswerInput
              key={`${String(session.index)}:${itemVariantKey(item)}`}
              item={item}
              answer={answer}
              {...(result ? { result } : {})}
              disabled={interactionDisabled}
              scroll={scroll}
              onSelect={onSelect}
              {...(hintsAllowed
                ? {
                    onInspect: () => {
                      if (session.hintLevel === 0) onHint();
                    },
                  }
                : {})}
            />
          ) : item.type === 'VOICE_LEADING' ? (
            <VoiceLeadingAnswerInput
              key={`${String(session.index)}:${itemVariantKey(item)}`}
              item={item}
              answer={answer}
              {...(result ? { result } : {})}
              showSolution={!!result || session.hintLevel === 3}
              disabled={interactionDisabled}
              {...(hintsAllowed
                ? {
                    onInspect: () => {
                      if (session.hintLevel === 0) onHint();
                    },
                  }
                : {})}
              onSelect={onSelect}
            />
          ) : item.type === 'MATCH' ? (
            <MatchAnswerInput
              key={`${String(session.index)}:${itemVariantKey(item)}`}
              item={item}
              answer={answer}
              {...(result ? { result } : {})}
              onSelect={onSelect}
            />
          ) : item.type === 'ORDER' ? (
            <OrderAnswerInput
              key={`${String(session.index)}:${itemVariantKey(item)}`}
              item={item}
              answer={answer}
              {...(result ? { result } : {})}
              onSelect={onSelect}
            />
          ) : item.type === 'RHYTHM_TAP' ? (
            <RhythmAnswerInput
              key={`${String(session.index)}:${itemVariantKey(item)}`}
              item={item}
              answer={answer}
              {...(result ? { result } : {})}
              showSolution={!!result || session.hintLevel === 3}
              scroll={scroll}
              onSelect={onSelect}
              beforeStart={audio.stop}
              practiceAllowed={hintsAllowed}
              onPracticeStart={() => {
                if (session.hintLevel === 0) onHint();
              }}
              onPreview={(tempo) => {
                void audio.play(tempo);
              }}
            />
          ) : item.type === 'CHORD_BUILD' ? (
            <ChordAnswerInput
              key={`${String(session.index)}:${itemVariantKey(item)}`}
              item={item}
              answer={answer}
              {...(result ? { result } : {})}
              showSolution={showSolution}
              onSelect={onSelect}
            />
          ) : item.type === 'MELODY_DICTATION' || item.type === 'RHYTHM_DICTATION' ? (
            <DictationAnswerInput
              key={`${String(session.index)}:${itemVariantKey(item)}`}
              item={item}
              answer={answer}
              {...(result ? { result } : {})}
              onSelect={onSelect}
            />
          ) : item.type === 'SCALE_BUILD' ? (
            <ScaleAnswerInput
              key={`${String(session.index)}:${itemVariantKey(item)}`}
              item={item}
              answer={answer}
              {...(result ? { result } : {})}
              showSolution={showSolution}
              onSelect={onSelect}
            />
          ) : item.type === 'KEYSIG_BUILD' ? (
            <SignatureAnswerInput
              key={`${String(session.index)}:${itemVariantKey(item)}`}
              item={item}
              answer={answer}
              {...(result ? { result } : {})}
              showSolution={showSolution}
              onSelect={onSelect}
            />
          ) : isPitchInput(item) ? (
            <PitchAnswerInput
              key={`${String(session.index)}:${itemVariantKey(item)}`}
              item={item}
              answer={answer}
              {...(result ? { result } : {})}
              showSolution={showSolution}
              onSelect={onSelect}
            />
          ) : isVoiceItem(item) ? (
            <MicrophoneAnswerInput
              key={`${String(session.index)}:${itemVariantKey(item)}`}
              item={item}
              answer={answer}
              {...(result ? { result } : {})}
              disabled={interactionDisabled}
              playing={audio.playing}
              heard={audio.heard}
              onSelect={onSelect}
              onBeforeCapture={audio.stop}
              onPreview={async () => {
                if (audio.playing) {
                  audio.stop();
                  return;
                }
                if (item.type === 'SIGHT_SING' && session.hintLevel === 0 && music.sound) onHint();
                await audio.play();
              }}
            />
          ) : (
            <ExerciseChoices
              item={item}
              answer={answer}
              disabled={interactionDisabled}
              {...(result ? { result } : {})}
              onSelect={onSelect}
              onSubmit={check}
            />
          )}
          {/* Beim Mittippen kommt zuerst die große Taste, der Ausweg darunter. */}
          {rhythm ? skipHearing : null}
          {(result || session.hintLevel === 3) && media.score ? (
            <SolutionCard score={media.score} title={t('exercise.solutionImage')} />
          ) : null}
          {result && !result.correct && hintsAllowed ? (
            <>
              <AnswerDiagnosisCard item={item} result={result} />
              {afterMistake}
            </>
          ) : null}
        </View>
        {!result &&
        enabledInRelease('tutor') &&
        reportSource &&
        (session.hintLevel === 1 || session.hintLevel === 2) ? (
          <Button
            variant="ghost"
            size="medium"
            icon="sparkle"
            label={t('tutor.aiHint', { level: session.hintLevel })}
            onPress={() => {
              audio.stop();
              onReportOpen?.();
              openTaskTutor(
                {
                  locale: locale.locale,
                  noteNaming: locale.noteNaming,
                  harmonySystem: music.harmonySystem,
                  mode: 'hint',
                  hintLevel:
                    session.hintLevel === 1 || session.hintLevel === 2 ? session.hintLevel : null,
                  context: { source: reportSource, answer, checked: false },
                },
                prompt,
                taskTutorScore(item, 'hint'),
              );
              router.push('/tutor-task');
            }}
          />
        ) : null}
        {result && enabledInRelease('tutor') && reportSource ? (
          <>
            <Button
              variant="ghost"
              size="medium"
              icon="sparkle"
              label={t('tutor.why')}
              onPress={() => {
                openAnswerTutor('explain');
              }}
            />
            <Button
              variant="ghost"
              size="medium"
              icon="sparkle"
              label={t('tutor.aiSolution')}
              onPress={() => {
                openAnswerTutor('solution');
              }}
            />
          </>
        ) : null}
      </Arrive>
      {result && feedback ? (
        <FeedbackDock
          kind={result.correct ? 'correct' : 'wrong'}
          title={feedback.title}
          message={feedback.message}
          brief={helpOpen}
          replay={
            feedbackCanPlay(item, media)
              ? {
                  label: t(
                    media.label === 'source'
                      ? 'exercise.sourceReplay'
                      : media.label === 'key'
                        ? 'exercise.keyReplay'
                        : 'exercise.replay',
                  ),
                  onPress: () => {
                    void audio.play();
                  },
                }
              : undefined
          }
          note={session.hintLevel > 0 ? t('exercise.assisted') : undefined}
          continueLabel={continueLabel}
          onContinue={() => {
            audio.stop();
            onNext();
          }}
        />
      ) : (
        <CheckDock
          label={checkLabel}
          hint={
            session.hintLevel === 0
              ? undefined
              : hintText(item, exerciseHints(item, session.hintLevel), locale)
          }
          {...(hintsAllowed
            ? {
                nextHint: {
                  label:
                    session.hintLevel >= 2
                      ? t('exercise.solution')
                      : t('exercise.hint', { level: session.hintLevel + 1 }),
                  disabled: session.hintLevel === 3,
                  onPress: onHint,
                },
              }
            : {})}
          disabled={checkDisabled}
          onCheck={check}
        />
      )}
      {reportSource ? (
        <Button
          size="medium"
          variant="ghost"
          label={t('report.title')}
          onPress={() => {
            audio.stop();
            onReportOpen?.();
            openReport(
              reportSource,
              locale.locale,
              prompt,
              result?.answer ?? answer,
              session.hintLevel,
              !!result,
            );
            router.push('/report');
          }}
        />
      ) : null}
    </>
  );
}
const styles = StyleSheet.create({
  task: { gap: SPACE.l },
  question: { gap: SPACE.xs },
  soundOff: { gap: SPACE.m },
  scoreTitle: { paddingHorizontal: SPACE.s, paddingTop: SPACE.xs },
});
