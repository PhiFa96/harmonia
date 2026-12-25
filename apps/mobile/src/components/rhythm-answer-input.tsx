import type { Evaluation, RhythmItem } from '@harmonia/exercises';
import {
  assessRhythm,
  rhythmAnswerTaps,
  rhythmBeatCount,
  rhythmTolerance,
} from '@harmonia/exercises';
import { FONT_FAMILIES, SPACE, TOUCH } from '@harmonia/ui';
import { AppText, Button, Icon, Segments } from '@harmonia/ui/native';
import type { IconName } from '@harmonia/ui/native';
import type { RefObject } from 'react';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ScrollViewInstance, ViewInstance } from 'react-native';
import { Platform, StyleSheet, View } from 'react-native';
import type { RhythmMetronome } from '@/exercises/play-rhythm';
import { InputKey } from './input-key';
import { OptionSheet } from './option-sheet';
import { RhythmPad } from './rhythm-pad';
import { RhythmResult } from './rhythm-result';
import { useReveal } from './use-reveal';
import { useRhythmRecording } from './use-rhythm-recording';
import { useWide } from './use-wide';

interface Props {
  readonly item: RhythmItem;
  readonly answer: string | null;
  readonly result?: Evaluation;
  readonly showSolution: boolean;
  readonly scroll: RefObject<ScrollViewInstance | null>;
  readonly onSelect: (answer: string | null) => void;
  readonly beforeStart: () => void;
  readonly onPreview: (tempo: number) => void;
  readonly practiceAllowed: boolean;
  readonly onPracticeStart: () => void;
}

const STATUS = {
  idle: 'rhythmReady',
  preparing: 'rhythmPreparing',
  'count-in': 'rhythmCountIn',
  recording: 'rhythmRecording',
  complete: 'rhythmFinished',
} as const;

