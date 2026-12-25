import type { RushView } from '@harmonia/content';
import { formatNumber } from '@harmonia/i18n';
import { SPACE } from '@harmonia/ui';
import { Icon, ProgressBar, useUiTheme } from '@harmonia/ui/native';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { useLocale } from '@/i18n';
import { GameClock, HudRow, LiveText, Lives, ScoreCount, URGENT, clockText } from './game-hud';
import { useServerClock } from './use-server-clock';

export interface RushHudProps {
  readonly run: RushView;
  /** Meldet das Ende der Zeit; fehlt, solange noch eine Antwort unterwegs ist. */
  readonly onExpire?: (() => void) | undefined;
}

/** Spielstand eines Laufs: Uhr, Punkte und die Noten für die drei Fehler, darunter die Restzeit. */
export function RushHud({ run, onExpire }: RushHudProps) {
  const { t } = useTranslation();
  const { colors } = useUiTheme();
  const locale = useLocale();
  const { deadline, mistakes, startedAt } = run;
  const now = useServerClock(run.serverNow, run.state === 'active');
  const over = deadline !== null && now >= deadline;
  useEffect(() => {
    if (over) onExpire?.();
  }, [onExpire, over]);
  const seconds = deadline === null ? null : Math.max(0, Math.ceil((deadline - now) / 1000));
  const score = formatNumber(run.score, locale);
  return (
    <View style={styles.hud}>
      <HudRow
        left={
          seconds === null ? (
            <Icon name="infinity" size={26} color={colors.textMuted} />
          ) : (
            <GameClock
              seconds={seconds}
              label={t('rush.time', { time: clockText(seconds) })}
              testID="rush-clock"
            />
          )
        }
        center={<ScoreCount score={run.score} text={t('rush.points', { score })} />}
        right={<Lives used={mistakes} />}
      />
      <LiveText>{t('rush.score', { score, mistakes })}</LiveText>
      {seconds === null || deadline === null ? null : (
        <View aria-hidden>
          <ProgressBar
            value={(seconds * 1000) / (deadline - startedAt)}
            tone={seconds <= URGENT ? 'danger' : 'primary'}
            label={t('rush.time', { time: clockText(seconds) })}
            style={styles.time}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  hud: { gap: SPACE.m },
  time: { height: 8 },
});
