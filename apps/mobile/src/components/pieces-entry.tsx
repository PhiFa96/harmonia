import { pieces } from '@harmonia/content/pieces';
import { SPACE } from '@harmonia/ui';
import { AppText, Button, Card } from '@harmonia/ui/native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

/** Ohne freigegebene Stücke bleibt der Einstieg im Übungsbereich unsichtbar. */
export function PiecesEntry() {
  const { t } = useTranslation();
  if (!pieces.length) return null;
  return (
    <Card>
      <View style={{ gap: SPACE.m }}>
        <AppText variant="title3">{t('pieces.title')}</AppText>
        <AppText>{t('pieces.entry')}</AppText>
        <Button
          variant="secondary"
          icon="headphones"
          label={t('pieces.open')}
          onPress={() => {
            router.push('/pieces');
          }}
        />
      </View>
    </Card>
  );
}
