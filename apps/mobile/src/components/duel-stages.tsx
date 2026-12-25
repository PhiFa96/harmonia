import { SPACE } from '@harmonia/ui';
import type { IconName } from '@harmonia/ui/native';
import { AppText, Chip, useUiTheme } from '@harmonia/ui/native';
import type { ReactNode, RefObject } from 'react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ViewInstance } from 'react-native';
import { Platform, StyleSheet, View } from 'react-native';

import type { BannerNote } from './banner-stage';
import { BannerStage, BannerTitle } from './banner-stage';
import type { DuelGame } from './duel-hud';
import { VersusBar } from './duel-hud';
import { useServerClock } from './use-server-clock';

/** Die eigene Stimme steigt, … */
const OWN: readonly BannerNote[] = [0, 2, 4, 5, 7].map((position, index, all) => ({
  position,
  at: index / (all.length - 1),
  accent: index === all.length - 1,
}));
/** … die des Gegenübers kommt ihr dazwischen entgegen. */
const RIVAL: readonly BannerNote[] = [8, 6, 3, 1].map((position, index, all) => ({
  position,
  at: (index + 0.5) / all.length,
  faint: true,
}));
export const DUET: readonly BannerNote[] = [...RIVAL, ...OWN];

export const KIND_ICONS: Readonly<Record<DuelGame['kind'], IconName>> = {
  live: 'bolt',
  friend: 'people',
  ghost: 'play',
};

/** So lange (ms) bleibt die gelbe Note beim Warten auf einem Ton. */
const STEP = 600;

/** Noch kein Gegenüber: Nur die eigene Stimme ist da, die gelbe Note wandert durch sie hindurch. */
export function DuelWait({
  title,
  text,
  action,
}: {
  readonly title: string;
  readonly text: string;
  readonly action?: ReactNode;
}) {
  const { reduceMotion } = useUiTheme();
  const [current, setCurrent] = useState(0);
  useEffect(() => {
    if (reduceMotion) return;
    const timer = setInterval(() => {
      setCurrent((index) => (index + 1) % OWN.length);
    }, STEP);
    return () => {
      clearInterval(timer);
    };
  }, [reduceMotion]);
  return (
    <BannerStage
      notes={OWN.map((note, index) => ({ ...note, accent: index === current }))}
      action={action}
    >
      <BannerTitle live>{title}</BannerTitle>
      <AppText tone="onHeroMuted">{text}</AppText>
    </BannerStage>
  );
}

/** Der Server lässt beiden Seiten acht Sekunden, bevor die Zeit läuft. */
const COUNT_IN = 8;

/** Einzähler vor dem Start: jede Sekunde eine Note, die gelbe ist gerade dran. */
export function DuelCountdown({ game }: { readonly game: DuelGame }) {
  const { t } = useTranslation();
  const now = useServerClock(game.serverNow, true);
  const seconds = Math.max(1, Math.ceil((game.startsAt - now) / 1000));
  const current = COUNT_IN - seconds;
  return (
    <BannerStage
      wide={false}
      notes={Array.from({ length: COUNT_IN }, (_, index) => ({
        position: index,
        accent: index === current,
        faint: index > current,
      }))}
    >
      <BannerTitle>{t('duel.startIn', { count: seconds })}</BannerTitle>
      <AppText tone="onHeroMuted">
        {[
          ...(game.kind === 'live'
            ? [t('duel.starting')]
            : [
                t(game.kind === 'ghost' ? 'duel.ghostDisclosure' : 'duel.friendDisclosure'),
                t('duel.unrated'),
              ]),
        ].join(' ')}
      </AppText>
    </BannerStage>
  );
}

/** Nach dem dritten Fehler: Die eigenen Punkte stehen, das Gegenüber darf bis zum Ende weiterspielen. */
export function DuelOut() {
  const { t } = useTranslation();
  return (
    <BannerStage wide={false} notes={DUET}>
      <BannerTitle live>{t('duel.outTitle')}</BannerTitle>
      <AppText tone="onHeroMuted">{t('duel.outText')}</AppText>
    </BannerStage>
  );
}

/** Ergebnis eines beendeten Duells */
export function DuelResult({
  game,
  justPlayed,
  titleRef,
  action,
}: {
  readonly game: DuelGame;
  /** Es wurde eben gerade gespielt. */
  readonly justPlayed: boolean;
  /** Ziel für den Fokus nach dem Wechsel auf das Ergebnis */
  readonly titleRef: RefObject<ViewInstance | null>;
  readonly action: ReactNode;
}) {
  const { t } = useTranslation();
  const won = game.outcome === 'win';
  const own = game.own.score;
  const rival = game.ghostScore ?? game.rival.score;
  return (
    <BannerStage
      notes={won ? OWN : DUET}
      {...(won ? { medal: 'trophy' as const } : {})}
      celebrate={justPlayed && won}
      action={action}
    >
      <View style={styles.chips}>
        <Chip tone="hero" icon={KIND_ICONS[game.kind]} label={t(`duel.kind_${game.kind}`)} />
        {justPlayed ? null : <Chip tone="hero" icon="calendar" label={t('duel.lastResult')} />}
      </View>
      <View ref={titleRef} {...(Platform.OS === 'web' ? { tabIndex: -1 } : {})}>
        <BannerTitle>{t(`duel.outcome_${game.outcome ?? 'draw'}`)}</BannerTitle>
      </View>
      <AppText tone="onHeroMuted">{t('duel.scores', { own, rival })}</AppText>
      <View style={styles.versus}>
        <VersusBar own={own} rival={rival} on="hero" />
      </View>
    </BannerStage>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.s, paddingBottom: SPACE.s },
  versus: { paddingTop: SPACE.s },
});
