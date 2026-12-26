import type { HistoryChoice, HistoryStop } from '@harmonia/content';
import { askHistoryInterview, createHistoryInterview } from '@harmonia/content';
import type { HistoryJourneyText } from '@harmonia/i18n';
import { SPACE } from '@harmonia/ui';
import { AppText, Button, MusicText } from '@harmonia/ui/native';
import type { RefObject } from 'react';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ScrollViewInstance, ViewInstance } from 'react-native';
import { StyleSheet, View } from 'react-native';
import { EraMark } from './era-notes';
import { QuestionBubble, ReplyBubble } from './speech-bubble';
import { StepDock } from './step-dock';
import { useReveal } from './use-reveal';

/** Zweiter Schritt einer Station: ein fest geschriebenes Gespräch mit einer erfundenen Person der Zeit */
export function JourneyInterview({
  stop,
  copy,
  scroll,
  onBack,
  onNext,
}: {
  readonly stop: HistoryStop;
  readonly copy: HistoryJourneyText;
  readonly scroll: RefObject<ScrollViewInstance | null>;
  readonly onBack: () => void;
  readonly onNext: () => void;
}) {
  const { t } = useTranslation();
  const [{ asked }, setInterview] = useState(createHistoryInterview);
  // Nach jeder Antwort rücken die übrigen Fragen ins Bild; die Antwort steht direkt darüber.
  const questions = useRef<ViewInstance>(null);
  useReveal(scroll, questions, asked.length);
  const total = copy.personaPrompts.length;
  return (
    <>
      <View style={styles.persona}>
        <EraMark era={stop.id} />
        <View style={styles.name}>
          <MusicText variant="title2">{copy.personaName}</MusicText>
          <AppText variant="footnote" tone="muted">
            {t('historyJourney.fictional')}
          </AppText>
        </View>
      </View>
      <View aria-live="polite" style={asked.length ? styles.talk : null}>
        {asked.map((choice) => (
          <View key={choice} style={styles.exchange}>
            <QuestionBubble arriving>{copy.personaPrompts[choice] ?? ''}</QuestionBubble>
            <ReplyBubble name={copy.personaName} testID="history-interview-reply">
              {copy.personaReplies[choice] ?? ''}
            </ReplyBubble>
          </View>
        ))}
      </View>
      <View ref={questions} style={styles.questions}>
        <AppText tone="muted">
          {asked.length
            ? t('historyJourney.interviewProgress', { asked: asked.length, total })
            : t('historyJourney.interviewChoose')}
        </AppText>
        {copy.personaPrompts.map((prompt, index) =>
          asked.includes(index as HistoryChoice) ? null : (
            <Button
              key={index}
              variant="secondary"
              label={prompt}
              onPress={() => {
                setInterview((state) => askHistoryInterview(state, index as HistoryChoice));
              }}
            />
          ),
        )}
      </View>
      <StepDock
        label={t('historyJourney.next')}
        disabled={asked.length === 0}
        onNext={onNext}
        back={{ label: t('historyJourney.back'), onPress: onBack }}
      />
    </>
  );
}

const styles = StyleSheet.create({
  persona: { flexDirection: 'row', alignItems: 'center', gap: SPACE.m },
  name: { flex: 1, gap: 2 },
  talk: { gap: SPACE.l },
  exchange: { gap: SPACE.m },
  questions: { gap: SPACE.m },
});
