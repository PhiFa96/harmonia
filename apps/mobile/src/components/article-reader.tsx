import type { ResolvedKnowledgeArticle } from '@harmonia/content';
import { LOCALE_NAMES } from '@harmonia/i18n';
import { SPACE } from '@harmonia/ui';
import { AppText, Chip, MusicText } from '@harmonia/ui/native';
import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ScrollViewInstance, ViewInstance } from 'react-native';
import { AccessibilityInfo, Platform, StyleSheet, View } from 'react-native';

import { useLocale } from '@/i18n';
import { Arrive } from './arrive';
import { ArticleContents } from './article-contents';
import { ArticleExample } from './article-example';
import { SideColumn } from './side-column';
import { StepDock } from './step-dock';
import { SubPage } from './sub-page';
import { useWide } from './use-wide';

/** Ein Wissensartikel, Abschnitt für Abschnitt. Er öffnet sich an der Stelle, die zitiert wurde. */
export function ArticleReader({ source }: { readonly source: ResolvedKnowledgeArticle }) {
  const { t } = useTranslation();
  const locale = useLocale();
  const wide = useWide();
  const router = useRouter();
  const scroll = useRef<ScrollViewInstance>(null);
  const forward = useRef<ViewInstance>(null);
  const [index, setIndex] = useState(source.section);
  const { sections } = source;
  const section = sections[index];
  if (!section) return null;
  const last = index === sections.length - 1;
  const turnTo = (next: number) => {
    setIndex(next);
    scroll.current?.scrollTo({ y: 0, animated: false });
    // Vor dem ersten Abschnitt gibt es keine Pfeiltaste mehr; der Fokus geht zur Taste daneben.
    if (Platform.OS === 'web' && next === 0)
      (forward.current as unknown as HTMLElement | null)?.focus({ preventScroll: true });
    const heading = sections[next]?.heading;
    // iOS kennt keine Live-Bereiche; Web und Android lesen die Überschrift von selbst vor.
    if (Platform.OS === 'ios' && heading) AccessibilityInfo.announceForAccessibility(heading);
  };
  const contents = (
    <ArticleContents
      headings={sections.map(({ heading }) => heading)}
      current={index}
      onOpen={turnTo}
    />
  );
  const reading = (
    <>
      <View style={styles.heading}>
        <View style={styles.position}>
          <AppText variant="small" tone="muted">
            {t('article.position', { current: index + 1, total: sections.length })}
          </AppText>
          {index === source.section ? (
            <Chip tone="accent" icon="book" label={t('article.citedSection')} />
          ) : null}
        </View>
        <MusicText variant="title2" aria-live="polite">
          {section.heading}
        </MusicText>
      </View>
      <Arrive key={index} style={styles.page}>
        <MusicText>{section.body}</MusicText>
        {section.examples.map((example, position) => (
          <ArticleExample
            key={`${example.score}:${String(position)}`}
            example={example}
            locale={source.locale}
          />
        ))}
      </Arrive>
    </>
  );
  const facts = (
    <View>
      <AppText variant="footnote" tone="muted">
        {t('article.version', { version: source.article.contentVersion })}
      </AppText>
      {source.locale === locale ? null : (
        <AppText variant="footnote" tone="muted">
          {t('article.sourceLanguage', { language: LOCALE_NAMES[source.locale] })}
        </AppText>
      )}
    </View>
  );
  return (
    <SubPage
      ref={scroll}
      title={source.title}
      intro={t('article.extent', {
        sections: sections.length,
        examples: sections.reduce((sum, { examples }) => sum + examples.length, 0),
      })}
      spread
    >
      {source.article.status === 'freigegeben' ? null : (
        <AppText variant="footnote" tone="muted">
          {t('article.draft')}
        </AppText>
      )}
      {wide ? (
        <View style={styles.wide}>
          <View style={styles.reading}>
            {reading}
            {facts}
          </View>
          <SideColumn>{contents}</SideColumn>
        </View>
      ) : (
        <>
          {reading}
          {contents}
          {facts}
        </>
      )}
      <StepDock
        ref={forward}
        label={t(last ? 'article.done' : 'article.next')}
        onNext={() => {
          if (!last) turnTo(index + 1);
          else if (router.canGoBack()) router.back();
          else router.replace('/');
        }}
        {...(index > 0
          ? {
              back: {
                label: t('article.previous'),
                onPress: () => {
                  turnTo(index - 1);
                },
              },
            }
          : {})}
      />
    </SubPage>
  );
}

const styles = StyleSheet.create({
  wide: { flexDirection: 'row', alignItems: 'flex-start', gap: SPACE.xxl },
  reading: { flex: 1, gap: SPACE.l },
  heading: { gap: SPACE.s },
  position: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: SPACE.m,
    minHeight: 32,
  },
  page: { gap: SPACE.l },
});
