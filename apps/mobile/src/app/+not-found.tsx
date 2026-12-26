import type { RibbonNote } from '@harmonia/ui/native';
import { AppText, Button } from '@harmonia/ui/native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { BannerStage, BannerTitle } from '@/components/banner-stage';
import { Page } from '@/components/page';

/** Die Melodie bricht ab; die gelbe Note führt zurück. */
const NOTES: readonly Omit<RibbonNote, 'at'>[] = [
  { position: 2, accent: true },
  { position: 4, faint: true },
  { position: 3, faint: true },
  { position: 5, faint: true },
];

export default function NotFoundScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  return (
    <Page title={t('quality.notFound')} titleHidden>
      <BannerStage
        notes={NOTES}
        wide={false}
        action={
          <Button
            variant="hero"
            label={t('quality.home')}
            onPress={() => {
              router.replace('/');
            }}
          />
        }
      >
        <BannerTitle>{t('quality.notFound')}</BannerTitle>
        <AppText tone="onHeroMuted">{t('quality.notFoundBody')}</AppText>
      </BannerStage>
    </Page>
  );
}
