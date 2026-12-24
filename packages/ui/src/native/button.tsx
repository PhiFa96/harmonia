// Knopf: sechs Varianten, zwei Größen. Alle außer „ghost“ sind Tasten mit Unterkante (key-surface.tsx).

import type { StyleProp, ViewStyle } from 'react-native';
import { Platform, StyleSheet, Text } from 'react-native';

import type { ColorTokens } from '../tokens.ts';
import { FONT_FAMILIES, SPACE, TOUCH } from '../tokens.ts';
import type { IconName } from './icons.tsx';
import { Icon } from './icons.tsx';
import { KeySurface } from './key-surface.tsx';
import { useUiTheme } from './theme.tsx';

/** `hero` ist die weiße Taste auf einer violetten Bühne (stage.tsx). */
export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'success' | 'danger' | 'hero';

export interface ButtonProps {
  readonly label: string;
  /** Vollständige Beschriftung für assistive Eingaben; Standard: sichtbares label. */
  readonly accessibilityLabel?: string;
  readonly onPress?: () => void;
  /** Standard: primary */
  readonly variant?: ButtonVariant;
  /** large: 56 pt (Hauptaktion), medium: 48 pt. Standard: large */
  readonly size?: 'large' | 'medium';
  readonly disabled?: boolean;
  /** Auswahlzustand bei Knöpfen für eine feste Auswahl. */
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

function look(variant: ButtonVariant, c: ColorTokens, disabled: boolean): Look {
  if (disabled) {
    return { face: variant === 'ghost' ? 'transparent' : c.sunken, foreground: c.textMuted };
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
  const { face, foreground, border, edge } = look(variant, colors, disabled);
  return (
    <KeySurface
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
      style={[
        styles.base,
        { minHeight: size === 'large' ? TOUCH.buttonLarge : TOUCH.buttonMedium },
        style,
      ]}
    >
      {icon ? <Icon name={icon} color={foreground} size={22} /> : null}
      <Text style={[styles.label, { color: foreground }]}>{label}</Text>
    </KeySurface>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACE.s,
    paddingHorizontal: SPACE.xl,
    paddingVertical: SPACE.s,
  },
  label: {
    fontFamily: FONT_FAMILIES.bold,
    fontSize: 17,
    lineHeight: 22,
    textAlign: 'center',
    flexShrink: 1,
  },
});