/** Rhythmus tippen: eine große Taste, darüber die Wahl zwischen Üben und Prüfungsdurchlauf. */
export function RhythmAnswerInput({
  item,
  answer,
  result,
  showSolution,
  scroll,
  onSelect,
  beforeStart,
  onPreview,
  practiceAllowed,
  onPracticeStart,
}: Props) {
  const { t } = useTranslation();
  const wide = useWide();
  const [mode, setMode] = useState<'practice' | 'test'>('test'),
    [tempo, setTempo] = useState(item.bpm),
    [loop, setLoop] = useState(true),
    [metronome, setMetronome] = useState<RhythmMetronome>('through'),
    [metronomeSheet, setMetronomeSheet] = useState(false);
  const recording = useRhythmRecording(
    item,
    !!result,
    onSelect,
    { mode, bpm: tempo, loop, metronome },
    onPracticeStart,
  );
  const { phase, current } = recording.progress;
  const running = phase === 'preparing' || phase === 'count-in' || phase === 'recording';
  const practice = mode === 'practice';
  // Beim Üben und während der Aufnahme steht die ganze Taste im Bild, möglichst mit den Noten darüber.
  const pad = useRef<ViewInstance>(null);
  useReveal(scroll, pad, practice);
  useReveal(scroll, pad, phase === 'count-in' || phase === 'recording');
  const pulse = item.presentation === 'pulse';
  const activeItem = practice ? { ...item, bpm: tempo } : item;
  const start = () => {
    beforeStart();
    void recording.start();
  };
  const change = (apply: () => void) => {
    recording.reset();
    apply();
  };
  const keys = Platform.OS === 'web' && wide;
  const hint = t(
    pulse
      ? keys
        ? 'exercise.pulseTapKeysHint'
        : 'exercise.pulseTapHint'
      : keys
        ? 'exercise.rhythmTapKeysHint'
        : 'exercise.rhythmTapHint',
  );
  const preview = showSolution ? (
    <Button
      variant="secondary"
      size="medium"
      icon="speaker"
      label={t('exercise.rhythmPreview')}
      onPress={() => {
        recording.cancel();
        onPreview(activeItem.bpm);
      }}
    />
  ) : null;
  if (result) {
    const taps = rhythmAnswerTaps(item, answer ?? 'taps:') ?? [];
    return (
      <View style={styles.container}>
        <RhythmResult item={item} taps={taps} assessment={assessRhythm(item, taps)} />
        {preview}
      </View>
    );
  }
  return (
    <View style={styles.container}>
      {practiceAllowed ? (
        <Segments
          testID="rhythm-modes"
          label={t('exercise.rhythmMode')}
          options={(['practice', 'test'] as const).map((value) => ({
            value,
            label: t(`exercise.rhythmMode_${value}`),
            testID: `rhythm-mode-${value}`,
          }))}
          selected={mode}
          onSelect={(value) => {
            if (mode !== value)
              change(() => {
                setMode(value);
              });
          }}
        />
      ) : null}
      {practice ? (
        <View style={styles.tempo}>
          <SettingKey
            icon="minus"
            label={t('exercise.rhythmSlower')}
            disabled={running || tempo <= 40}
            onPress={() => {
              change(() => {
                setTempo(Math.max(40, tempo - 5));
              });
            }}
          />
          <AppText
            testID="rhythm-practice-tempo"
            variant="title3"
            role="none"
            aria-live="polite"
            style={styles.bpm}
          >
            {t('exercise.rhythmPracticeTempo', {
              bpm: tempo,
              percent: Math.round((tempo / item.bpm) * 100),
            })}
          </AppText>
          <SettingKey
            icon="plus"
            label={t('exercise.rhythmFaster')}
            disabled={running || tempo >= item.bpm}
            onPress={() => {
              change(() => {
                setTempo(Math.min(item.bpm, tempo + 5));
              });
            }}
          />
        </View>
      ) : null}
      <View ref={pad}>
        <RhythmPad
          item={activeItem}
          phase={phase}
          beat={current}
          taps={recording.taps}
          startLabel={t(practice ? 'exercise.rhythmPracticeBegin' : 'exercise.rhythmBegin')}
          hint={hint}
          onStart={start}
          onTap={recording.tap}
        />
      </View>
      <View style={styles.status}>
        {/* Das Ergebnis der letzten Runde steht direkt unter der Taste, auch während die nächste läuft. */}
        {practice && recording.practiceResult ? (
          <AppText
            testID="rhythm-practice-feedback"
            variant="small"
            tone="primary"
            aria-live="polite"
            style={styles.centered}
          >
            {t('exercise.rhythmPracticeFeedback', {
              ...recording.practiceResult,
              count: recording.practiceResult.extras,
            })}
          </AppText>
        ) : null}
        <AppText variant="small" testID="rhythm-status" aria-live="polite" style={styles.centered}>
          {t(
            `exercise.${practice && phase === 'complete' ? 'rhythmPracticeFinished' : STATUS[phase]}`,
            { current, count: rhythmBeatCount(item) },
          )}
        </AppText>
        {phase === 'recording' || phase === 'complete' ? (
          <AppText variant="footnote" tone="muted" aria-live="polite" style={styles.centered}>
            {t('exercise.rhythmTapCount', { count: recording.taps.length })}
          </AppText>
        ) : (
          <AppText variant="footnote" tone="muted" style={styles.centered}>
            {practice
              ? t('exercise.rhythmPracticeIntro')
              : `${hint} ${t(pulse ? 'exercise.pulseWindow' : 'exercise.rhythmWindow', {
                  tolerance: rhythmTolerance(activeItem),
                })}`}
          </AppText>
        )}
        {phase === 'complete' && !practice ? (
          <AppText variant="footnote" tone="muted" style={styles.centered}>
            {t('exercise.rhythmLatency', { latency: recording.latency })}
          </AppText>
        ) : null}
        {recording.error ? (
          <AppText tone="danger" aria-live="polite" style={styles.centered}>
            {t('exercise.audioError')}
          </AppText>
        ) : null}
      </View>
      {running ? (
        <Button
          variant="ghost"
          size="medium"
          label={t(practice ? 'exercise.rhythmPracticeStop' : 'exercise.rhythmCancel')}
          onPress={recording.cancel}
        />
      ) : phase === 'complete' ? (
        <Button
          variant="secondary"
          size="medium"
          icon="refresh"
          label={t(practice ? 'exercise.rhythmPracticeBegin' : 'exercise.rhythmRetry')}
          onPress={start}
        />
      ) : null}
      {practice ? (
        <View style={styles.options}>
          <InputKey
            state={running ? 'rest' : loop ? 'selected' : 'open'}
            role="button"
            {...(Platform.OS === 'web'
              ? { 'aria-pressed': loop }
              : { accessibilityState: { selected: loop, disabled: running } })}
            aria-disabled={running}
            disabled={running}
            onPress={() => {
              change(() => {
                setLoop(!loop);
              });
            }}
            style={styles.option}
          >
            {(look) => (
              <>
                <Icon name="refresh" size={18} color={look.text} strokeWidth={2.4} />
                <AppText variant="small" style={{ color: look.text }}>
                  {t(loop ? 'exercise.rhythmLoopOn' : 'exercise.rhythmLoopOff')}
                </AppText>
              </>
            )}
          </InputKey>
          <InputKey
            state={running ? 'rest' : 'open'}
            role="button"
            aria-disabled={running}
            disabled={running}
            onPress={() => {
              setMetronomeSheet(true);
            }}
            style={styles.option}
          >
            {(look) => (
              <>
                <Icon name="metronome" size={18} color={look.text} strokeWidth={2.4} />
                <AppText variant="small" style={[styles.optionText, { color: look.text }]}>
                  {t('exercise.rhythmMetronome', {
                    mode: t(`exercise.rhythmMetronome_${metronome}`),
                  })}
                </AppText>
              </>
            )}
          </InputKey>
        </View>
      ) : null}
      {preview}
      <OptionSheet
        visible={metronomeSheet}
        onClose={() => {
          setMetronomeSheet(false);
        }}
        title={t('exercise.rhythmMetronomeTitle')}
        selected={metronome}
        options={(['off', 'count-in', 'through'] as const).map((value) => ({
          value,
          label: t(`exercise.rhythmMetronome_${value}`),
        }))}
        onSelect={(value) => {
          change(() => {
            setMetronome(value);
          });
        }}
      />
    </View>
  );
}

