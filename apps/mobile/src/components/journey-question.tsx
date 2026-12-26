import type { HistoryChoice, HistoryStop } from '@harmonia/content';
import {
  checkHistoryQuestion,
  chooseHistoryAnswer,
  createHistoryQuestion,
  revealHistoryHint,
  revealHistorySolution,
} from '@harmonia/content';
import type { HistoryJourneyText } from '@harmonia/i18n';
import { engineLanguage } from '@harmonia/i18n';
import { layoutScore, parseScore } from '@harmonia/notation';
import { ScoreView } from '@harmonia/notation/native';
import { SPACE } from '@harmonia/ui';
import { Button, Card, MusicText, useUiTheme } from '@harmonia/ui/native';
import type { RefObject } from 'react';
import { useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ScrollViewInstance, ViewInstance } from 'react-native';
import { StyleSheet, View } from 'react-native';
import { useLocale } from '@/i18n';
import { ChoiceKeys } from './choice-keys';
import { ListenStage } from './listen-stage';
import { ProblemCard } from './problem-card';
import { PromptText } from './prompt-text';
import { ScoreFit } from './score-fit';
import { SourceLink } from './source-link';
import { CheckDock, FeedbackDock } from './task-dock';
import { useExercisePlayback } from './use-exercise-playback';
import { useReveal } from './use-reveal';

const CHOICES = ['0', '1', '2'] as const;
const LAYOUT_OPTIONS = { endBarline: 'final' } as const;

/** Wissens- oder Hörfrage einer Station: Hinweise erst nach einem Fehler, die Auflösung nur auf Wunsch */
export function JourneyQuestion({
  kind,
  stop,
  copy,
  scroll,
  onBack,
  onNext,
}: {
  readonly kind: 'knowledge' | 'listening';
  readonly stop: HistoryStop;
  readonly copy: HistoryJourneyText;
  readonly scroll: RefObject<ScrollViewInstance | null>;
  readonly onBack: () => void;
  readonly onNext: () => void;
}) {
  const { t } = useTranslation();
  const listening = kind === 'listening';
  const options = copy[`${kind}Options`];
  const hints = copy[`${kind}Hints`];
  const explanation = copy[`${kind}Explanation`];
  const answer = stop[`${kind}Answer`];
  const [question, setQuestion] = useState(createHistoryQuestion);
  const [missed, setMissed] = useState<readonly string[]>([]);
  const model = useMemo(
    () => (listening ? parseScore(stop.listeningScore) : undefined),
    [listening, stop.listeningScore],
  );
  const audio = useExercisePlayback(model, undefined, true);
  const { choice, feedback, hintLevel } = question;
  const solved = feedback === 'correct';
  const done = solved || feedback === 'revealed';
  const ready = !listening || audio.heard;
  const checkDisabled = choice === null || feedback !== 'unanswered' || !ready;
  // Mit jedem Hinweis und nach dem Prüfen wird die Leiste unten höher; die Antworten rücken wieder ins Bild.
  const answers = useRef<ViewInstance>(null);
  useReveal(scroll, answers, done ? 'done' : hintLevel);
  const check = () => {
    if (checkDisabled) return;
    audio.stop();
    const checked = checkHistoryQuestion(question, answer, ready);
    if (checked.feedback === 'incorrect') setMissed([...missed, String(choice)]);
    setQuestion(checked);
  };
  const option = (value: HistoryChoice) => options[value] ?? '';
  return (
    <>
      <PromptText>{copy[`${kind}Prompt`]}</PromptText>
      {listening ? (
        <View style={styles.listen}>
          <ListenStage audio={audio} />
          <MusicText variant="footnote" tone="muted">
            {copy.modelCaption}
          </MusicText>
          {audio.error ? <ProblemCard text={t('historyJourney.audioError')} /> : null}
        </View>
      ) : stop.knowledgeShowsScene ? (
        <SceneNotes source={stop.sceneScore} />
      ) : null}
      <View ref={answers} style={styles.answers}>
        <ChoiceKeys
          choices={CHOICES}
          label={(value) => option(Number(value) as HistoryChoice)}
          answer={choice === null ? null : String(choice)}
          expected={done ? String(answer) : undefined}
          missed={missed}
          onSelect={(value) => {
            setQuestion(chooseHistoryAnswer(question, Number(value) as HistoryChoice));
          }}
          onSubmit={check}
        />
      </View>
      <View style={styles.more}>
        <Button
          size="medium"
          variant="ghost"
          icon="chevronLeft"
          label={t('historyJourney.back')}
          onPress={onBack}
        />
        {listening ? (
          done ? null : (
            <Button
              size="medium"
              variant="ghost"
              label={t('historyJourney.skipListening')}
              onPress={onNext}
            />
          )
        ) : (
          <SourceLink source={stop.source} />
        )}
      </View>
      {done ? (
        <FeedbackDock
          kind={solved ? 'correct' : 'shown'}
          title={t(solved ? 'historyJourney.correct' : 'historyJourney.revealedTitle')}
          message={
            solved
              ? explanation
              : `${t('historyJourney.revealed', { answer: option(answer) })} ${explanation}`
          }
          continueLabel={t(solved ? 'historyJourney.next' : 'historyJourney.nextRevealed')}
          onContinue={onNext}
        />
      ) : (
        <CheckDock
          hint={hintLevel ? hints[hintLevel - 1] : undefined}
          hintTitle={
            feedback === 'incorrect'
              ? t('historyJourney.incorrect')
              : t('historyJourney.hint', { level: hintLevel, total: hints.length })
          }
          {...(hintLevel === 0
            ? {}
            : {
                nextHint:
                  hintLevel === 1
                    ? {
                        label: t('historyJourney.moreHint'),
                        disabled: false,
                        onPress: () => {
                          setQuestion(revealHistoryHint);
                        },
                      }
                    : {
                        label: t('historyJourney.showSolution'),
                        disabled: !ready,
                        onPress: () => {
                          audio.stop();
                          setQuestion((state) => revealHistorySolution(state, ready));
                        },
                      },
              })}
          disabled={checkDisabled}
          onCheck={check}
        />
      )}
    </>
  );
}

/** Notenbild der Szene, wenn die Frage es beschreibt */
function SceneNotes({ source }: { readonly source: string }) {
  const { colors } = useUiTheme();
  const locale = useLocale();
  const score = useMemo(() => parseScore(source), [source]);
  return (
    <Card padding={SPACE.s}>
      <ScoreFit width={layoutScore(score, LAYOUT_OPTIONS).width + 2}>
        {(staffSpace) => (
          <ScoreView
            score={score}
            staffSpace={staffSpace}
            color={colors.text}
            describeOptions={engineLanguage(locale)}
            layoutOptions={LAYOUT_OPTIONS}
          />
        )}
      </ScoreFit>
    </Card>
  );
}

const styles = StyleSheet.create({
  listen: { gap: SPACE.s },
  answers: { marginTop: SPACE.xs },
  // Die Aufschriften der flachen Tasten beginnen links auf einer Linie mit dem Text.
  more: { flexDirection: 'row', flexWrap: 'wrap', marginLeft: -SPACE.xl },
});
