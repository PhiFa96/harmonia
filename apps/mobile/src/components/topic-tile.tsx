import { SPACE } from '@harmonia/ui';
import type { IconName } from '@harmonia/ui/native';
import { AppText, Icon, KeyCard, useUiTheme } from '@harmonia/ui/native';
import { StyleSheet, View } from 'react-native';

import { IconTile } from './entry-card';

export interface TopicTileProps {
  readonly icon: IconName;
  readonly title: string;
  /** Was einen dort erwartet, in einem Satz */
  readonly text?: string;
  readonly disabled?: boolean;
  readonly onPress: () => void;
  readonly testID?: string;
}

/** Kachel, die einen Bereich öffnet: Symbol, Titel, Inhalt. Die ganze Kachel ist die Taste. */
export function TopicTile({
  icon,
  title,
  text,
  disabled = false,
  onPress,
  testID,
}: TopicTileProps) {
  const { colors } = useUiTheme();
  return (
    <KeyCard
      label={title}
      face={colors.surface}
      edge={colors.surfaceEdge}
      border={colors.surfaceEdge}
      disabled={disabled}
      onPress={onPress}
      style={styles.tile}
      {...(testID === undefined ? {} : { testID })}
    >
      <IconTile icon={icon} />
      <View style={styles.texts}>
        <AppText variant="title3">{title}</AppText>
        {text === undefined ? null : (
          <AppText variant="footnote" tone="muted">
            {text}
          </AppText>
        )}
      </View>
      <View aria-hidden style={styles.chevron}>
        <Icon name="chevronRight" size={20} strokeWidth={2.4} color={colors.borderStrong} />
      </View>
    </KeyCard>
  );
}

const styles = StyleSheet.create({
  tile: { flexGrow: 1, flexDirection: 'row', gap: SPACE.m, padding: SPACE.l },
  texts: { flex: 1, gap: SPACE.xs },
  chevron: { justifyContent: 'center' },
});
