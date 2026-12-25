import { RADIUS } from '@harmonia/ui';
import { Icon, useUiTheme } from '@harmonia/ui/native';
import { StyleSheet, View } from 'react-native';

/** Kreis einer Auswahltaste: leer oder mit Haken. Den Zustand liest der Screenreader an der Taste. */
export function ChoiceMark({ checked }: { readonly checked: boolean }) {
  const { colors } = useUiTheme();
  return (
    <View
      style={[
        styles.mark,
        checked
          ? { borderColor: colors.primary, backgroundColor: colors.primary }
          : { borderColor: colors.borderStrong },
      ]}
    >
      {checked ? <Icon name="check" color={colors.onPrimary} size={16} strokeWidth={3.4} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  mark: {
    width: 24,
    height: 24,
    borderRadius: RADIUS.full,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
