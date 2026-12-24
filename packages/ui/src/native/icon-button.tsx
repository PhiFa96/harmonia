// Symbolknopf: 48 pt Ziel, nur ein Symbol sichtbar; die Beschriftung bekommt der Screenreader.

import type { ColorValue, StyleProp, ViewStyle } from 'react-native';
import { StyleSheet } from 'react-native';

import { RADIUS, TOUCH } from '../tokens.ts';
import type { IconName } from './icons.tsx';
import { Icon } from './icons.tsx';
import { KeySurface } from './key-surface.tsx';
import { useUiTheme } from './theme.tsx';

export interface IconButtonProps {
  readonly icon: IconName;
  readonly label: string;
  readonly onPress: () => void;
  readonly disabled?: boolean;
  readonly color?: ColorValue;
  readonly size?: number;
  readonly style?: StyleProp<ViewStyle>;
  readonly testID?: string;
}

export function IconButton({
  icon,
  label,
  onPress,
  disabled = false,
  color,
  size = 26,
  style,
  testID,
}: IconButtonProps) {
  const { colors } = useUiTheme();
  return (
    <KeySurface
      role="button"
      aria-label={label}
      aria-disabled={disabled}
      disabled={disabled}
      onPress={onPress}
      face="transparent"
      radius={RADIUS.full}
      style={[styles.button, disabled ? styles.disabled : null, style]}
      {...(testID === undefined ? {} : { testID })}
    >
      <Icon name={icon} color={color ?? colors.text} size={size} strokeWidth={2.4} />
    </KeySurface>
  );
}

const styles = StyleSheet.create({
  button: { width: TOUCH.min, height: TOUCH.min, alignItems: 'center', justifyContent: 'center' },
  disabled: { opacity: 0.4 },
});
