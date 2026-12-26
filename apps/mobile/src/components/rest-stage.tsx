import { AppText } from '@harmonia/ui/native';
import type { ReactNode } from 'react';

import { BannerStage, BannerTitle } from './banner-stage';

const POSITIONS = [2, 4, 3, 5, 4] as const;

export interface RestStageProps {
  readonly title: string;
  readonly text: string;
  /** Geschaffter Anteil des Durchgangs, 0 bis 1 */
  readonly progress: number;
  /** Hauptaktion, ein Knopf mit `variant="hero"` */
  readonly action: ReactNode;
}

/** Unterbrochener Durchgang: Die weißen Noten sind geschafft, bei der gelben geht es weiter. */
export function RestStage({ title, text, progress, action }: RestStageProps) {
  const here = Math.min(POSITIONS.length - 1, Math.floor(progress * POSITIONS.length));
  return (
    <BannerStage
      wide={false}
      notes={POSITIONS.map((position, index) => ({
        position,
        accent: index === here,
        faint: index > here,
      }))}
      action={action}
    >
      <BannerTitle>{title}</BannerTitle>
      <AppText tone="onHeroMuted">{text}</AppText>
    </BannerStage>
  );
}
