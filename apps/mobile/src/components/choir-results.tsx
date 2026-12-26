import type { ChoirItem } from '@harmonia/exercises';
import { assessChoir, pitchInputLabel } from '@harmonia/exercises';
import type { Highlight } from '@harmonia/notation';
import { SPACE } from '@harmonia/ui';
import { AppText, Button, Card } from '@harmonia/ui/native';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { ChoirNoteFeedback } from '@/choir/note-feedback';
import type { useChoirTrainer } from '@/choir/use-choir-trainer';
import { useMusicLocale } from '@/i18n';
import { ChoirHeading, ChoirScoreView } from './choir-score';
import { ChoirStatus } from './choir-status';
import { Grid } from './grid';
import { useWide } from './use-wide';

/** Auswertung eines Durchlaufs: getroffene Noten im Notenbild, darunter jede Note über ihre Dauer */
export function ChoirResults({
  item,
  answer,
  trainer,
}: {
  readonly item: ChoirItem;
  readonly answer: string;
  readonly trainer: ReturnType<typeof useChoirTrainer>;
}) {
  const { t } = useTranslation();
  const locale = useMusicLocale();
  const wide = useWide();
  const { state, busy, ready, start, stop } = trainer;
  const report = useMemo(() => assessChoir(item, answer), [item, answer]);
  const highlights = useMemo(
    () =>
      report.notes.map(({ index, passed }): Highlight => ({
        ref: { staff: 0, measure: Math.floor(index / 2), voice: 0, event: index % 2 },
        kind: passed ? 'correct' : 'wrong',
      })),
    [report],
  );
  return (
    <>
      <Card style={styles.card}>
        <ChoirHeading item={item} />
        <ChoirScoreView
          item={item}
          voice={item.params.voice}
          note={state.note}
          marks={{
            highlights,
            highlightLabels: { correct: t('highlight.correct'), wrong: t('highlight.wrong') },
          }}
        />
        <ChoirStatus trainer={trainer} />
        <View style={styles.listen}>
          {busy ? (
            <Button
              variant="secondary"
              size="medium"
              icon="close"
              label={t('exercise.choirStop')}
              onPress={stop}
              style={styles.option}
            />
          ) : (
            (['solo', 'all'] as const).map((mode) => (
              <Button
                key={mode}
                variant="secondary"
                size="medium"
                icon="play"
                label={t(mode === 'solo' ? 'exercise.choirSolo' : 'exercise.choirAll')}
                disabled={!ready}
                onPress={() => {
                  start(mode);
                }}
                style={styles.option}
              />
            ))
          )}
        </View>
      </Card>
      <View testID="choir-results" style={styles.results}>
        <AppText>{t('exercise.choirOctave', { shift: report.octaveShift })}</AppText>
        <AppText variant="small" tone="muted">
          {t('exercise.choirWindowsHelp')}
        </AppText>
        <Grid columns={wide ? 2 : 1}>
          {report.notes.map((note) => {
            const pitch = item.parts[item.params.voice][note.index];
            return (
              <ChoirNoteFeedback
                key={note.index}
                note={note}
                pitch={pitch ? pitchInputLabel(pitch, locale) : ''}
              />
            );
          })}
        </Grid>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  card: { gap: SPACE.m },
  listen: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.s },
  option: { flexGrow: 1, flexBasis: 220 },
  results: { gap: SPACE.m },
});
