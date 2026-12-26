// Eingabefeld: Beschriftung darüber, darunter das Feld mit deutlichem Rahmen, der beim Schreiben violett wird.

import type { Ref } from 'react';
import { useState } from 'react';
import type { StyleProp, TextInputInstance, TextInputProps, TextStyle } from 'react-native';
import { StyleSheet, TextInput, View } from 'react-native';

import { RADIUS, SPACE, TOUCH, TYPOGRAPHY } from '../tokens.ts';
import { AppText } from './text.tsx';
import { useUiTheme } from './theme.tsx';

export interface TextFieldProps extends Omit<
  TextInputProps,
  'accessibilityLabel' | 'aria-label' | 'placeholderTextColor' | 'style'
> {
  readonly ref?: Ref<TextInputInstance>;
  /** Steht über dem Feld und benennt es für den Screenreader */
  readonly label: string;
  /** Kurzer Zusatz hinter der Beschriftung, z. B. „Pflichtangabe“ */
  readonly detail?: string;
  /** Erklärung zwischen Beschriftung und Feld */
  readonly hint?: string;
  readonly inputStyle?: StyleProp<TextStyle>;
}

export function TextField({
  ref,
  label,
  detail,
  hint,
  inputStyle,
  editable = true,
  multiline = false,
  onFocus,
  onBlur,
  ...input
}: TextFieldProps) {
  const { colors } = useUiTheme();
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.field}>
      <View style={styles.texts}>
        <AppText variant="small">
          {label}
          {detail === undefined ? null : (
            <AppText variant="footnote" tone="muted">{` · ${detail}`}</AppText>
          )}
        </AppText>
        {hint === undefined ? null : (
          <AppText variant="footnote" tone="muted">
            {hint}
          </AppText>
        )}
      </View>
      <TextInput
        {...input}
        {...(ref === undefined ? {} : { ref })}
        aria-label={label}
        editable={editable}
        multiline={multiline}
        placeholderTextColor={colors.textMuted}
        onFocus={(event) => {
          setFocused(true);
          onFocus?.(event);
        }}
        onBlur={(event) => {
          setFocused(false);
          onBlur?.(event);
        }}
        style={[
          styles.input,
          multiline ? styles.multiline : null,
          {
            color: editable ? colors.text : colors.textMuted,
            backgroundColor: editable ? colors.surface : colors.sunken,
            borderColor: focused ? colors.primary : colors.borderStrong,
          },
          focused ? { boxShadow: `0px 0px 0px 4px ${colors.primarySoft}` } : null,
          inputStyle,
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: SPACE.s },
  texts: { gap: SPACE.xs / 2 },
  input: {
    ...TYPOGRAPHY.body,
    minHeight: TOUCH.buttonLarge,
    paddingHorizontal: SPACE.l,
    paddingVertical: SPACE.m,
    borderRadius: RADIUS.input,
    borderWidth: 2,
  },
  multiline: { minHeight: SPACE.xxxl * 2, textAlignVertical: 'top' },
});
