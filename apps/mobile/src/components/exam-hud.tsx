import { SPACE } from '@harmonia/ui';
import { Chip } from '@harmonia/ui/native';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { GameClock, HudRow, TimeBar, clockText } from './game-hud';

/** Bei diesen Restzeiten (Sekunden) steht kurz eine Warnung neben der Uhr. */
const WARNINGS = [
  { from: 300, key: 'exam.timeWarning_5' },
  { from: 60, key: 'exam.timeWarning_1' },
] as const;
/** So lange (Sekunden), bevor sie der weiterlaufenden Uhr widerspricht */
const WARNING_TIME = 20;

/** Uhr der Prüfung mit den Warnungen kurz vor Schluss, darunter die Restzeit als Balken */
export function ExamHud({
  remaining,
  total,
}: {
  /** Restzeit in Millisekunden */
  readonly remaining: number;
  /** Dauer der ganzen Prüfung in Millisekunden */
  readonly total: number;
}) {
  const { t } = useTranslation();
  const seconds = Math.ceil(Math.max(0, remaining) / 1000);
  const warning = WARNINGS.find(({ from }) => seconds <= from && seconds > from - WARNING_TIME);
  const label = t('exam.remaining', { time: clockText(seconds) });
  return (
    <View style={styles.hud}>
      <HudRow
        left={<GameClock seconds={seconds} label={label} testID="exam-clock" />}
        right={
          // Der Bereich steht schon vor der Warnung da, sonst liest der Screenreader sie nicht vor.
          <View role="status" aria-live="polite">
            {warning ? <Chip tone="accent" label={t(warning.key)} /> : null}
          </View>
        }
      />
      <TimeBar seconds={seconds} total={total / 1000} label={label} />
    </View>
  );
}

const styles = StyleSheet.create({ hud: { gap: SPACE.m } });
