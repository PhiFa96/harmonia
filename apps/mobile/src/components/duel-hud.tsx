import type { DuelView } from '@harmonia/content';
import { formatNumber } from '@harmonia/i18n';
import { RADIUS, SPACE } from '@harmonia/ui';
import { AppText, moveTo, useUiTheme } from '@harmonia/ui/native';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';

import { useLocale } from '@/i18n';
import { GameClock, HudRow, LIVES, LiveText, Lives, ScoreCount, clockText } from './game-hud';
import { useServerClock } from './use-server-clock';

export type DuelGame = Extract<DuelView, { readonly phase: 'game' }>;

export type DuelPhase = 'countdown' | 'running' | 'over';

/** Abschnitt des Duells. Er wechselt nur zweimal, deshalb zeichnet die Uhr nicht die ganze Seite neu. */
export function useDuelPhase(game: DuelGame | null): DuelPhase {
  const { startsAt, deadline, serverNow } = game ?? { startsAt: 0, deadline: 0, serverNow: 0 };
  const [reached, setReached] = useState(serverNow);
  useEffect(() => {
    const start = performance.now();
    let timer: ReturnType<typeof setTimeout> | undefined;
    const step = () => {
      const now = serverNow + performance.now() - start;
      setReached(now);
      const next = [startsAt, deadline].find((at) => at > now);
      if (next !== undefined) timer = setTimeout(step, next - now);
    };
    step();
    return () => {
      clearTimeout(timer);
    };
  }, [deadline, serverNow, startsAt]);
  const now = Math.max(reached, serverNow);
  return now < startsAt ? 'countdown' : now < deadline ? 'running' : 'over';
}

/** Kleinster Anteil im Balken, damit auch ohne Punkte beide Seiten zu sehen sind */
const MIN_SHARE = 0.06;

/** Wer vorn liegt: links der eigene Anteil an allen Punkten, rechts der des Gegenübers */
export function VersusBar({
  own,
  rival,
  on = 'page',
}: {
  readonly own: number;
  readonly rival: number;
  readonly on?: 'page' | 'hero';
}) {
  const { colors, reduceMotion } = useUiTheme();
  const target =
    own + rival === 0 ? 0.5 : Math.min(1 - MIN_SHARE, Math.max(MIN_SHARE, own / (own + rival)));
  const share = useSharedValue(target);
  useEffect(() => {
    share.value = moveTo(target, 'gentle', reduceMotion);
  }, [reduceMotion, share, target]);
  const ownWidth = useAnimatedStyle(() => ({
    width: `${String(share.value * 100)}%` as `${number}%`,
  }));
  return (
    <View aria-hidden style={styles.versus}>
      <Animated.View
        style={[
          styles.part,
          { backgroundColor: on === 'hero' ? colors.accent : colors.primary },
          ownWidth,
        ]}
      />
      <View
        style={[
          styles.part,
          styles.rest,
          { backgroundColor: on === 'hero' ? colors.onHeroMuted : colors.borderStrong },
        ]}
      />
    </View>
  );
}

/** Spielstand eines Duells: beide Punktestände, dazwischen die Uhr, darunter, wer vorn liegt. */
export function DuelHud({ game }: { readonly game: DuelGame }) {
  const { t } = useTranslation();
  const now = useServerClock(game.serverNow, game.state === 'active');
  const seconds = Math.max(0, Math.ceil((game.deadline - Math.max(now, game.startsAt)) / 1000));
  const own = game.own.score;
  const rival = game.rival.score;
  const mistakes = t('duel.mistakes', { mistakes: game.own.mistakes, limit: LIVES });
  return (
    <View style={styles.hud}>
      <HudRow
        left={<Side name={t('duel.you')} score={own} mistakes={game.own.mistakes} />}
        center={
          <GameClock
            seconds={seconds}
            label={t('duel.time', { time: clockText(seconds) })}
            testID="duel-clock"
          />
        }
        right={
          <Side name={t(game.kind === 'ghost' ? 'duel.ghost' : 'duel.rival')} score={rival} end />
        }
      />
      <VersusBar own={own} rival={rival} />
      <LiveText>{`${t('duel.scores', { own, rival })} · ${mistakes}`}</LiveText>
    </View>
  );
}

function Side({
  name,
  score,
  mistakes,
  end = false,
}: {
  readonly name: string;
  readonly score: number;
  /** Eigene Fehler; die des Gegenübers sind nicht bekannt. */
  readonly mistakes?: number;
  readonly end?: boolean;
}) {
  const locale = useLocale();
  return (
    <View aria-hidden style={end ? styles.end : null}>
      <View style={styles.name}>
        <AppText variant="small" tone="muted">
          {name}
        </AppText>
        {mistakes === undefined ? null : <Lives used={mistakes} gap={5} />}
      </View>
      <ScoreCount score={score} text={formatNumber(score, locale)} gainBefore={end} />
    </View>
  );
}

const styles = StyleSheet.create({
  hud: { gap: SPACE.s },
  end: { alignItems: 'flex-end' },
  name: { flexDirection: 'row', alignItems: 'center', gap: SPACE.s },
  versus: { flexDirection: 'row', gap: 3, height: 8 },
  part: { height: '100%', borderRadius: RADIUS.full },
  rest: { flex: 1 },
});
