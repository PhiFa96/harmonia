import { SPACE, TOUCH } from '@harmonia/ui';
import type { IconName } from '@harmonia/ui/native';
import { AppText, Icon, KeySurface, useUiTheme } from '@harmonia/ui/native';
import type { StyleProp, ViewStyle } from 'react-native';
import { Platform, StyleSheet } from 'react-native';
import { ChoiceMark } from './choice-mark';

interface Props {
  readonly label: string;
  readonly icon?: IconName;
  /** Für Tasten, die an- und ausgehen: Vorn steht dann ein Kreis mit oder ohne Haken. */
  readonly checked?: boolean;
  readonly disabled?: boolean;
  readonly onPress: () => void;
  readonly style?: StyleProp<ViewStyle>;
}

/** Ruhige Taste auf der violetten Bühne. Die wichtigste Aktion dort ist die weiße (`Button`, `hero`). */
export function StageKey({ label, icon, checked, disabled = false, onPress, style }: Props) {
  const { colors } = useUiTheme();
  const text = disabled ? colors.onHeroMuted : colors.onHero;
  return (
    <KeySurface
      role="button"
      aria-label={label}
      aria-disabled={disabled}
      {...(checked === undefined
        ? {}
        : Platform.OS === 'web'
          ? { 'aria-pressed': checked }
          : { accessibilityState: { selected: checked, disabled } })}
      disabled={disabled}
      onPress={onPress}
      face={colors.heroDeep}
      border={checked ? colors.onHero : colors.heroDeep}
      style={[styles.key, checked === undefined ? null : styles.toggle, style]}
    >
      {checked === undefined ? null : <ChoiceMark checked={checked} onStage />}
      {icon ? <Icon name={icon} size={20} color={text} strokeWidth={2.4} /> : null}
      <AppText variant="small" style={[styles.label, { color: text }]}>
        {label}
      </AppText>
    </KeySurface>
  );
}

const styles = StyleSheet.create({
  key: {
    minHeight: TOUCH.buttonMedium,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACE.s,
    paddingHorizontal: SPACE.m,
    paddingVertical: SPACE.s,
  },
  toggle: { justifyContent: 'flex-start', gap: SPACE.m },
  label: { flexShrink: 1 },
});
