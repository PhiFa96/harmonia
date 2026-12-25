import { diagnoseAnswer } from '@harmonia/exercises';
import type { Evaluation, ExerciseItem } from '@harmonia/exercises';
import { SPACE } from '@harmonia/ui';
import { AppText, Button, Card, MusicText } from '@harmonia/ui/native';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { useMusicLocale } from '@/i18n';
import { useSettings } from '@/state/settings';
import { Grid } from './grid';
import { useExercisePlayback } from './use-exercise-playback';
import { useWide } from './use-wide';

/**
 * Erklärt nach einer falschen Antwort, worin sie sich von der richtigen unterscheidet, und lässt
 * beide Fassungen im Vergleich hören (ADR 0094). Ohne sicheren Unterschied erscheint nichts.
 */
export function AnswerDiagnosisCard({
  item,
  result,
}: {
  readonly item: ExerciseItem;
  readonly result: Evaluation;
}) {
  const { t } = useTranslation();
  const locale = useMusicLocale();
  const sound = useSettings((state) => state.sound);
  const wide = useWide();
  const diagnosis = useMemo(() => diagnoseAnswer(item, result, locale), [item, result, locale]);
  const comparison = diagnosis?.comparison;
  // Wie die Aufgabe selbst: gewähltes Instrument, alle Töne gleich laut (ADR 0096).
  const chosen = useExercisePlayback(comparison?.chosen, undefined, true);
  const correct = useExercisePlayback(comparison?.correct, undefined, true);
  if (!diagnosis) return null;
  const listen = (audio: typeof chosen, label: string) => (
    <Button
      variant="secondary"
      size="medium"
      icon="speaker"
      label={audio.playing ? t('exercise.stop') : label}
      onPress={
        audio.playing
          ? audio.stop
          : () => {
              void audio.play();
            }
      }
    />
  );
  return (
    <Card>
      <View style={styles.content} testID="answer-diagnosis">
        <AppText variant="title3">{t('diagnosis.title')}</AppText>
        {diagnosis.message ? <MusicText>{diagnosis.message}</MusicText> : null}
        {comparison && sound ? (
          <>
            <AppText variant="footnote" tone="muted">
              {t('diagnosis.listenHint')}
            </AppText>
            {/* Nebeneinander, wo Platz ist: So bleibt am Laptop auch das Notenbild darüber sichtbar. */}
            <Grid columns={wide ? 2 : 1}>
              {listen(chosen, t('diagnosis.playChosen', { answer: comparison.chosenLabel }))}
              {listen(correct, t('diagnosis.playCorrect', { answer: comparison.correctLabel }))}
            </Grid>
            {chosen.error || correct.error ? (
              <AppText tone="danger" aria-live="polite">
                {t('exercise.audioError')}
              </AppText>
            ) : null}
          </>
        ) : null}
      </View>
    </Card>
  );
}
const styles = StyleSheet.create({ content: { gap: SPACE.s } });
