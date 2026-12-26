import { RADIUS, SPACE } from '@harmonia/ui';
import type { IconName } from '@harmonia/ui/native';
import { AppText, Button, Card, Icon, useUiTheme } from '@harmonia/ui/native';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

/** Symbol in einer weichen Kachel, z. B. vor der Überschrift einer Karte */
export function IconTile({
  icon,
  muted = false,
}: {
  readonly icon: IconName;
  readonly muted?: boolean;
}) {
  const { colors } = useUiTheme();
  return (
    <View
      aria-hidden
      style={[styles.tile, { backgroundColor: muted ? colors.sunken : colors.primarySoft }]}
    >
      <Icon name={icon} size={24} color={muted ? colors.textMuted : colors.primary} />
    </View>
  );
}

export interface EntryCardProps {
  readonly icon: IconName;
  readonly title: string;
  readonly text: string;
  readonly action: string;
  readonly onPress: () => void;
  readonly disabled?: boolean;
  /** Hier lohnt es sich gerade: hebt den Knopf als Hauptaktion hervor */
  readonly inviting?: boolean;
  /** Weitere Angaben zwischen Text und Knopf */
  readonly children?: ReactNode;
}

/** Einstieg in einen Bereich: Symbol, Überschrift, ein erklärender Satz und genau ein Knopf. */
export function EntryCard({
  icon,
  title,
  text,
  action,
  onPress,
  disabled = false,
  inviting = false,
  children,
}: EntryCardProps) {
  return (
    <Card style={styles.card}>
      <View style={styles.row}>
        <IconTile icon={icon} muted={disabled} />
        <View style={styles.texts}>
          <AppText variant="title3">{title}</AppText>
          <AppText tone="muted">{text}</AppText>
          {children}
        </View>
      </View>
      <Button
        size="medium"
        variant={inviting ? 'primary' : 'secondary'}
        label={action}
        disabled={disabled}
        onPress={onPress}
        style={styles.action}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { flexGrow: 1, gap: SPACE.l },
  row: { flexDirection: 'row', gap: SPACE.m },
  texts: { flex: 1, gap: SPACE.xs },
  tile: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.control,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // In einem Raster stehen die Knöpfe einer Zeile auf derselben Höhe.
  action: { marginTop: 'auto' },
});
