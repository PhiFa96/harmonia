import { AppText, Button } from '@harmonia/ui/native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';

import type { BannerStageProps } from './banner-stage';
import { BannerStage, BannerTitle } from './banner-stage';

export interface AccountStageProps extends Pick<BannerStageProps, 'notes' | 'ribbons' | 'marks'> {
  readonly title: string;
  /** Wofür das Konto gebraucht wird */
  readonly text: string;
}

/** Bühne für Gäste auf Seiten, die ein Konto brauchen: Motiv der Seite und der Weg zum Konto. */
export function AccountStage({ title, text, ...stage }: AccountStageProps) {
  const { t } = useTranslation();
  return (
    <BannerStage
      {...stage}
      action={
        <Button
          variant="hero"
          label={t('rush.account')}
          onPress={() => {
            router.push('/account');
          }}
        />
      }
    >
      <BannerTitle>{title}</BannerTitle>
      <AppText tone="onHeroMuted">{text}</AppText>
    </BannerStage>
  );
}
