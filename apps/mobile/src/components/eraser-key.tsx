import { SPACE, TOUCH } from '@harmonia/ui';
import { AppText, Icon } from '@harmonia/ui/native';
import type { StyleProp, ViewStyle } from 'react-native';
import { StyleSheet } from 'react-native';
import { InputKey } from './input-key';
import { useWide } from './use-wide';

interface Props {
  readonly label: string;
  readonly disabled: boolean;
  readonly onPress: () => void;
  readonly style?: StyleProp<ViewStyle>;
}

/** Radierer: nimmt die gewählte Eingabe zurück. Am Rechner steht der Text daneben, sonst nur das Symbol. */
export function EraserKey({ label, disabled, onPress, style }: Props) {
  const wide = useWide();
  return (
    <InputKey
      state={disabled ? 'rest' : 'open'}
      role="button"
      aria-label={label}
      aria-disabled={disabled}
      disabled={disabled}
      onPress={onPress}
      style={[styles.key, wide && styles.labelled, style]}
    >
      {(look) => (
        <>
          <Icon name="eraser" size={22} color={look.text} />
          {wide ? (
            <AppText variant="small" style={{ color: look.text }}>
              {label}
            </AppText>
          ) : null}
        </>
      )}
    </InputKey>
  );
}

const styles = StyleSheet.create({
  key: {
    minWidth: TOUCH.min,
    minHeight: TOUCH.buttonMedium,
    flexDirection: 'row',
    gap: SPACE.s,
  },
  labelled: { paddingHorizontal: SPACE.l },
});
