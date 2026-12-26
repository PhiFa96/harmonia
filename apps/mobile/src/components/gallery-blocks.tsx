import type { RushMode } from '@harmonia/content';
import { historyStops } from '@harmonia/content/history-journey';
import type { DictationItem } from '@harmonia/exercises';
import { createRng, evaluateExercise, generateExercise } from '@harmonia/exercises';
import { parseScore } from '@harmonia/notation';
import { RADIUS, SPACE } from '@harmonia/ui';
import { Segments, StagePanel } from '@harmonia/ui/native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { DetailRow } from './detail-row';
import { DictationAnswerInput } from './dictation-answer-input';
import { EraScore } from './era-score';
import { GameClock, HudRow, Lives, ScoreCount, TimeBar, clockText } from './game-hud';
import { GrandScore } from './grand-score';
import { ProblemLine } from './problem-line';
import { RushModes } from './rush-modes';
import { Section } from './section';
import { QuestionBubble, ReplyBubble } from './speech-bubble';
import { StageKey } from './stage-key';
import { TunerStaff } from './tuner-staff';
import { VoiceSlot } from './voice-slot';

const DICTATION = (['MELODY_DICTATION', 'RHYTHM_DICTATION'] as const).map(
  (type) => generateExercise({ type, params: { level: 1 } }, createRng(3)) as DictationItem,
);
const FOUR_PARTS = parseScore(
  'treble | 4/4 | C5/1 & E4/1 | C5/1 & F4/1 | B4/1 & D4/1 | C5/1 & E4/1\nbass | 4/4 | G3/1 & C3/1 | A3/1 & F2/1 | G3/1 & G2/1 | G3/1 & C3/1',
);
const FUNCTIONS = ['T', 'S', 'D', 'T'] as const;
const SECONDS = 42;

/** Bausteine der Spiele, Eingaben und Bühnen für die Galerie; alle Werte sind erdacht. */
export function GalleryBlocks() {
  const { t } = useTranslation();
  const [mode, setMode] = useState<RushMode>('three');
  const [worn, setWorn] = useState(false);
  const [answers, setAnswers] = useState<readonly (string | null)[]>([null, null]);
  const time = clockText(SECONDS);
  const stop = historyStops[0];
  return (
    <>
      <Section title={t('rush.title')}>
        <HudRow
          left={<GameClock seconds={SECONDS} label={time} testID="gallery-clock" />}
          center={<ScoreCount score={12} text="12" />}
          right={<Lives used={1} />}
        />
        <TimeBar seconds={SECONDS} total={180} label={time} />
        <RushModes selected={mode} onSelect={setMode} />
      </Section>
      <Section title={t('exercise.answers')}>
        {DICTATION.map((item, index) => {
          const answer = answers[index] ?? null;
          return (
            <DictationAnswerInput
              key={item.type}
              item={item}
              answer={answer}
              {...(answer?.split(',').length === item.pitches.length
                ? { result: evaluateExercise(item, answer) }
                : {})}
              onSelect={(value) => {
                setAnswers((list) => list.map((old, at) => (at === index ? value : old)));
              }}
            />
          );
        })}
        <GrandScore score={FOUR_PARTS} names={FUNCTIONS} startedAt={null} />
        <Segments
          label={t('exercise.answers')}
          options={FUNCTIONS.slice(0, 3).map((value, index) => ({
            value,
            label: value,
            ...(index === 2 ? { icon: 'lock' as const } : {}),
          }))}
          selected="T"
          onSelect={() => undefined}
        />
      </Section>
      <Section title={t('gallery.stages')}>
        <StagePanel ribbon={null} style={styles.stage}>
          <View style={styles.slots}>
            <VoiceSlot state="taken" name="c¹" />
            <VoiceSlot state="next" name="e¹" />
            <VoiceSlot state="open" />
          </View>
          <StageKey icon="play" label={t('gallery.replay')} onPress={() => undefined} />
          <StageKey
            checked={worn}
            label={t('gallery.primary')}
            onPress={() => {
              setWorn((value) => !value);
            }}
          />
          <ProblemLine onStage text={t('gallery.wrongMessage')} />
        </StagePanel>
        <StagePanel ribbon={null} style={styles.stage}>
          <TunerStaff midi={69} cents={12} tuned={false} bright level={0.6} />
        </StagePanel>
        <View style={styles.slots}>
          <VoiceSlot state="correct" name="c¹" />
          <VoiceSlot state="wrong" name="d¹" />
        </View>
        <DetailRow icon="shield" text={t('gallery.sampleBody')} />
      </Section>
      {stop ? (
        <Section title={t('historyJourney.title')}>
          <StagePanel ribbon={null} style={styles.stage}>
            <EraScore era={stop.id} score={parseScore(stop.sceneScore)} beat={1} />
          </StagePanel>
          <QuestionBubble>{t('gallery.sampleTitle')}</QuestionBubble>
          <ReplyBubble name={t('gallery.brand')}>{t('gallery.sampleBody')}</ReplyBubble>
        </Section>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  stage: { padding: SPACE.l, gap: SPACE.m, borderRadius: RADIUS.card },
  slots: { flexDirection: 'row', justifyContent: 'center', gap: SPACE.s },
});
