import type { Score } from '@harmonia/notation';
import { followSteps, layoutScore } from '@harmonia/notation';
import { SPACE, TOUCH } from '@harmonia/ui';
import { AppText, Button, Card, Icon, KeySurface, useUiTheme } from '@harmonia/ui/native';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { EXAMPLE_BPM } from '@/exercises/play-example';
import { FollowedScore } from './followed-score';
import { ScoreFit } from './score-fit';
import { ScoreImage } from './score-image';
import type { useExercisePlayback } from './use-exercise-playback';
import { useSoundingStep } from './use-sounding-step';
import { useWide } from './use-wide';

const LAYOUT_OPTIONS = { endBarline: 'final' } as const;

/**
 * Notenbild der ersten Aufgabe. Es lässt sich schon vor der Antwort anhören, und die Note, die gerade
 * klingt, leuchtet gelb. Auf dem Handy bleibt neben den Noten nur Platz für das Symbol.
 */
export function ListenScore({
  score,
  label,
  audio,
}: {
  readonly score: Score;
  /** Beschreibt das Notenbild für den Screenreader */
  readonly label: string;
  /** Wiedergabe genau dieses Notenbilds */
  readonly audio: ReturnType<typeof useExercisePlayback>;
}) {
  const { t } = useTranslation();
  const { colors } = useUiTheme();
  const wide = useWide();
  const steps = useMemo(() => followSteps(score, EXAMPLE_BPM, LAYOUT_OPTIONS), [score]);
  const onsets = useMemo(() => steps.map((step) => step.atSeconds), [steps]);
  const position = useSoundingStep(onsets, audio.startedAt);
  const icon = audio.playing ? 'stop' : 'speaker';
  const action = t(audio.playing ? 'onboarding.audioStop' : 'onboarding.audioStart');
  const listen = audio.playing
    ? audio.stop
    : () => {
        void audio.play();
      };
  return (
    <Card padding={SPACE.s} style={styles.card}>
      <View style={styles.row}>
        <View style={styles.score}>
          <ScoreFit width={layoutScore(score, LAYOUT_OPTIONS).width + 2}>
            {(staffSpace) => (
              <ScoreImage label={label}>
                <FollowedScore
                  score={score}
                  step={position === null ? undefined : steps[position]}
                  staffSpace={staffSpace}
                  layoutOptions={LAYOUT_OPTIONS}
                />
              </ScoreImage>
            )}
          </ScoreFit>
        </View>
        {wide ? (
          <Button
            variant="secondary"
            size="medium"
            icon={icon}
            label={action}
            onPress={listen}
            style={styles.listen}
          />
        ) : (
          <KeySurface
            role="button"
            aria-label={action}
            onPress={listen}
            face={colors.surface}
            border={colors.surfaceEdge}
            edge={colors.surfaceEdge}
            style={styles.key}
          >
            <Icon name={icon} color={colors.primaryText} />
          </KeySurface>
        )}
      </View>
      {audio.error ? (
        <AppText tone="danger" aria-live="polite" style={styles.error}>
          {t('onboarding.audioError')}
        </AppText>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: SPACE.s },
  row: { flexDirection: 'row', alignItems: 'center', gap: SPACE.s, paddingRight: SPACE.s },
  score: { flex: 1 },
  // Gleich breit bei beiden Aufschriften, damit die Noten daneben stehen bleiben.
  listen: { minWidth: 196 },
  key: {
    width: TOUCH.buttonLarge,
    height: TOUCH.buttonLarge,
    alignItems: 'center',
    justifyContent: 'center',
  },
  error: { paddingHorizontal: SPACE.s, paddingBottom: SPACE.s },
});
