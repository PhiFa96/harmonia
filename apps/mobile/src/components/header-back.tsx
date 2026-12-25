import { LAYOUT } from '@harmonia/ui';
import { IconButton } from '@harmonia/ui/native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useWindowDimensions } from 'react-native';

/** Der Pfeil sitzt im Knopf etwas eingerückt; so steht er genau über der Kante des Inhalts. */
const INDENT = 14;

/**
 * Zurück-Pfeil in der Kopfzeile im Browser. Er steht über der linken Kante des Inhalts und führt auch
 * dann weiter, wenn die Seite über einen Link geöffnet wurde und es noch keinen Verlauf gibt.
 */
export function HeaderBack({ spread = false }: { readonly spread?: boolean }) {
  const { t } = useTranslation();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const content = spread ? LAYOUT.maxWideWidth : LAYOUT.maxContentWidth;
  const edge = Math.max(LAYOUT.screenPadding, (width - content) / 2);
  return (
    <IconButton
      icon="arrowLeft"
      label={t('common.back')}
      onPress={() => {
        if (router.canGoBack()) router.back();
        else router.replace('/');
      }}
      style={{ marginLeft: edge - INDENT }}
    />
  );
}
