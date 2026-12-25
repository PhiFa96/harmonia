import { SPACE } from '@harmonia/ui';
import type { IconName } from '@harmonia/ui/native';
import { AppText, Button, Card, Icon, useUiTheme } from '@harmonia/ui/native';
import { StyleSheet, View } from 'react-native';

export interface ProblemCardProps {
  readonly text: string;
  /** Was jetzt hilft, z. B. den bestätigten Stand neu laden */
  readonly action?: {
    /** Standard: Neu laden */
    readonly icon?: IconName;
    readonly label: string;
    readonly disabled: boolean;
    readonly onPress: () => void;
  };
}

/** Meldung, dass etwas nicht geklappt hat, mit dem nächsten Schritt darunter */
export function ProblemCard({ text, action }: ProblemCardProps) {
  const { colors } = useUiTheme();
  return (
    <Card padding={SPACE.m} style={[styles.card, { backgroundColor: colors.dangerSoft }]}>
      <View style={styles.row}>
        <View aria-hidden>
          <Icon name="alert" size={24} color={colors.danger} />
        </View>
        <AppText role="alert" style={styles.text}>
          {text}
        </AppText>
      </View>
      {action ? (
        <Button
          size="medium"
          variant="secondary"
          icon={action.icon ?? 'refresh'}
          label={action.label}
          disabled={action.disabled}
          onPress={action.onPress}
        />
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: SPACE.m },
  row: { flexDirection: 'row', gap: SPACE.m },
  text: { flex: 1 },
});
