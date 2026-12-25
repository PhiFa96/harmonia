import { SPACE, TOUCH } from '@harmonia/ui';
import { Button, Icon, KeySurface, useUiTheme } from '@harmonia/ui/native';
import type { Ref } from 'react';
import type { ViewInstance } from 'react-native';
import { StyleSheet, View } from 'react-native';

import { DockBar, Docked, dockAction, useDockAcross } from './action-dock';

export interface StepDockProps {
  readonly ref?: Ref<ViewInstance>;
  /** Aufschrift der Taste, die weiterführt */
  readonly label: string;
  readonly disabled?: boolean;
  readonly onNext: () => void;
  /** Pfeiltaste zurück; fehlt beim ersten Schritt */
  readonly back?: {
    readonly label: string;
    readonly disabled?: boolean;
    readonly onPress: () => void;
  };
}

/** Feste Leiste zum Blättern: links ein Pfeil zurück, rechts die Taste zum nächsten Schritt. */
export function StepDock(props: StepDockProps) {
  return (
    <Docked>
      <StepBar {...props} />
    </Docked>
  );
}

function StepBar({ ref, label, disabled = false, onNext, back }: StepDockProps) {
  const { colors } = useUiTheme();
  const across = useDockAcross();
  return (
    <DockBar across={across}>
      <View style={styles.actions}>
        {back ? (
          <KeySurface
            role="button"
            aria-label={back.label}
            aria-disabled={back.disabled ?? false}
            disabled={back.disabled ?? false}
            onPress={back.onPress}
            face={colors.surface}
            border={colors.surfaceEdge}
            edge={colors.surfaceEdge}
            style={styles.back}
          >
            <Icon name="chevronLeft" color={colors.primaryText} strokeWidth={2.6} />
          </KeySurface>
        ) : null}
        <Button
          {...(ref === undefined ? {} : { ref })}
          disabled={disabled}
          label={label}
          onPress={onNext}
          style={across ? [styles.forward, dockAction] : styles.next}
        />
      </View>
    </DockBar>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', flexGrow: 1, gap: SPACE.m },
  back: {
    width: TOUCH.buttonLarge,
    minHeight: TOUCH.buttonLarge,
    alignItems: 'center',
    justifyContent: 'center',
  },
  next: { flex: 1 },
  forward: { marginLeft: 'auto' },
});
