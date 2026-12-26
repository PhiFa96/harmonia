import type { KeySurfaceProps } from '@harmonia/ui/native';
import { KeySurface, useUiTheme } from '@harmonia/ui/native';
import type { ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import { TOUCH } from '@harmonia/ui';
import type { AnswerLook, AnswerState } from './answer-look';
import { answerLook } from './answer-look';

interface Props extends Omit<KeySurfaceProps, 'face' | 'edge' | 'border' | 'held' | 'children'> {
  readonly state: AnswerState;
  readonly children: (look: AnswerLook) => ReactNode;
}

/** Taste in einer Eingabe, z. B. „Ton 3“ oder ein Kreuz. Gewählt bleibt sie gedrückt. */
export function InputKey({ state, style, children, ...rest }: Props) {
  const { colors } = useUiTheme();
  const look = answerLook(state, colors);
  return (
    <KeySurface
      {...rest}
      face={look.face}
      border={look.line}
      edge={look.edge}
      held={state === 'selected'}
      style={[styles.key, style]}
    >
      {children(look)}
    </KeySurface>
  );
}

const styles = StyleSheet.create({
  key: { minHeight: TOUCH.buttonLarge, alignItems: 'center', justifyContent: 'center' },
});
