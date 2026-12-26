import { AppText } from '@harmonia/ui/native';
import type { ReactNode } from 'react';

import type { BannerNote } from './banner-stage';
import { BannerStage, BannerTitle } from './banner-stage';

/** Die Melodie bricht ab; die gelbe Note führt zurück. */
const NOTES: readonly BannerNote[] = [
  { position: 2, accent: true },
  { position: 4, faint: true },
  { position: 3, faint: true },
  { position: 5, faint: true },
];

export interface StopStageProps {
  readonly title: string;
  readonly text: string;
  /** Liest den Text sofort vor, z. B. warum eine Lektion gesperrt ist */
  readonly alert?: boolean;
  /** Weg zurück, ein Knopf mit `variant="hero"` */
  readonly action: ReactNode;
}

/** Hier geht es nicht weiter, z. B. bei einer gesperrten Lektion oder einem veralteten Link. */
export function StopStage({ title, text, alert = false, action }: StopStageProps) {
  return (
    <BannerStage notes={NOTES} wide={false} action={action}>
      <BannerTitle>{title}</BannerTitle>
      <AppText role={alert ? 'alert' : undefined} tone="onHeroMuted">
        {text}
      </AppText>
    </BannerStage>
  );
}
