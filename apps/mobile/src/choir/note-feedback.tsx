import type { ChoirNoteAssessment } from '@harmonia/exercises';
import { CHOIR_PROFILE } from '@harmonia/exercises';
import { FONT_FAMILIES, RADIUS, SPACE } from '@harmonia/ui';
import { AppText, Card, Icon, MusicText, useUiTheme } from '@harmonia/ui/native';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

interface Props {
  readonly note: ChoirNoteAssessment;
  readonly pitch: string;
}

const SYMBOLS = { missing: '—', 'in-tune': '✓', low: '↓', high: '↑' } as const;

/**
 * Eine gesungene Note über ihre Dauer: zwölf Zeitfenster aus der Wertung, zu hohe stehen über dem Zielton,
 * zu tiefe darunter. Es wird keine Aufnahme aufbewahrt oder abgespielt.
 */
export function ChoirNoteFeedback({ note, pitch }: Props) {
  const { t } = useTranslation();
  const { colors } = useUiTheme();
  const labels = {
    missing: t('exercise.choirWindowMissingStatus'),
    'in-tune': t('exercise.choirWindowInTune'),
    low: t('exercise.choirWindowLow'),
    high: t('exercise.choirWindowHigh'),
  };
  const looks = {
    missing: { color: colors.textMuted, alignSelf: 'center' },
    'in-tune': {
      color: colors.success,
      backgroundColor: colors.successSoft,
      alignSelf: 'center',
    },
    low: { color: colors.danger, backgroundColor: colors.dangerSoft, alignSelf: 'flex-end' },
    high: { color: colors.danger, backgroundColor: colors.dangerSoft, alignSelf: 'flex-start' },
  } as const;
  const verdict = note.passed ? colors.success : colors.danger;
  return (
    <Card style={styles.card}>
      <View style={styles.head}>
        <MusicText variant="title3" style={styles.title}>
          {t('exercise.choirNote', {
            note: note.index + 1,
            bar: Math.floor(note.index / 2) + 1,
            pitch,
          })}
        </MusicText>
        <View style={styles.verdict}>
          <Icon name={note.passed ? 'check' : 'close'} size={18} strokeWidth={3} color={verdict} />
          <AppText variant="small" style={[styles.bold, { color: verdict }]}>
            {t(
              note.passed
                ? 'exercise.choirPass'
                : note.detectedWindows < CHOIR_PROFILE.minimumDetectedWindows
                  ? 'exercise.choirMissing'
                  : 'exercise.choirMiss',
            )}
          </AppText>
        </View>
      </View>
      <View testID={`choir-windows-${String(note.index)}`} style={styles.windows}>
        <View style={[styles.target, { backgroundColor: colors.sunken }]} />
        {note.windows.map((window) => (
          <AppText
            key={window.index}
            variant="small"
            accessibilityRole="image"
            testID={`choir-window-${String(note.index)}-${String(window.index)}`}
            accessibilityLabel={
              window.deviation === null
                ? t('exercise.choirWindowMissing', {
                    note: note.index + 1,
                    window: window.index + 1,
                  })
                : t('exercise.choirWindowObserved', {
                    note: note.index + 1,
                    window: window.index + 1,
                    status: labels[window.status],
                    cents: window.deviation,
                  })
            }
            style={[styles.window, looks[window.status]]}
          >
            {SYMBOLS[window.status]}
          </AppText>
        ))}
      </View>
      <AppText variant="small">
        {note.deviation === null
          ? t('exercise.choirNoPitch')
          : t('exercise.choirDeviation', {
              cents: note.deviation,
              coverage: Math.round(note.coverage * 100),
            })}
      </AppText>
      <AppText variant="footnote" tone="muted" testID={`choir-window-counts-${String(note.index)}`}>
        {note.detectedWindows === 0
          ? t('exercise.choirNoWindows')
          : t('exercise.choirWindowCounts', {
              detected: note.detectedWindows,
              matching: note.matchingWindows,
            })}
      </AppText>
    </Card>
  );
}

const WINDOW = 22;
const styles = StyleSheet.create({
  card: { gap: SPACE.s },
  head: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    columnGap: SPACE.m,
  },
  title: { flexShrink: 1 },
  verdict: { flexDirection: 'row', alignItems: 'center', gap: SPACE.xs },
  bold: { fontFamily: FONT_FAMILIES.bold },
  windows: { flexDirection: 'row', height: 2 * WINDOW + SPACE.m, gap: 2 },
  // Der helle Streifen in der Mitte ist der Zielton.
  target: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: WINDOW / 2 + SPACE.m / 2,
    height: WINDOW,
    borderRadius: RADIUS.mark,
  },
  window: {
    flex: 1,
    height: WINDOW,
    lineHeight: WINDOW,
    textAlign: 'center',
    borderRadius: 4,
    overflow: 'hidden',
  },
});
