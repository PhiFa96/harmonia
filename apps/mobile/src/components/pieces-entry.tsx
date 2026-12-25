import { pieces } from '@harmonia/content/pieces';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { EntryCard } from './entry-card';

/** Ohne freigegebene Stücke bleibt der Einstieg im Übungsbereich unsichtbar. */
export function PiecesEntry() {
  const { t } = useTranslation();
  if (!pieces.length) return null;
  return (
    <EntryCard
      icon="headphones"
      title={t('pieces.title')}
      text={t('pieces.entry')}
      action={t('pieces.open')}
      onPress={() => {
        router.push('/pieces');
      }}
    />
  );
}
