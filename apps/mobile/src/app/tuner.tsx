import { formatPitch } from '@harmonia/exercises';
import { keyboardPitch, parseScore } from '@harmonia/notation';
import { SPACE } from '@harmonia/ui';
import { AppText, Button } from '@harmonia/ui/native';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { DetailRow } from '@/components/detail-row';
import { KeyboardExample } from '@/components/keyboard-example';
import { ProblemCard } from '@/components/problem-card';
import { releaseRoute } from '@/components/release-route';
import { Section } from '@/components/section';
import { SideColumn } from '@/components/side-column';
import { StartDock } from '@/components/start-dock';
import { SubPage } from '@/components/sub-page';
import { REFERENCE_MIDI, TunerStage } from '@/components/tuner-stage';
import { useExercisePlayback } from '@/components/use-exercise-playback';
import { useTuner } from '@/components/use-tuner';
import { useWide } from '@/components/use-wide';
import type { MicrophoneErrorReason } from '@/microphone/types';
import { useSettings } from '@/state/settings';

const REFERENCE = noteScore(REFERENCE_MIDI);
const PROBLEMS = {
  permission: 'tuner.permission',
  interrupted: 'tuner.interrupted',
  unavailable: 'tuner.unavailable',
  'no-input': 'tuner.unavailable',
} as const satisfies Readonly<Record<MicrophoneErrorReason, string>>;

function noteScore(midi: number) {
  return parseScore(`treble | 4/4 | ${formatPitch(keyboardPitch(midi))}/1`);
}

function TunerScreen() {
  const { t } = useTranslation();
  const wide = useWide();
  const referenceHz = useSettings((s) => s.referenceHz);
  const { phase, error, reading, tone, start, stop } = useTuner();
  const reference = useExercisePlayback(REFERENCE);
  const midi = tone?.midi ?? REFERENCE_MIDI;
  // Eine Oktave von C bis H mit dem Ton darin; so liegen die Tasten beim Singen ruhig.
  const octave = midi - (midi % 12);
  const keyboard = useMemo(
    () => ({ score: noteScore(midi), range: { first: octave, last: octave + 11 } }),
    [midi, octave],
  );
  const running = phase === 'requesting' || phase === 'listening';
  const details = (
    <>
      <Section title={t('tuner.keyboard')}>
        <KeyboardExample {...keyboard} showOctaves caption={null} />
      </Section>
      <Section title={t('tuner.reference', { hz: referenceHz })}>
        <AppText tone="muted">{t('tuner.referenceText')}</AppText>
        <Button
          size="medium"
          variant="secondary"
          icon={reference.playing ? 'stop' : 'speaker'}
          label={t(reference.playing ? 'exercise.stop' : 'tuner.referencePlay')}
          onPress={() => {
            if (reference.playing) {
              reference.stop();
              return;
            }
            // Das Stimmgerät soll nicht die App messen.
            if (running) stop();
            void reference.play();
          }}
        />
        {reference.error ? <AppText role="alert">{t('exercise.audioError')}</AppText> : null}
      </Section>
      <View style={styles.rows}>
        <DetailRow icon="interval" text={t('tuner.centsInfo')} />
        <DetailRow icon="lock" text={t('tuner.privacy')} />
      </View>
    </>
  );
  return (
    <SubPage title={t('tuner.title')} intro={t('tuner.intro')} spread>
      <View style={wide ? styles.wide : styles.narrow}>
        <View style={wide ? styles.main : styles.narrow}>
          {error ? <ProblemCard text={t(PROBLEMS[error])} /> : null}
          <TunerStage phase={phase} reading={reading} tone={tone} />
        </View>
        {wide ? <SideColumn>{details}</SideColumn> : details}
      </View>
      <StartDock
        note={t('tuner.dockNote')}
        action={
          running
            ? { variant: 'secondary', icon: 'stop', label: t('tuner.stop'), onPress: stop }
            : {
                icon: 'microphone',
                label: t('tuner.start'),
                onPress: () => {
                  reference.stop();
                  void start();
                },
              }
        }
      />
    </SubPage>
  );
}

const styles = StyleSheet.create({
  narrow: { gap: SPACE.xl },
  wide: { flexDirection: 'row', alignItems: 'flex-start', gap: SPACE.xl },
  main: { flex: 1, gap: SPACE.l },
  rows: { gap: SPACE.l },
});

export default releaseRoute('microphone', TunerScreen);
