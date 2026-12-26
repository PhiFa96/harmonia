// Listenzeile für Einstellungen: Symbol, Beschriftung, Wert, Pfeil oder Schalter.
// Mit Schalter ist die ganze Zeile der Schalter (ein Ziel für Finger und Screenreader).

import type { ReactNode, Ref } from 'react';
import { useId, useRef, useState } from 'react';
import type { PressableProps, StyleProp, ViewInstance, ViewStyle } from 'react-native';
import { Platform, Pressable, StyleSheet, View } from 'react-native';

import { RADIUS, SPACE } from '../tokens.ts';
import { Card } from './card.tsx';
import { focusInside } from './focus.ts';
import { useHaptics } from './haptics.ts';
import type { IconName } from './icons.tsx';
import { Icon } from './icons.tsx';
import { AppText } from './text.tsx';
import { useUiTheme } from './theme.tsx';
import { SwitchTrack, useWebSwitchInput } from './toggle.tsx';

export interface ListItemProps {
  readonly label: string;
  /** Erklärung unter der Beschriftung */
  readonly description?: string;
  /** Aktueller Wert rechts, z. B. „Deutsch“ */
  readonly value?: string;
  readonly icon?: IconName;
  /** Öffnet etwas (Pfeil rechts) */
  readonly onPress?: () => void;
  /** Macht die Zeile zum Schalter */
  readonly toggle?: { readonly value: boolean; readonly onValueChange: (value: boolean) => void };
  /** Gerade nicht möglich; die Zeile bleibt sichtbar, tritt aber zurück. */
  readonly disabled?: boolean;
  /** Genauerer Name für den Screenreader, wenn die Beschriftung allein zu knapp ist */
  readonly accessibilityLabel?: string;
  readonly accessibilityHint?: string;
  /** Letzte Zeile einer Gruppe: ohne Trennlinie */
  readonly last?: boolean;
  readonly testID?: string;
}

export function ListItem({
  label,
  description,
  value,
  icon,
  onPress,
  toggle,
  disabled = false,
  accessibilityLabel,
  accessibilityHint,
  last = false,
  testID,
}: ListItemProps) {
  const { colors } = useUiTheme();
  const haptics = useHaptics();
  const descriptionId = useId();
  const switchControl = useRef<ViewInstance>(null);
  useWebSwitchInput(switchControl, {
    enabled: toggle !== undefined && !disabled,
    activate: () => {
      if (toggle) {
        haptics.tap();
        toggle.onValueChange(!toggle.value);
      }
    },
  });
  const content = (
    <>
      {icon ? (
        <View
          style={[styles.icon, { backgroundColor: disabled ? colors.sunken : colors.primarySoft }]}
        >
          <Icon name={icon} color={disabled ? colors.textMuted : colors.primary} size={20} />
        </View>
      ) : null}
      <View style={[styles.main, description === undefined ? styles.wrapping : null]}>
        <View style={styles.texts}>
          <AppText tone={disabled ? 'muted' : 'default'}>{label}</AppText>
          {description === undefined ? null : (
            <AppText id={descriptionId} variant="footnote" tone="muted">
              {description}
            </AppText>
          )}
        </View>
        {value === undefined ? null : (
          <AppText variant="small" tone="muted" style={styles.value}>
            {value}
          </AppText>
        )}
      </View>
      {toggle ? <SwitchTrack value={toggle.value} /> : null}
      {!toggle && onPress && !disabled ? (
        <Icon name="chevronRight" color={colors.borderStrong} size={18} strokeWidth={2.4} />
      ) : null}
    </>
  );
  const rowStyle = [
    styles.row,
    last ? null : { borderBottomWidth: 1, borderBottomColor: colors.border },
  ];
  // Die Erklärung gehört nicht zum Namen der Zeile; der Screenreader liest sie danach.
  const explained = accessibilityHint ?? description;
  const test = testID === undefined ? {} : { testID };
  const hint =
    explained === undefined
      ? {}
      : Platform.OS === 'web' && description !== undefined
        ? { 'aria-describedby': descriptionId }
        : { accessibilityHint: explained };

  if (toggle) {
    return (
      <PressRow
        ref={switchControl}
        {...test}
        role="switch"
        aria-label={accessibilityLabel ?? label}
        aria-checked={toggle.value}
        aria-disabled={disabled}
        disabled={disabled}
        {...hint}
        onPress={() => {
          haptics.tap();
          toggle.onValueChange(!toggle.value);
        }}
        style={rowStyle}
      >
        {content}
      </PressRow>
    );
  }
  if (onPress) {
    return (
      <PressRow
        {...test}
        role="button"
        aria-label={accessibilityLabel ?? (value === undefined ? label : `${label}, ${value}`)}
        aria-disabled={disabled}
        disabled={disabled}
        {...hint}
        onPress={onPress}
        style={rowStyle}
      >
        {content}
      </PressRow>
    );
  }
  return (
    <View {...test} style={rowStyle}>
      {content}
    </View>
  );
}

export interface PressRowProps extends Omit<PressableProps, 'style'> {
  readonly ref?: Ref<ViewInstance>;
  readonly style: StyleProp<ViewStyle>;
}

/** Zeile zum Antippen: wird unter dem Finger und unter dem Mauszeiger etwas dunkler. */
export function PressRow({ style, ...rest }: PressRowProps) {
  const { colors } = useUiTheme();
  const [hovered, setHovered] = useState(false);
  return (
    <Pressable
      {...focusInside()}
      {...rest}
      onHoverIn={() => {
        setHovered(true);
      }}
      onHoverOut={() => {
        setHovered(false);
      }}
      style={({ pressed }) => [
        style,
        pressed || hovered
          ? { backgroundColor: pressed ? colors.sunken : colors.background }
          : null,
      ]}
    />
  );
}

/** Gruppe von Listenzeilen auf einer Karte. */
export function ListGroup({ children }: { readonly children: ReactNode }) {
  return (
    <Card padding={0} style={styles.group}>
      {children}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.m,
    minHeight: 56,
    paddingHorizontal: SPACE.l,
    paddingVertical: SPACE.s,
  },
  icon: {
    width: 32,
    height: 32,
    borderRadius: RADIUS.input - 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  main: { flex: 1, flexDirection: 'row', alignItems: 'center', columnGap: SPACE.m },
  // Passt der Wert (E-Mail-Adresse) nicht mehr daneben, rutscht er ganz unter die Beschriftung.
  wrapping: { flexWrap: 'wrap' },
  texts: { flexGrow: 1, flexShrink: 1, gap: 2 },
  value: { flexShrink: 1, textAlign: 'right' },
  group: { overflow: 'hidden' },
});
