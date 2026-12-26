// Kennzahl als Kachel: Symbol, großer Wert, Bezeichnung. Der Screenreader liest Wert und Bezeichnung
// als normalen Text hintereinander („12“, „Tage Serie“).

import type { StyleProp, ViewStyle } from 'react-native';
import { StyleSheet, View } from 'react-native';

import type { ColorTokens } from '../tokens.ts';
import { RADIUS, SPACE, TYPOGRAPHY } from '../tokens.ts';
import { Card } from './card.tsx';
import type { IconName } from './icons.tsx';
import { Icon } from './icons.tsx';
import { AppText } from './text.tsx';
import { useUiTheme } from './theme.tsx';

export type StatTone = 'primary' | 'accent' | 'success';

export interface StatTileProps {
  readonly icon: IconName;
  /** Fertig formatierter Wert, z. B. „1.250“ */
  readonly value: string;
  readonly label: string;
  /** Standard: primary */
  readonly tone?: StatTone;
  readonly style?: StyleProp<ViewStyle>;
  readonly testID?: string;
}

function look(tone: StatTone, c: ColorTokens): { readonly soft: string; readonly strong: string } {
  switch (tone) {
    case 'primary':
      return { soft: c.primarySoft, strong: c.primary };
    case 'accent':
      return { soft: c.accentSoft, strong: c.accentText };
    case 'success':
      return { soft: c.successSoft, strong: c.success };
  }
}

export function StatTile({ icon, value, label, tone = 'primary', style, testID }: StatTileProps) {
  const { colors } = useUiTheme();
  const { soft, strong } = look(tone, colors);
  return (
    <Card
      padding={SPACE.m}
      style={[styles.tile, style]}
      {...(testID === undefined ? {} : { testID })}
    >
      <View style={[styles.icon, { backgroundColor: soft }]}>
        <Icon name={icon} color={strong} size={20} filled />
      </View>
      <View style={styles.texts}>
        <AppText style={styles.value}>{value}</AppText>
        <AppText variant="footnote" tone="muted">
          {label}
        </AppText>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  tile: { flexDirection: 'row', alignItems: 'center', gap: SPACE.s },
  icon: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.input,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: { flex: 1 },
  // Zahlen in der Größe einer Überschrift, aber ohne deren Rolle
  value: TYPOGRAPHY.title2,
});
