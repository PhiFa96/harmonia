// Chip: kurze Angabe mit Symbol, z. B. Serie, Stufe oder Dauer. Kein Bedienelement.

import type { StyleProp, ViewStyle } from 'react-native';
import { StyleSheet, View } from 'react-native';

import type { ColorTokens } from '../tokens.ts';
import { RADIUS, SPACE } from '../tokens.ts';
import type { IconName } from './icons.tsx';
import { Icon } from './icons.tsx';
import { AppText } from './text.tsx';
import { useUiTheme } from './theme.tsx';

export type ChipTone = 'neutral' | 'primary' | 'accent' | 'success' | 'hero';

export interface ChipProps {
  readonly label: string;
  readonly icon?: IconName;
  /** Standard: neutral. `hero` steht auf einer violetten Bühne. */
  readonly tone?: ChipTone;
  readonly style?: StyleProp<ViewStyle>;
}

function look(tone: ChipTone, c: ColorTokens) {
  switch (tone) {
    case 'neutral':
      return { background: c.sunken, text: c.text, icon: c.textMuted };
    case 'primary':
      return { background: c.primarySoft, text: c.primaryText, icon: c.primary };
    case 'accent':
      return { background: c.accentSoft, text: c.accentText, icon: c.accentText };
    case 'success':
      return { background: c.successSoft, text: c.success, icon: c.success };
    case 'hero':
      return { background: c.heroDeep, text: c.onHero, icon: c.accent };
  }
}

export function Chip({ label, icon, tone = 'neutral', style }: ChipProps) {
  const { colors } = useUiTheme();
  const { background, text, icon: iconColor } = look(tone, colors);
  return (
    <View style={[styles.chip, { backgroundColor: background }, style]}>
      {icon ? <Icon name={icon} color={iconColor} size={18} strokeWidth={2.4} /> : null}
      <AppText variant="small" style={[styles.label, { color: text }]}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: SPACE.xs + 2,
    minHeight: 32,
    paddingHorizontal: SPACE.m,
    paddingVertical: SPACE.xs,
    borderRadius: RADIUS.full,
  },
  label: { flexShrink: 1 },
});
