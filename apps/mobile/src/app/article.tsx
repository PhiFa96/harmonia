import type { ResolvedKnowledgeArticle } from '@harmonia/content';
import { resolveKnowledgeArticle } from '@harmonia/content';
import { catalogue, knowledgeStages } from '@harmonia/content/catalogue';
import { contentTranslator } from '@harmonia/i18n';
import { contentMessages } from '@harmonia/i18n/content-messages';
import { AppText } from '@harmonia/ui/native';
import { CryptoDigestAlgorithm, digestStringAsync } from 'expo-crypto';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { ArticleReader } from '@/components/article-reader';
import { ProblemCard } from '@/components/problem-card';
import { SubPage } from '@/components/sub-page';

export default function ArticleScreen() {
  const target = JSON.stringify(useLocalSearchParams());
  const { t } = useTranslation();
  const [retry, setRetry] = useState(0);
  const [state, setState] = useState<{
    target: string;
    article: ResolvedKnowledgeArticle | null;
  } | null>(null);
  const translators = useMemo(
    () => ({
      de: contentTranslator('de', contentMessages),
      'en-US': contentTranslator('en-US', contentMessages),
      'en-GB': contentTranslator('en-GB', contentMessages),
    }),
    [],
  );
  useEffect(() => {
    let active = true;
    setState(null);
    void resolveKnowledgeArticle(
      catalogue,
      JSON.parse(target),
      (locale, key) => translators[locale](key),
      (value) => digestStringAsync(CryptoDigestAlgorithm.SHA256, value),
      knowledgeStages,
    )
      .then((article) => {
        if (active) setState({ target, article });
      })
      .catch(() => {
        if (active) setState({ target, article: null });
      });
    return () => {
      active = false;
    };
  }, [target, retry, translators]);
  const checked = state?.target === target;
  if (checked && state.article) return <ArticleReader key={target} source={state.article} />;
  return (
    <SubPage title={t('article.title')}>
      {checked ? (
        <ProblemCard
          text={t('article.unavailable')}
          action={{
            label: t('article.retry'),
            disabled: false,
            onPress: () => {
              setRetry((value) => value + 1);
            },
          }}
        />
      ) : (
        <AppText tone="muted" aria-live="polite">
          {t('article.loading')}
        </AppText>
      )}
    </SubPage>
  );
}
