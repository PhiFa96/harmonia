import { RADIUS, SPACE } from '@harmonia/ui';
import { AppText, Button, Icon, SoundingStaff, StagePanel, useUiTheme } from '@harmonia/ui/native';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import type { useExercisePlayback } from './use-exercise-playback';

/** Bühne einer Höraufgabe: Die Notenlinien schwingen, solange die Töne klingen. */
export function ListenStage({
  audio,
}: {
  readonly audio: Pick<
    ReturnType<typeof useExercisePlayback>,
    'play' | 'stop' | 'playing' | 'heard'
  >;
}) {
  const { t } = useTranslation();
  const { colors } = useUiTheme();
  return (
    <StagePanel ribbon={null} style={styles.stage}>
      <View style={styles.staff}>
        <SoundingStaff playing={audio.playing} style={StyleSheet.absoluteFill} />
        <Button
          variant="hero"
          icon={audio.playing ? 'stop' : audio.heard ? 'speaker' : 'play'}
          label={t(
            audio.playing ? 'exercise.stop' : audio.heard ? 'exercise.replay' : 'exercise.play',
          )}
          onPress={
            audio.playing
              ? audio.stop
              : () => {
                  void audio.play();
                }
          }
        />
      </View>
      <View style={styles.hint}>
        <Icon name="headphones" color={colors.onHeroMuted} size={20} />
        <AppText variant="footnote" tone="onHeroMuted" style={styles.hintText}>
          {t('exercise.headphones')}
        </AppText>
      </View>
    </StagePanel>
  );
}

const styles = StyleSheet.create({
  stage: { borderRadius: RADIUS.sheet },
  staff: { height: 132, alignItems: 'center', justifyContent: 'center' },
  hint: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACE.s,
    paddingHorizontal: SPACE.l,
    paddingBottom: SPACE.l,
  },
  hintText: { flexShrink: 1 },
});
