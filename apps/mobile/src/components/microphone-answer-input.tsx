import type { Evaluation, VoiceItem } from '@harmonia/exercises';
import { pitchInputMidiLabel, voiceAnswerValues, voiceDeviations } from '@harmonia/exercises';
import { RADIUS, SPACE } from '@harmonia/ui';
import { AppText, Button, Card, StagePanel } from '@harmonia/ui/native';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { useMusicLocale } from '@/i18n';
import { useVoiceCapture } from '@/microphone/use-voice-capture';
import { DetailRow } from './detail-row';
import { ProblemLine } from './problem-line';
import { StageKey } from './stage-key';
import { VoiceSlot } from './voice-slot';

interface Props {
  readonly item: VoiceItem;
  readonly answer: string | null;
  readonly result?: Evaluation;
  readonly disabled: boolean;
  readonly playing: boolean;
  readonly heard: boolean;
  readonly onSelect: (answer: string | null) => void;
  readonly onBeforeCapture: () => void;
  readonly onPreview: () => Promise<void>;
}

/** Töne singen oder spielen: Jeder Ton hat einen Platz auf der Bühne, der gelbe ist als nächster dran. */
export function MicrophoneAnswerInput({
  item,
  answer,
  result,
  disabled,
  playing,
  heard,
  onSelect,
  onBeforeCapture,
  onPreview,
}: Props) {
  const { t } = useTranslation();
  const locale = useMusicLocale();
  const capture = useVoiceCapture({
    item,
    answer,
    locked: disabled || result !== undefined,
    onSelect,
    onBeforeCapture,
  });
  const { phase, total, recorded } = capture;
  const label = (value: number) => pitchInputMidiLabel(Math.round(value / 100), locale);
  const places = Array.from({ length: total }, (_, index) => index);
  if (result) {
    const deviations = voiceDeviations(item, result.answer);
    const values = voiceAnswerValues(result.answer, total);
    return (
      <Card>
        <View style={styles.places}>
          {places.map((index) => {
            const deviation = deviations?.[index];
            const value = values?.[index];
            return (
              <VoiceSlot
                key={index}
                state={
                  deviation !== undefined && Math.abs(deviation) <= item.toleranceCents
                    ? 'correct'
                    : 'wrong'
                }
                name={value === undefined ? undefined : label(value)}
              />
            );
          })}
        </View>
      </Card>
    );
  }
  const listening = phase === 'requesting' || phase === 'listening';
  const complete = recorded.length >= total;
  const live = capture.heard === null ? undefined : label(capture.heard);
  const progress = t('voice.progress', { count: recorded.length, total });
  return (
    <View style={styles.input}>
      <StagePanel ribbon={null} style={styles.stage}>
        <View style={styles.places}>
          {places.map((index) => {
            const value = recorded[index];
            const next = index === recorded.length;
            return (
              <VoiceSlot
                key={index}
                state={value !== undefined ? 'taken' : next ? 'next' : 'open'}
                name={value !== undefined ? label(value) : next ? live : undefined}
              />
            );
          })}
        </View>
        <View>
          <AppText
            variant="title3"
            role="none"
            tone="onHero"
            aria-live="polite"
            style={styles.center}
          >
            {phase === 'requesting'
              ? t('tuner.requesting')
              : phase === 'listening'
                ? live === undefined
                  ? t('voice.waiting')
                  : t('voice.detected', { note: live })
                : progress}
          </AppText>
          {listening && total > 1 ? (
            <AppText variant="small" tone="onHeroMuted" style={styles.center}>
              {progress}
            </AppText>
          ) : null}
        </View>
        {phase === 'error' ? (
          <ProblemLine
            onStage
            text={t(
              capture.error === 'permission'
                ? 'tuner.permission'
                : capture.error === 'interrupted'
                  ? 'tuner.interrupted'
                  : 'tuner.unavailable',
            )}
          />
        ) : null}
        <StageKey
          icon={playing ? 'stop' : item.type === 'SIGHT_SING' ? 'bulb' : heard ? 'speaker' : 'play'}
          label={
            item.type === 'SIGHT_SING'
              ? t('voice.helpTone')
              : t(playing ? 'exercise.stop' : heard ? 'exercise.replay' : 'exercise.play')
          }
          disabled={disabled}
          onPress={() => {
            void capture.stop().then(onPreview);
          }}
        />
        {listening ? (
          <>
            <Button
              variant="hero"
              icon="check"
              label={t('voice.capture')}
              disabled={disabled || live === undefined}
              onPress={capture.take}
            />
            <StageKey
              icon="stop"
              label={t('tuner.stop')}
              onPress={() => {
                void capture.stop();
              }}
            />
          </>
        ) : complete ? null : (
          <Button
            variant="hero"
            icon="microphone"
            label={t('tuner.start')}
            disabled={disabled}
            onPress={() => {
              void capture.start();
            }}
          />
        )}
        {recorded.length > 0 ? (
          <StageKey
            icon="refresh"
            label={t('voice.retry')}
            disabled={disabled}
            onPress={capture.clear}
          />
        ) : null}
      </StagePanel>
      <DetailRow small icon="shield" text={t('voice.privacy')} />
    </View>
  );
}

const styles = StyleSheet.create({
  input: { gap: SPACE.l },
  stage: { borderRadius: RADIUS.sheet, padding: SPACE.l, paddingVertical: SPACE.xl, gap: SPACE.m },
  places: { flexDirection: 'row', justifyContent: 'center', gap: SPACE.m },
  center: { textAlign: 'center' },
});
