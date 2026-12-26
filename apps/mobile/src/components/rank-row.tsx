import { RADIUS, SPACE } from '@harmonia/ui';
import { AppText, useUiTheme } from '@harmonia/ui/native';
import { StyleSheet, View } from 'react-native';

export interface RankRowProps {
  /** Platz, fertig formatiert */
  readonly rank: string;
  readonly name: string;
  /** Punkte oder XP mit Einheit */
  readonly value: string;
  readonly own: boolean;
  /** Die ganze Zeile als Satz für den Screenreader */
  readonly label: string;
  readonly testID?: string;
}

/** Zeile einer Rangliste: Die eigene ist hinterlegt, ihr Platz gelb. */
export function RankRow({ rank, name, value, own, label, testID }: RankRowProps) {
  const { colors } = useUiTheme();
  return (
    <View
      role="listitem"
      accessible
      aria-label={label}
      style={[styles.row, own ? { backgroundColor: colors.primarySoft } : null]}
      {...(testID === undefined ? {} : { testID })}
    >
      <View style={[styles.place, { backgroundColor: own ? colors.accent : colors.sunken }]}>
        <AppText variant="small" tone={own ? 'onAccent' : 'muted'}>
          {rank}
        </AppText>
      </View>
      <AppText variant={own ? 'title3' : 'body'} role="none" style={styles.name}>
        {name}
      </AppText>
      <AppText variant="small" tone={own ? 'default' : 'muted'}>
        {value}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.m,
    minHeight: 52,
    paddingHorizontal: SPACE.s,
    borderRadius: RADIUS.input,
  },
  place: {
    minWidth: 36,
    height: 36,
    paddingHorizontal: SPACE.xs,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: { flex: 1 },
});
