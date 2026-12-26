import { LAYOUT } from '@harmonia/ui';
import { IconButton } from '@harmonia/ui/native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

/** Der Pfeil sitzt im Knopf etwas eingerückt; so steht er genau über der Kante des Inhalts. */
const INDENT = 14;

/** Rechnet der Browser selbst, stimmt die Lage beim Ändern der Fenstergröße sofort. */
const edge = (content: number): object => ({
  marginLeft: `calc(max(${String(LAYOUT.screenPadding)}px, (100vw - ${String(content)}px) / 2) - ${String(INDENT)}px)`,
});
const NARROW = edge(LAYOUT.maxContentWidth);
const WIDE = edge(LAYOUT.maxWideWidth);

/**
 * Zurück-Pfeil in der Kopfzeile im Browser. Er steht über der linken Kante des Inhalts oder der breiten
 * Leiste und führt auch dann weiter, wenn die Seite über einen Link geöffnet wurde und es noch keinen
 * Verlauf gibt.
 */
export function HeaderBack({ spread = false }: { readonly spread?: boolean }) {
  const { t } = useTranslation();
  const router = useRouter();
  return (
    <IconButton
      icon="arrowLeft"
      label={t('common.back')}
      onPress={() => {
        if (router.canGoBack()) router.back();
        else router.replace('/');
      }}
      style={spread ? WIDE : NARROW}
    />
  );
}
