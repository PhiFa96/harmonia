import type { Wave } from '@harmonia/ui';
import { LAYOUT, RADIUS, SPACE } from '@harmonia/ui';
import type { IconName, RibbonNote } from '@harmonia/ui/native';
import { AppText, Icon, StagePanel, useUiTheme } from '@harmonia/ui/native';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { useWide } from './use-wide';

/** Höhe des Notenbands über dem Text auf schmalen Bühnen (pt) */
const BAND = 76;
/** Notenband der Bühne: schmal über dem Text, breit rechts daneben */
const RIBBONS = {
  narrow: {
    gap: 9,
    opacity: 0.3,
    wave: (width: number): Wave => ({
      axis: 'x',
      center: BAND * 0.68,
      amplitude: BAND * 0.12,
      length: width * 0.9,
      phase: 2.6,
    }),
  },
  wide: {
    gap: 13,
    opacity: 0.34,
    wave: (width: number, height: number): Wave => ({
      axis: 'x',
      center: height * 0.54,
      amplitude: height * 0.11,
      length: width * 0.52,
      phase: 1.2,
    }),
    fade: [0.44, 0.64],
  },
} as const;
/** Bereich der Bühne, über den sich die Noten verteilen; mit Medaille endet er vor ihr. */
const SPREAD = { narrow: [0.1, 0.9], wide: [0.6, 0.95] } as const;
const SPREAD_TO_MEDAL = { narrow: [0.1, 0.62], wide: [0.6, 0.81] } as const;
/** Durchmesser der Medaille (pt) */
const MEDAL = { narrow: 60, wide: 92 } as const;

export interface BannerStageProps {
  /** Noten auf dem Band, gleichmäßig verteilt; die gelbe zeigt, wo es weitergeht. */
  readonly notes: readonly Omit<RibbonNote, 'at'>[];
  /** Überschrift und Text */
  readonly children: ReactNode;
  /** Hauptaktion, ein Knopf mit `variant="hero"` */
  readonly action?: ReactNode;
  /** Gelbe Scheibe mit Symbol, auf die das Band zuläuft, z. B. die Krone für Premium */
  readonly medal?: IconName;
  /** Lässt beim Erscheinen einmal Noten fliegen */
  readonly celebrate?: boolean;
  /** Text links, Noten rechts. Standard: auf breiten Bildschirmen */
  readonly wide?: boolean;
}

/** Violette Bühne oben auf einer Seite: Noten auf einem Band, dazu Überschrift, Text und Knopf. */
export function BannerStage({
  notes,
  children,
  action,
  medal,
  celebrate = false,
  wide,
}: BannerStageProps) {
  const roomy = useWide();
  const { colors } = useUiTheme();
  const layout = (wide ?? roomy) ? 'wide' : 'narrow';
  const [from, to] = (medal ? SPREAD_TO_MEDAL : SPREAD)[layout];
  return (
    <StagePanel
      celebrate={celebrate}
      ribbon={{
        ...RIBBONS[layout],
        notes: notes.map((note, index) => ({
          ...note,
          at: from + ((to - from) * index) / Math.max(1, notes.length - 1),
        })),
      }}
      style={[styles.stage, layout === 'wide' ? styles.stageWide : styles.stageNarrow]}
    >
      {medal ? (
        <View
          aria-hidden
          style={[
            styles.medal,
            layout === 'wide' ? styles.medalWide : styles.medalNarrow,
            { backgroundColor: colors.accent },
          ]}
        >
          <Icon name={medal} size={MEDAL[layout] / 2} color={colors.onAccent} filled />
        </View>
      ) : null}
      <View style={[styles.texts, layout === 'wide' ? styles.textsWide : null]}>{children}</View>
      {action === undefined ? null : (
        <View style={layout === 'wide' ? styles.actionWide : null}>{action}</View>
      )}
    </StagePanel>
  );
}

/** Überschrift der Bühne; auf breiten Bildschirmen eine Stufe größer. `live` liest Änderungen vor. */
export function BannerTitle({
  children,
  live = false,
}: {
  readonly children: string;
  readonly live?: boolean;
}) {
  return (
    <AppText
      variant={useWide() ? 'display' : 'title1'}
      tone="onHero"
      {...(live ? { 'aria-live': 'polite' as const } : {})}
    >
      {children}
    </AppText>
  );
}

const styles = StyleSheet.create({
  stage: { borderRadius: RADIUS.sheet, gap: SPACE.xl },
  stageNarrow: { padding: SPACE.xl, paddingTop: SPACE.xl + BAND },
  stageWide: { padding: SPACE.xxl },
  texts: { gap: SPACE.xs },
  textsWide: { maxWidth: LAYOUT.maxContentWidth * 0.8 },
  actionWide: { alignSelf: 'flex-start', minWidth: 240 },
  medal: {
    position: 'absolute',
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  medalNarrow: {
    width: MEDAL.narrow,
    height: MEDAL.narrow,
    top: SPACE.l,
    right: SPACE.xl,
  },
  medalWide: {
    width: MEDAL.wide,
    height: MEDAL.wide,
    top: '50%',
    marginTop: -MEDAL.wide / 2,
    right: SPACE.xxl + SPACE.l,
  },
});
