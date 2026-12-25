// Knopf: sechs Varianten, zwei Größen. Alle außer „ghost“ sind Tasten mit Unterkante (key-surface.tsx).

import type { Ref } from 'react';
import type { StyleProp, ViewInstance, ViewStyle } from 'react-native';
import { Platform, StyleSheet, Text } from 'react-native';

import type { ColorTokens } from '../tokens.ts';
import { FONT_FAMILIES, SPACE, TOUCH } from '../tokens.ts';
import type { IconName } from './icons.tsx';
import { Icon } from './icons.tsx';
import { KeySurface } from './key-surface.tsx';
import { accidentalText } from './music-text.tsx';
import { useUiTheme } from './theme.tsx';

/** `hero` ist die weiße Taste auf einer violetten Bühne (stage.tsx). */
export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'success' | 'danger' | 'hero';

export interface ButtonProps {
  /** Ziel für den Fokus, z. B. „Weiter“ nach dem Prüfen */
  readonly ref?: Ref<ViewInstance>;
  readonly label: string;
  /** Vollständige Beschriftung für assistive Eingaben; Standard: sichtbares label. */
  readonly accessibilityLabel?: string;
  readonly onPress?: () => void;
  /** Standard: primary */
  readonly variant?: ButtonVariant;
  /** large: 56 pt (Hauptaktion), medium: 48 pt. Standard: large */
  readonly size?: 'large' | 'medium';
  readonly disabled?: boolean;
  /** Auswahlzustand bei Knöpfen für eine feste Auswahl: Die gewählte Taste bleibt gedrückt. */
  readonly selected?: boolean;
  /** Symbol vor der Beschriftung */
  readonly icon?: IconName;
  readonly accessibilityHint?: string;
  readonly style?: StyleProp<ViewStyle>;
  readonly testID?: string;
}

interface Look {
  readonly face: string;
  readonly foreground: string;
  readonly border?: string;
  readonly edge?: string;
}

function look(variant: ButtonVariant, c: ColorTokens, disabled: boolean, chosen: boolean): Look {
  if (disabled) {
    // Die Kante bleibt unsichtbar stehen: Sonst rückt der Knopf beim Umschalten um ihre Höhe.
    return variant === 'ghost'
      ? { face: 'transparent', foreground: c.textMuted }
      : { face: c.sunken, foreground: c.textMuted, edge: 'transparent' };
  }
  if (chosen) {
    return { face: c.primarySoft, foreground: c.primaryText, border: c.primary, edge: c.primary };
  }
  switch (variant) {
    case 'primary':
      return { face: c.primary, foreground: c.onPrimary, edge: c.primaryEdge };
    case 'secondary':
      return {
        face: c.surface,
        foreground: c.primaryText,
        border: c.surfaceEdge,
        edge: c.surfaceEdge,
      };
    case 'ghost':
      return { face: 'transparent', foreground: c.primaryText };
    case 'success':
      return { face: c.success, foreground: c.onSuccess, edge: c.successEdge };
    case 'danger':
      return { face: c.danger, foreground: c.onDanger, edge: c.dangerEdge };
    case 'hero':
      return { face: c.onHero, foreground: c.heroDeep, edge: c.onHeroMuted };
  }
}

export function Button({
  ref,
  label,
  accessibilityLabel = label,
  onPress,
  variant = 'primary',
  size = 'large',
  disabled = false,
  selected,
  icon,
  accessibilityHint,
  style,
  testID,
}: ButtonProps) {
  const { colors } = useUiTheme();
  const { face, foreground, border, edge } = look(variant, colors, disabled, selected === true);
  return (
    <KeySurface
      ref={ref}
      role="button"
      aria-label={accessibilityLabel}
      aria-disabled={disabled}
      {...(selected === undefined
        ? {}
        : Platform.OS === 'web'
          ? { 'aria-pressed': selected }
          : { accessibilityState: { selected, disabled } })}
      {...(accessibilityHint === undefined ? {} : { accessibilityHint })}
      {...(testID === undefined ? {} : { testID })}
      disabled={disabled}
      {...(onPress === undefined ? {} : { onPress })}
      face={face}
      edge={edge}
      border={border}
      held={selected === true && !disabled}
      style={[
        styles.base,
        { minHeight: size === 'large' ? TOUCH.buttonLarge : TOUCH.buttonMedium },
        style,
      ]}
    >
      {icon ? <Icon name={icon} color={foreground} size={22} /> : null}
      <Text style={[styles.label, { color: foreground }]}>
        {accidentalText(label, LABEL.fontSize, LABEL.lineHeight)}
      </Text>
    </KeySurface>
  );
}

const LABEL = { fontSize: 17, lineHeight: 22 } as const;

const styles = StyleSheet.create({
  base: {
    // In einer umbrechenden Reihe bricht eine lange Beschriftung um, statt über den Rand zu laufen.
    maxWidth: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACE.s,
    paddingHorizontal: SPACE.xl,
    paddingVertical: SPACE.s,
  },
  label: {
    ...LABEL,
    fontFamily: FONT_FAMILIES.bold,
    textAlign: 'center',
    flexShrink: 1,
  },
});
