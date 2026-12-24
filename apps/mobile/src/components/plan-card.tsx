import { SPACE } from '@harmonia/ui';
import type { IconName } from '@harmonia/ui/native';
import { AppText, Card, Icon, useUiTheme } from '@harmonia/ui/native';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { IconTile } from './entry-card';

export interface PlanCardProps {
  readonly icon: IconName;
  readonly title: string;
  /** Leistungen; `included: false` steht für „gehört nicht dazu“ oder „begrenzt“. */
  readonly features: readonly { readonly text: string; readonly included: boolean }[];
  /** Umrandet das Angebot, um das es auf der Seite geht */
  readonly highlighted?: boolean;
  readonly children?: ReactNode;
}

/** Zugang im Vergleich: Name und Leistungen mit Haken oder Strich */
export function PlanCard({ icon, title, features, highlighted = false, children }: PlanCardProps) {
  const { colors } = useUiTheme();
  return (
    <Card style={[styles.card, { borderColor: highlighted ? colors.primary : colors.border }]}>
      <View style={styles.head}>
        <IconTile icon={icon} muted={!highlighted} />
        <AppText variant="title2" style={styles.grow}>
          {title}
        </AppText>
      </View>
      {features.map(({ text, included }) => (
        <View key={text} style={styles.feature}>
          <View aria-hidden>
            <Icon
              name={included ? 'check' : 'minus'}
              size={24}
              strokeWidth={2.6}
              color={included ? colors.success : colors.borderStrong}
            />
          </View>
          <AppText style={styles.grow}>{text}</AppText>
        </View>
      ))}
      {children}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { flexGrow: 1, gap: SPACE.m, borderWidth: 2 },
  head: { flexDirection: 'row', alignItems: 'center', gap: SPACE.m },
  feature: { flexDirection: 'row', gap: SPACE.s },
  grow: { flex: 1 },
});
