import type { SkillResult } from '@harmonia/content';
import { catalogue } from '@harmonia/content/catalogue';
import { SPACE } from '@harmonia/ui';
import { AppText, Card, Icon, useUiTheme } from '@harmonia/ui/native';
import type { IconName } from '@harmonia/ui/native';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { useContentText } from '@/content/use-content-text';

const ICONS: Readonly<Record<SkillResult['standing'], IconName>> = {
  secure: 'check',
  growing: 'path',
  practise: 'target',
};
/** Rückmeldung je Fähigkeit statt nur einer Gesamtzahl: neu Geübtes zuerst, dann Wiederholtes. */
export function LessonMastery({ results }: { readonly results: readonly SkillResult[] }) {
  const { t } = useTranslation();
  const text = useContentText();
  const { colors } = useUiTheme();
  const groups = [
    { key: 'mastery.newSkills', entries: results.filter((result) => !result.repeated) },
    { key: 'mastery.repeatedSkills', entries: results.filter((result) => result.repeated) },
  ] as const;
  if (!results.length) return null;
  return (
    <Card>
      <View style={styles.content} testID="lesson-mastery">
        <AppText variant="title2">{t('mastery.title')}</AppText>
        {groups.map(({ key, entries }) =>
          entries.length ? (
            <View key={key} style={styles.group}>
              <AppText variant="overline" tone="muted">
                {t(key)}
              </AppText>
              {entries.map((entry) => {
                const titles = catalogue.skills
                  .filter((skill) => entry.skillIds.includes(skill.id))
                  .map((skill) => text(skill.titleKey));
                return titles.length ? (
                  <View key={entry.skillIds.join()} style={styles.row}>
                    <Icon name={ICONS[entry.standing]} color={colors.primaryText} />
                    <View style={styles.label}>
                      <AppText>{titles.join(', ')}</AppText>
                      <AppText variant="footnote" tone="muted">
                        {`${t(`mastery.${entry.standing}`)} · ${t('mastery.detail', {
                          correct: entry.correct,
                          total: entry.total,
                        })}`}
                      </AppText>
                    </View>
                  </View>
                ) : null;
              })}
            </View>
          ) : null,
        )}
      </View>
    </Card>
  );
}
const styles = StyleSheet.create({
  content: { gap: SPACE.m },
  group: { gap: SPACE.s },
  row: { flexDirection: 'row', gap: SPACE.m, alignItems: 'flex-start' },
  label: { flex: 1 },
});
