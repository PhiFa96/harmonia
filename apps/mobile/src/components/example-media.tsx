import { rhythmBeatCount } from '@harmonia/exercises';
import type { RhythmItem } from '@harmonia/exercises';
import type { TextLocale } from '@harmonia/i18n';
import {
  followSteps,
  keyboardMidi,
  layoutGrandStaff,
  layoutScore,
  soundingPitches,
  usesGrandStaffImage,
} from '@harmonia/notation';
import { GrandStaffView } from '@harmonia/notation/native';
import { SPACE } from '@harmonia/ui';
import { AppText, Button, useUiTheme } from '@harmonia/ui/native';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { EXAMPLE_BPM } from '@/exercises/play-example';
import { useMusicLocale } from '@/i18n';
import { FollowedScore } from './followed-score';
import { KeyboardExample } from './keyboard-example';
import { PulseExample } from './pulse-example';
import { ScoreFit } from './score-fit';
import type { useExample } from './use-example';
import { useSoundingStep } from './use-sounding-step';

/** Gleichzeitige Töne mehrerer Systeme stehen genau untereinander. */
const LAYOUT_OPTIONS = { endBarline: 'final', alignStaves: true } as const;

/** Beginn jeder Zählzeit in Sekunden nach der zweiten Eins; die erste Zählgruppe liegt davor. */
const pulseOnsets = (item: RhythmItem) => {
  const count = rhythmBeatCount(item);
  return Array.from({ length: 2 * count }, (_, beat) => ((beat - count) * 60) / item.bpm);
};

/** Ein Lernbeispiel zum Ansehen und Anhören. Gelb zeigt beim Abspielen, was gerade klingt. */
export function ExampleMedia({
  example: { source, score, pulse, audio },
  caption,
  locale: sourceLocale,
}: {
  readonly example: ReturnType<typeof useExample>;
  /** Beschreibt das große Lernbild mit zwei Systemen */
  readonly caption: string;
  /** Sprache und Tonnamen; Standard sind die Einstellungen */
  readonly locale?: TextLocale;
}) {
  const { t } = useTranslation();
  const { colors } = useUiTheme();
  const settings = useMusicLocale();
  const locale = sourceLocale ?? settings;
  const keyboard = source.keyboard;
  const grand = usesGrandStaffImage(score, source.staffPresentation, Boolean(keyboard));
  const steps = useMemo(
    () => (pulse ? [] : followSteps(score, EXAMPLE_BPM, LAYOUT_OPTIONS)),
    [pulse, score],
  );
  const onsets = useMemo(
    () => (pulse ? pulseOnsets(pulse) : steps.map((step) => step.atSeconds)),
    [pulse, steps],
  );
  const position = useSoundingStep(onsets, audio.startedAt);
  const step = position === null ? undefined : steps[position];
  const sounding = useMemo(
    () =>
      new Set(
        step ? soundingPitches(score, EXAMPLE_BPM, step.atSeconds).map((p) => keyboardMidi(p)) : [],
      ),
    [score, step],
  );
  return (
    <>
      {keyboard ? (
        <KeyboardExample
          key={`keyboard:${source.score}`}
          score={score}
          range={keyboard}
          showOctaves={keyboard.showOctaves ?? false}
          locale={locale}
          sounding={sounding}
        />
      ) : null}
      {pulse ? (
        <PulseExample
          item={pulse}
          beat={position === null ? null : position % rhythmBeatCount(pulse)}
        />
      ) : (
        <ScoreFit
          key={`score:${source.score}`}
          testID="lesson-example-scroll"
          width={(grand ? layoutGrandStaff(score) : layoutScore(score, LAYOUT_OPTIONS)).width + 2}
          min={9}
          hint={t('lesson.scrollExample')}
          focus={step?.x1}
        >
          {(staffSpace) =>
            grand ? (
              <View accessible role="img" aria-label={caption}>
                <GrandStaffView score={score} staffSpace={staffSpace} color={colors.text} />
              </View>
            ) : (
              <FollowedScore
                score={score}
                step={step}
                staffSpace={staffSpace}
                layoutOptions={LAYOUT_OPTIONS}
                locale={locale}
              />
            )
          }
        </ScoreFit>
      )}
      <View style={styles.listen}>
        <Button
          variant="secondary"
          size="medium"
          icon={audio.playing ? 'stop' : 'speaker'}
          label={t(audio.playing ? 'exercise.stop' : 'lesson.example')}
          onPress={
            audio.playing
              ? audio.stop
              : () => {
                  void audio.play();
                }
          }
        />
        <AppText variant="footnote" tone="muted" style={styles.tempo}>
          {t(pulse ? 'lesson.pulseExampleTempo' : 'lesson.exampleTempo', {
            bpm: pulse?.bpm ?? EXAMPLE_BPM,
          })}
        </AppText>
      </View>
      {audio.error ? (
        <AppText tone="danger" aria-live="polite">
          {t('exercise.audioError')}
        </AppText>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  listen: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: SPACE.m },
  tempo: { flexShrink: 1 },
});