/** Quadratische Taste mit Symbol, z. B. langsamer oder schneller */
function SettingKey({
  icon,
  label,
  disabled,
  onPress,
}: {
  readonly icon: IconName;
  readonly label: string;
  readonly disabled: boolean;
  readonly onPress: () => void;
}) {
  return (
    <InputKey
      state={disabled ? 'rest' : 'open'}
      role="button"
      aria-label={label}
      aria-disabled={disabled}
      disabled={disabled}
      onPress={onPress}
      style={styles.square}
    >
      {(look) => <Icon name={icon} size={22} color={look.text} strokeWidth={2.6} />}
    </InputKey>
  );
}

const styles = StyleSheet.create({
  container: { gap: SPACE.m },
  tempo: { flexDirection: 'row', alignItems: 'center', gap: SPACE.m },
  bpm: { flex: 1, textAlign: 'center', fontFamily: FONT_FAMILIES.bold },
  square: { width: 56, minHeight: TOUCH.buttonMedium },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.s },
  option: {
    flexGrow: 1,
    flexDirection: 'row',
    gap: SPACE.s,
    minHeight: TOUCH.buttonMedium,
    paddingHorizontal: SPACE.m,
  },
  optionText: { flexShrink: 1 },
  status: { gap: SPACE.xs, alignItems: 'center' },
  centered: { textAlign: 'center' },
});
