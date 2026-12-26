import { LEAGUE_LEVELS } from '@harmonia/content';
import { RADIUS, SPACE } from '@harmonia/ui';
import { AppText, Card, useUiTheme } from '@harmonia/ui/native';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { DynamicMark } from './dynamic-mark';

/** Die sieben Ligen als Leiter, die höchste oben; die eigene ist gelb. */
export function LeagueLevels({ tier }: { readonly tier?: number }) {
  const { t } = useTranslation();
  const { colors } = useUiTheme();
  return (
    <Card padding={SPACE.s}>
      {LEAGUE_LEVELS.map((level, index) => {
        const own = index === tier;
        return (
          <View key={level} style={styles.row}>
            <View
              style={[styles.tile, { backgroundColor: own ? colors.accent : colors.primarySoft }]}
            >
              <DynamicMark level={level} gap={8} color={own ? colors.onAccent : colors.primary} />
            </View>
            <View style={styles.texts}>
              <AppText>{t(`leagues.level_${level}`)}</AppText>
              <AppText variant="footnote" tone="muted">
                {t(`leagues.meaning_${level}`)}
              </AppText>
            </View>
            {own ? (
              <AppText variant="small" tone="muted">
                {t('leagues.yours')}
              </AppText>
            ) : null}
          </View>
        );
      }).reverse()}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.m,
    minHeight: 60,
    paddingHorizontal: SPACE.s,
  },
  tile: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.control,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: { flex: 1 },
});
