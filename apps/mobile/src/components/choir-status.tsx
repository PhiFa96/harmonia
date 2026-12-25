import { SPACE } from '@harmonia/ui';
import { AppText, Icon, useUiTheme } from '@harmonia/ui/native';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import type { useChoirTrainer } from '@/choir/use-choir-trainer';

const PHASES = {
  idle: null,
  error: null,
  requesting: 'exercise.choirRequesting',
  checking: 'exercise.choirChecking',
  countIn: 'exercise.choirCountIn',
  singing: 'exercise.choirSinging',
  preview: 'exercise.choirPreview',
  done: 'exercise.choirDone',
} as const;

const ERRORS = {
  preview: 'exercise.choirPreviewFailed',
  'no-pitch': 'exercise.choirNoPitchTake',
  timing: 'exercise.choirTimingFailed',
  'no-input': 'exercise.choirNoInput',
  permission: 'tuner.permission',
  interrupted: 'exercise.choirInterrupted',
} as const;
const errorKeys: Readonly<Partial<Record<string, (typeof ERRORS)[keyof typeof ERRORS]>>> = ERRORS;

/** Was gerade passiert, und was beim letzten Versuch nicht geklappt hat */
export function ChoirStatus({
  trainer,
  onStage = false,
}: {
  readonly trainer: Pick<ReturnType<typeof useChoirTrainer>, 'state' | 'error'>;
  readonly onStage?: boolean;
}) {
  const { t } = useTranslation();
  const { colors } = useUiTheme();
  const { state, error } = trainer;
  const key = PHASES[state.phase];
  const color = onStage ? colors.onHero : colors.danger;
  return (
    <>
      <AppText
        variant="title3"
        role="none"
        tone={onStage ? 'onHero' : 'default'}
        aria-live="polite"
        testID="choir-status"
        style={[styles.status, key ? null : styles.none]}
      >
        {key ? t(key, { beat: state.beat || 1, note: state.note + 1 }) : ''}
      </AppText>
      {error ? (
        <View style={styles.error}>
          <Icon name="alert" color={color} size={22} />
          <AppText variant="small" aria-live="polite" style={[styles.errorText, { color }]}>
            {t(errorKeys[error] ?? 'tuner.unavailable')}
          </AppText>
        </View>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  status: { textAlign: 'center' },
  // Bleibt für den Screenreader stehen, nimmt ohne Text aber keinen Platz ein
  none: { height: 0 },
  error: { flexDirection: 'row', gap: SPACE.s },
  errorText: { flex: 1 },
});
