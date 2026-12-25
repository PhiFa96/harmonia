import { RADIUS } from '@harmonia/ui';
import { Icon, useUiTheme } from '@harmonia/ui/native';
import { StyleSheet, View } from 'react-native';

/** Kreis einer Auswahltaste: leer oder mit Haken. Den Zustand liest der Screenreader an der Taste. */
export function ChoiceMark({
  checked,
  onStage = false,
}: {
  readonly checked: boolean;
  /** Auf der violetten Bühne statt auf einer Karte */
  readonly onStage?: boolean;
}) {
  const { colors } = useUiTheme();
  const fill = onStage ? colors.onHero : colors.primary;
  return (
    <View
      style={[
        styles.mark,
        checked
          ? { borderColor: fill, backgroundColor: fill }
          : { borderColor: onStage ? colors.onHeroMuted : colors.borderStrong },
      ]}
    >
      {checked ? (
        <Icon
          name="check"
          color={onStage ? colors.heroDeep : colors.onPrimary}
          size={16}
          strokeWidth={3.4}
        />
      ) : null}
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
