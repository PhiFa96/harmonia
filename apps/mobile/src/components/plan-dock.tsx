import { SPACE } from '@harmonia/ui';
import { AppText, Button } from '@harmonia/ui/native';
import { StyleSheet, View } from 'react-native';

import { DockBar, Docked, dockAction, useDockAcross } from './action-dock';

export interface PlanDockProps {
  /** Was die Taste kostet; steht immer direkt neben ihr. */
  readonly price?: string | undefined;
  /** Meldung oder der Grund, warum gerade kein Kauf möglich ist */
  readonly notice?: string | undefined;
  /** Hauptaktion; fehlt, wenn es nichts zu tun gibt */
  readonly action?:
    | { readonly label: string; readonly disabled: boolean; readonly onPress: () => void }
    | undefined;
  /** Ruhiger Weg zurück, bleibt immer sichtbar */
  readonly back: { readonly label: string; readonly onPress: () => void };
}

/** Feste Leiste der Kaufseite: Preis, Kauf und der Weg zurück ohne Kauf. */
export function PlanDock(props: PlanDockProps) {
  return (
    <Docked>
      <PlanBar {...props} />
    </Docked>
  );
}

function PlanBar({ price, notice, action, back }: PlanDockProps) {
  const across = useDockAcross();
  const close = (
    <Button
      variant={action ? 'ghost' : 'secondary'}
      size="medium"
      label={back.label}
      onPress={back.onPress}
      style={styles.back}
    />
  );
  const message = notice ? (
    <AppText variant="small" aria-live="polite" style={across ? styles.right : null}>
      {notice}
    </AppText>
  ) : null;
  const cost = price ? (
    <AppText variant="title3" role="none">
      {price}
    </AppText>
  ) : null;
  const main = action ? (
    <Button
      label={action.label}
      disabled={action.disabled}
      onPress={action.onPress}
      style={across ? dockAction : styles.main}
    />
  ) : null;
  if (across)
    return (
      <DockBar across>
        {close}
        <View style={[styles.texts, styles.textsAcross]}>
          {message}
          {cost}
        </View>
        {main}
      </DockBar>
    );
  // Mit Preis steht der Kauf in einer eigenen Zeile, sonst liegen beide Tasten nebeneinander.
  return cost ? (
    <DockBar>
      <View style={styles.row}>
        <View style={styles.texts}>
          {message}
          {cost}
        </View>
        {close}
      </View>
      {main}
    </DockBar>
  ) : (
    <DockBar>
      {message}
      <View style={styles.row}>
        {close}
        {main ? <View style={styles.grow}>{main}</View> : null}
      </View>
    </DockBar>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: SPACE.m },
  texts: { flex: 1, gap: 2 },
  textsAcross: { alignItems: 'flex-end' },
  right: { textAlign: 'right' },
  back: { paddingHorizontal: SPACE.m, flexShrink: 1 },
  main: { paddingHorizontal: SPACE.m },
  grow: { flexGrow: 1, flexShrink: 1 },
});
