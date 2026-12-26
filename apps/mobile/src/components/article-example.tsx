import { SPACE } from '@harmonia/ui';
import { Card, MusicText } from '@harmonia/ui/native';
import type { KnowledgeLocale } from '@harmonia/content';
import { StyleSheet } from 'react-native';
import { ExampleMedia } from './example-media';
import type { ExampleSource } from './use-example';
import { useExample } from './use-example';

/** Beispiel in einem Wissensartikel, in der Sprache des Artikels beschriftet */
export function ArticleExample({
  example,
  locale,
}: {
  readonly example: ExampleSource & { readonly caption: string };
  readonly locale: KnowledgeLocale;
}) {
  const player = useExample(example);
  return (
    <Card style={styles.card}>
      <MusicText variant="title3">{example.caption}</MusicText>
      <ExampleMedia example={player} caption={example.caption} locale={locale} />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: SPACE.m },
});
