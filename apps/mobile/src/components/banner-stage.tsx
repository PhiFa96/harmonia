import type { Wave } from '@harmonia/ui';
import { LAYOUT, RADIUS, SPACE } from '@harmonia/ui';
import type { RibbonNote } from '@harmonia/ui/native';
import { AppText, StagePanel } from '@harmonia/ui/native';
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
/** Bereich der Bühne, über den sich die Noten verteilen */
const SPREAD = { narrow: [0.1, 0.9], wide: [0.6, 0.95] } as const;

export interface BannerStageProps {
  /** Noten auf dem Band, gleichmäßig verteilt; die gelbe zeigt, wo es weitergeht. */
  readonly notes: readonly Omit<RibbonNote, 'at'>[];
  /** Überschrift und Text */
  readonly children: ReactNode;
  /** Hauptaktion, ein Knopf mit `variant="hero"` */
  readonly action?: ReactNode;
  /** Text links, Noten rechts. Standard: auf breiten Bildschirmen */
  readonly wide?: boolean;
}

/** Violette Bühne oben auf einer Seite: Noten auf einem Band, dazu Überschrift, Text und Knopf. */
export function BannerStage({ notes, children, action, wide }: BannerStageProps) {
  const roomy = useWide();
  const layout = (wide ?? roomy) ? 'wide' : 'narrow';
  const [from, to] = SPREAD[layout];
  return (
    <StagePanel
      ribbon={{
        ...RIBBONS[layout],
        notes: notes.map((note, index) => ({
          ...note,
          at: from + ((to - from) * index) / Math.max(1, notes.length - 1),
        })),
      }}
      style={[styles.stage, layout === 'wide' ? styles.stageWide : styles.stageNarrow]}
    >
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
});
