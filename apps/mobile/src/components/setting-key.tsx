import { TOUCH } from '@harmonia/ui';
import type { IconName } from '@harmonia/ui/native';
import { Icon } from '@harmonia/ui/native';
import { StyleSheet } from 'react-native';
import { InputKey } from './input-key';

/** Quadratische Taste mit Symbol, z. B. langsamer oder schneller */
export function SettingKey({
  icon,
  label,
  disabled,
  onPress,
}: {
  readonly icon: IconName;
  readonly label: string;
  readonly disabled: boolean;
  readonly onPress: () => void;
}) {
  return (
    <InputKey
      state={disabled ? 'rest' : 'open'}
      role="button"
      aria-label={label}
      aria-disabled={disabled}
      disabled={disabled}
      onPress={onPress}
      style={styles.square}
    >
      {(look) => <Icon name={icon} size={22} color={look.text} strokeWidth={2.6} />}
    </InputKey>
  );
}

const styles = StyleSheet.create({ square: { width: 56, minHeight: TOUCH.buttonMedium } });
