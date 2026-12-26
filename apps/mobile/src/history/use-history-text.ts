import { createHistoryJourneyText } from '@harmonia/i18n';
import { historyJourneyMessages } from '@harmonia/i18n/history-journey';
import { useMemo } from 'react';
import { useLocale } from '@/i18n';

/** Texte der Stationen in der Sprache der Oberfläche */
export function useHistoryText() {
  const locale = useLocale();
  return useMemo(() => createHistoryJourneyText(locale, historyJourneyMessages), [locale]);
}
