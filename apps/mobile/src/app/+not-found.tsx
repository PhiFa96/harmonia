import { Button } from '@harmonia/ui/native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { Page } from '@/components/page';
import { StopStage } from '@/components/stop-stage';

export default function NotFoundScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  return (
    <Page title={t('quality.notFound')} titleHidden>
      <StopStage
        title={t('quality.notFound')}
        text={t('quality.notFoundBody')}
        action={
          <Button
            variant="hero"
            label={t('quality.home')}
            onPress={() => {
              router.replace('/');
            }}
          />
        }
      />
    </Page>
  );
}
