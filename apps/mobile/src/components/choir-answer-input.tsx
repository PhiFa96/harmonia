import type { ChoirItem, Evaluation } from '@harmonia/exercises';
import { CHOIR_BINS, CHOIR_PROFILE } from '@harmonia/exercises';
import { FONT_FAMILIES, SPACE } from '@harmonia/ui';
import { AppText, Card } from '@harmonia/ui/native';
import type { RefObject } from 'react';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ScrollViewInstance } from 'react-native';
import { StyleSheet, View } from 'react-native';
import { useChoirTrainer } from '@/choir/use-choir-trainer';
import { ChoirResults } from './choir-results';
import { ChoirScoreView } from './choir-score';
import { ChoirStage } from './choir-stage';
import { DetailRow } from './detail-row';
import { SettingKey } from './setting-key';

/** Zeitversatz der Wiedergabe in ms */
const DELAY = { step: 25, max: 300 } as const;

interface Props {
  readonly item: ChoirItem;
  readonly answer: string | null;
  readonly result?: Evaluation;
  readonly disabled?: boolean;
  /** Seite, die beim Start eines Durchlaufs zu den Noten zurückrückt */
  readonly scroll?: RefObject<ScrollViewInstance | null>;
  readonly onSelect: (answer: string | null) => void;
  readonly onInspect?: () => void;
}

/** Eine Chorstimme singen: oben die Bühne mit den eigenen Noten, darunter Partitur und Einstellungen */
export function ChoirAnswerInput({
  item,
  answer,
  result,
  disabled = false,
  scroll,
  onSelect,
  onInspect,
}: Props) {
  const { t } = useTranslation();
  const [headphones, setHeadphones] = useState(false);
  const [delay, setDelay] = useState(0);
  const still = useRef<ScrollViewInstance>(null);
  const trainer = useChoirTrainer({
    item,
    answer,
    result,
    disabled,
    headphones,
    delay,
    onSelect,
    onInspect,
  });
  const { state, busy, error } = trainer;
  return (
    <View style={styles.trainer} testID="choir-trainer">
      {result ? (
        <ChoirResults item={item} answer={result.answer} trainer={trainer} />
      ) : (
        <ChoirStage
          item={item}
          trainer={trainer}
          headphones={headphones}
          onHeadphones={setHeadphones}
          again={answer !== null || error === 'no-pitch' || error === 'timing'}
          scroll={scroll ?? still}
        />
      )}
      <Card style={styles.card}>
        <AppText variant="title3">{t('exercise.choirScore')}</AppText>
        <ChoirScoreView item={item} note={state.note} />
      </Card>
      {result ? null : (
        <Card style={styles.card}>
          <View style={styles.delay}>
            <SettingKey
              icon="minus"
              label={t('exercise.choirDelayLess')}
              disabled={busy || disabled || delay === 0}
              onPress={() => {
                setDelay(Math.max(0, delay - DELAY.step));
              }}
            />
            <AppText aria-live="polite" style={styles.delayText}>
              {t('exercise.choirDelay', { ms: delay })}
            </AppText>
            <SettingKey
              icon="plus"
              label={t('exercise.choirDelayMore')}
              disabled={busy || disabled || delay === DELAY.max}
              onPress={() => {
                setDelay(Math.min(DELAY.max, delay + DELAY.step));
              }}
            />
          </View>
          <AppText variant="footnote" tone="muted">
            {t('exercise.choirDelayHelp')}
          </AppText>
        </Card>
      )}
      <Card style={styles.card}>
        <DetailRow small icon="refresh" text={t('exercise.choirFirstCheck')} />
        {item.params.voice === 'tenor' ? (
          <DetailRow small icon="note" text={t('exercise.choirTenorClef')} />
        ) : null}
        <DetailRow
          small
          icon="target"
          text={t('exercise.choirProfile', {
            tolerance: CHOIR_PROFILE.toleranceCents,
            minimum: CHOIR_PROFILE.minimumDetectedWindows,
            total: CHOIR_BINS,
            matching: CHOIR_PROFILE.matchingPercent,
          })}
        />
        <DetailRow small icon="shield" text={t('exercise.choirPrivacy')} />
      </Card>
      <AppText variant="footnote" tone="muted">
        {t('exercise.choirDraft')}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  trainer: { gap: SPACE.l },
  card: { gap: SPACE.m },
  delay: { flexDirection: 'row', alignItems: 'center', gap: SPACE.m },
  delayText: { flex: 1, textAlign: 'center', fontFamily: FONT_FAMILIES.bold },
});
