import type { RhythmAssessment, RhythmItem } from '@harmonia/exercises';
import { SPACE } from '@harmonia/ui';
import { AppText, Card, Icon, useUiTheme } from '@harmonia/ui/native';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { RhythmTrack } from './rhythm-track';

/** Nach der Wertung: oben die Einsätze aus den Noten, darunter die eigenen Anschläge zur selben Zeit. */
export function RhythmResult({
  item,
  taps,
  assessment,
}: {
  readonly item: RhythmItem;
  readonly taps: readonly number[];
  readonly assessment: RhythmAssessment;
}) {
  const { t } = useTranslation();
  const { colors } = useUiTheme();
  const pulse = item.presentation === 'pulse';
  const extras = [...assessment.extras];
  const tapMarks = taps.map((ms) => {
    const index = extras.indexOf(ms);
    if (index >= 0) extras.splice(index, 1);
    return { ms, color: index >= 0 ? colors.danger : colors.text, hollow: index >= 0 };
  });
  return (
    <Card style={styles.card}>
      <View style={styles.lane}>
        <AppText variant="footnote" tone="muted" aria-hidden style={styles.name}>
          {t(pulse ? 'exercise.rhythmLaneClicks' : 'exercise.rhythmLaneNotes')}
        </AppText>
        <View style={styles.track}>
          <RhythmTrack
            item={item}
            line={colors.borderStrong}
            marks={assessment.targets.map(({ expectedMs, tapMs }) => ({
              ms: expectedMs,
              color: tapMs === undefined ? colors.danger : colors.success,
              hollow: tapMs === undefined,
            }))}
          />
        </View>
      </View>
      <View style={styles.lane}>
        <AppText variant="footnote" tone="muted" aria-hidden style={styles.name}>
          {t('exercise.rhythmLaneTaps')}
        </AppText>
        <View style={styles.track}>
          <RhythmTrack item={item} line={colors.borderStrong} marks={tapMarks} />
        </View>
      </View>
      <View style={styles.rows}>
        {assessment.targets.map(({ offsetMs }, index) => (
          <View key={index} style={styles.row}>
            <Icon
              name={offsetMs === undefined ? 'close' : 'check'}
              size={18}
              strokeWidth={2.8}
              color={offsetMs === undefined ? colors.danger : colors.success}
            />
            <AppText variant="small" style={styles.target}>
              {t(pulse ? 'exercise.pulseTarget' : 'exercise.rhythmTarget', { index: index + 1 })}
            </AppText>
            <AppText variant="footnote" tone={offsetMs === undefined ? 'danger' : 'muted'}>
              {offsetMs === undefined
                ? t('exercise.rhythmMiss')
                : offsetMs === 0
                  ? t('exercise.rhythmExact')
                  : t(offsetMs < 0 ? 'exercise.rhythmEarly' : 'exercise.rhythmLate', {
                      offset: Math.abs(offsetMs),
                    })}
            </AppText>
          </View>
        ))}
      </View>
      {assessment.extras.length ? (
        <AppText variant="small" tone="danger">
          {t('exercise.rhythmExtras', {
            times: assessment.extras.map((ms) => String(ms).replace('-', '−')).join(', '),
          })}
        </AppText>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: SPACE.s },
  lane: { flexDirection: 'row', alignItems: 'center', gap: SPACE.s },
  name: { width: 48 },
  track: { flex: 1 },
  rows: { gap: SPACE.s, paddingTop: SPACE.xs },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: SPACE.s },
  target: { flexGrow: 1 },
});
