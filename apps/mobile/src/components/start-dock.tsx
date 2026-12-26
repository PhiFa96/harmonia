import { SPACE } from '@harmonia/ui';
import type { ButtonProps } from '@harmonia/ui/native';
import { AppText, Button } from '@harmonia/ui/native';
import { StyleSheet, View } from 'react-native';

import { DockBar, Docked, dockAction, useDockAcross } from './action-dock';

type DockButton = Pick<ButtonProps, 'variant' | 'icon' | 'label' | 'disabled' | 'onPress'>;

export interface StartDockProps {
  /** Was gestartet wird und was es kostet; steht neben der Taste. */
  readonly note: string;
  readonly action: DockButton;
  /** Zweiter Weg, z. B. zu den Abos, wenn die Starts für heute verbraucht sind */
  readonly other?: DockButton | undefined;
}

/** Feste Leiste einer Startseite: links eine kurze Angabe, rechts die Taste zum Start. */
export function StartDock(props: StartDockProps) {
  return (
    <Docked>
      <StartBar {...props} />
    </Docked>
  );
}

function StartBar({ note, action, other }: StartDockProps) {
  const across = useDockAcross();
  return (
    <DockBar across={across}>
      <AppText variant="small" tone="muted" style={across ? styles.beside : styles.above}>
        {note}
      </AppText>
      <View style={styles.row}>
        {other ? (
          <Button variant="secondary" {...other} style={across ? null : styles.other} />
        ) : null}
        <Button {...action} style={across ? dockAction : styles.main} />
      </View>
    </DockBar>
  );
}

const styles = StyleSheet.create({
  above: { textAlign: 'center' },
  beside: { flex: 1 },
  row: { flexDirection: 'row', gap: SPACE.m },
  other: { flexShrink: 1, paddingHorizontal: SPACE.m },
  main: { flexGrow: 1, flexShrink: 1, paddingHorizontal: SPACE.m },
});
