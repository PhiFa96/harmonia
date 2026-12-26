import { RADIUS, SPACE, TOUCH } from '@harmonia/ui';
import { AppText, Card, Icon, MusicText, PressRow, useUiTheme } from '@harmonia/ui/native';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

/** Inhaltsverzeichnis eines Artikels: Die gelbe Note steht beim Abschnitt, der gerade zu lesen ist. */
export function ArticleContents({
  headings,
  current,
  onOpen,
}: {
  readonly headings: readonly string[];
  readonly current: number;
  readonly onOpen: (index: number) => void;
}) {
  const { t } = useTranslation();
  const { colors } = useUiTheme();
  return (
    <Card padding={SPACE.m} style={styles.card}>
      <AppText variant="title3" style={styles.title}>
        {t('article.sections')}
      </AppText>
      <View role="list" style={styles.list}>
        {headings.map((heading, index) => {
          const open = index === current;
          return (
            <View key={index} role="listitem">
              <PressRow
                role="button"
                {...(open ? { 'aria-label': t('article.openSection', { heading }) } : {})}
                aria-disabled={open}
                disabled={open}
                onPress={() => {
                  onOpen(index);
                }}
                style={[styles.row, open ? { backgroundColor: colors.accentSoft } : null]}
              >
                <View aria-hidden style={styles.mark}>
                  {open ? (
                    <Icon name="note" size={20} color={colors.accentText} />
                  ) : (
                    <AppText variant="small" tone="muted">
                      {index + 1}
                    </AppText>
                  )}
                </View>
                <MusicText variant="small" style={styles.heading}>
                  {heading}
                </MusicText>
              </PressRow>
            </View>
          );
        })}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: SPACE.s },
  title: { paddingHorizontal: SPACE.s, paddingTop: SPACE.xs },
  list: { gap: 2 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.s,
    minHeight: TOUCH.min,
    paddingHorizontal: SPACE.s,
    paddingVertical: SPACE.s,
    borderRadius: RADIUS.input,
  },
  mark: { width: 24, alignItems: 'center' },
  heading: { flex: 1 },
});
