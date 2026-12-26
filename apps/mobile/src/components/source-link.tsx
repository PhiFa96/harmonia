import type { HistoryStop } from '@harmonia/content';
import {
  knowledgeArticleHref,
  knowledgeArticleParts,
  knowledgeChunkFingerprint,
} from '@harmonia/content';
import { catalogue, knowledgeStages } from '@harmonia/content/catalogue';
import type { AppLocale } from '@harmonia/i18n';
import { contentTranslator } from '@harmonia/i18n';
import { contentMessages } from '@harmonia/i18n/content-messages';
import { SPACE } from '@harmonia/ui';
import { AppText, Button } from '@harmonia/ui/native';
import { CryptoDigestAlgorithm, digestStringAsync } from 'expo-crypto';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { useLocale } from '@/i18n';

/** Adresse des Quellenabschnitts samt Prüfsumme; wirft, wenn es ihn in dieser Fassung nicht gibt. */
async function sourceHref({ articleId, section }: HistoryStop['source'], locale: AppLocale) {
  const article = catalogue.knowledgeArticles.find(({ id }) => id === articleId);
  const stage = knowledgeStages[articleId];
  if (!article || !stage) throw new Error('Missing source');
  const translate = contentTranslator(locale, contentMessages);
  const part = knowledgeArticleParts(article, stage, locale, translate).find(
    (entry) => entry.section === section && entry.part === 0,
  );
  if (!part) throw new Error('Missing source section');
  const id = await digestStringAsync(CryptoDigestAlgorithm.SHA256, knowledgeChunkFingerprint(part));
  return knowledgeArticleHref({ ...part, id });
}

/** Öffnet den Quellenabschnitt einer Station. */
export function SourceLink({
  source,
  flush = false,
}: {
  readonly source: HistoryStop['source'];
  /** Allein unter einem Text beginnt die Aufschrift auf seiner linken Kante. */
  readonly flush?: boolean;
}) {
  const { t } = useTranslation();
  const locale = useLocale();
  const [failed, setFailed] = useState(false);
  // Wer weitergegangen ist, wird von einer verspäteten Antwort nicht mehr zur Quelle geschickt.
  const request = useRef(0);
  useFocusEffect(
    useCallback(
      () => () => {
        request.current++;
      },
      [],
    ),
  );
  const open = async () => {
    const current = ++request.current;
    setFailed(false);
    try {
      const href = await sourceHref(source, locale);
      if (current === request.current) router.push(href);
    } catch {
      if (current === request.current) setFailed(true);
    }
  };
  return (
    <View style={styles.source}>
      <Button
        size="medium"
        variant="ghost"
        icon="book"
        label={t('historyJourney.source')}
        onPress={() => {
          void open();
        }}
        style={flush ? styles.flush : null}
      />
      {failed ? (
        <AppText role="alert" tone="danger">
          {t('historyJourney.sourceError')}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  source: { gap: SPACE.s },
  flush: { alignSelf: 'flex-start', marginLeft: -SPACE.xl },
});
