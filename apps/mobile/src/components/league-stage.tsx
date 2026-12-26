import { LEAGUE_LEVELS } from '@harmonia/content';
import { useUiTheme } from '@harmonia/ui/native';
import type { ReactNode } from 'react';

import type { BannerRibbons } from './banner-stage';
import { BAND, BannerStage } from './banner-stage';
import { DynamicMark } from './dynamic-mark';
import { useWide } from './use-wide';

/** Das Band wächst wie ein Crescendo und steigt dabei leicht an. */
const CRESCENDO: BannerRibbons = {
  narrow: {
    gap: 9,
    opacity: 0.34,
    swell: [0.5, 1.4],
    wave: (width) => ({
      axis: 'x',
      center: BAND * 0.6,
      amplitude: BAND * 0.07,
      length: width * 2,
      phase: 1.4,
    }),
  },
  wide: {
    gap: 15,
    opacity: 0.36,
    swell: [0.3, 1.4],
    fade: [0.52, 0.6],
    wave: (width, height) => ({
      axis: 'x',
      center: height * 0.44,
      amplitude: height * 0.05,
      length: width * 1.1,
      phase: 5.1,
    }),
  },
};

export interface LeagueStageProps {
  /** Eigene Liga: ihre Note ist gelb, höhere treten zurück. */
  readonly tier: number;
  /** Lässt nach einem Aufstieg einmal Noten fliegen */
  readonly celebrate?: boolean;
  /** Breite Anordnung; ohne Angabe entscheidet die Fensterbreite. */
  readonly wide?: boolean;
  readonly children: ReactNode;
  readonly action?: ReactNode;
}

/** Kopf der Ligen: Das Notenband wächst wie ein Crescendo von pp bis fff, eine Note je Liga. */
export function LeagueStage({
  tier,
  celebrate = false,
  wide: wideProp,
  children,
  action,
}: LeagueStageProps) {
  const { colors } = useUiTheme();
  const wideWindow = useWide();
  const wide = wideProp ?? wideWindow;
  const gap = wide ? 8 : 6.5;
  return (
    <BannerStage
      wide={wide}
      ribbons={CRESCENDO}
      celebrate={celebrate}
      notes={LEAGUE_LEVELS.map((_, index) => ({
        position: index + 1,
        accent: index === tier,
        faint: index > tier,
      }))}
      marks={LEAGUE_LEVELS.map((level, index) => (
        <DynamicMark
          key={level}
          level={level}
          gap={gap}
          color={index === tier ? colors.accent : colors.onHeroMuted}
          aligned
        />
      ))}
      action={action}
    >
      {children}
    </BannerStage>
  );
}
