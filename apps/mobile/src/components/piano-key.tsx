import type { PianoKey } from '@harmonia/notation';
import { COLORS, RADIUS, SPACE } from '@harmonia/ui';
import { Icon, MusicText, moveTo, useUiTheme } from '@harmonia/ui/native';
import type { ReactNode } from 'react';
import { memo, useEffect } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';

/** `now`: der Ton, um den es gerade geht; gelb wie seine Note */
export type KeyStatus = 'active' | 'correct' | 'wrong' | 'now';

/** Weiße Tasten bleiben auch im Dunkelmodus weiß: Ein Klavier hat nur ein Erscheinungsbild. */
export const PIANO_COLORS = COLORS.light;

/** So tief sinkt eine gedrückte Taste (pt); ihre dunkle Kante verschwindet dabei fast ganz. */
export const KEY_TRAVEL = 4;
/** Schmaler passt kein Tonname mehr auf eine schwarze Taste (pt). */
const LABEL_WIDTH = 26;

const STATUS_ICONS = { active: 'target', correct: 'check', wrong: 'close', now: 'note' } as const;

interface Props {
  readonly pianoKey: PianoKey;
  readonly height: number;
  readonly held: boolean;
  readonly selected: boolean;
  readonly status: KeyStatus | undefined;
  readonly label: string;
  readonly spoken: string;
  readonly disabled: boolean;
  readonly onPress: (midi: number) => void;
}

export interface KeyLook {
  readonly face: string;
  readonly edge: string;
  readonly text: string;
}

export function plainKey(black: boolean): KeyLook {
  const c = PIANO_COLORS;
  return black
    ? { face: c.text, edge: c.borderStrong, text: c.surface }
    : { face: c.surface, edge: c.borderStrong, text: c.textMuted };
}

/** Gedrückt oder im Bild markiert */
export const MARKED_KEY: KeyLook = {
  face: PIANO_COLORS.primary,
  edge: PIANO_COLORS.primaryEdge,
  text: PIANO_COLORS.onPrimary,
};

/** Klingt gerade beim Abspielen eines Beispiels: gelb wie die Note auf dem Band */
export const SOUNDING_KEY: KeyLook = {
  face: PIANO_COLORS.accent,
  edge: PIANO_COLORS.accentEdge,
  text: PIANO_COLORS.onAccent,
};

function keyLook({ held, selected, status, pianoKey }: Props): KeyLook {
  const c = PIANO_COLORS;
  if (status === 'now') return SOUNDING_KEY;
  if (held) return MARKED_KEY;
  if (status === 'correct') return { face: c.success, edge: c.successEdge, text: c.onSuccess };
  if (status === 'wrong') return { face: c.danger, edge: c.dangerEdge, text: c.onDanger };
  if (selected || status === 'active')
    return { face: c.primarySoft, edge: c.primary, text: c.primaryText };
  return plainKey(pianoKey.black);
}

/** Form einer Taste, zum Spielen wie im Lernbild */
export function keyFace(black: boolean, look: KeyLook) {
  return [
    styles.face,
    black ? styles.black : null,
    { backgroundColor: look.face, borderColor: look.edge },
  ];
}

/** Gehäuse der Klaviatur: oben ein Filzstreifen wie über den Tasten eines Klaviers. */
export function PianoFrame({ children }: { readonly children: ReactNode }) {
  return (
    <View style={styles.frame}>
      <View aria-hidden style={styles.felt} />
      {children}
    </View>
  );
}

/** Eine Klaviertaste: Sie sinkt beim Drücken ein und zeigt Auswahl und Ergebnis mit Farbe und Zeichen. */
export const KeyboardKey = memo(function KeyboardKey(props: Props) {
  const { pianoKey, height, held, selected, status, label, spoken, disabled, onPress } = props;
  const { black, left, width, midi } = pianoKey;
  const { reduceMotion } = useUiTheme();
  const pressed = useSharedValue(0);
  useEffect(() => {
    pressed.value = moveTo(held ? 1 : 0, 'firm', reduceMotion);
  }, [held, pressed, reduceMotion]);
  const animation = useAnimatedStyle(() => ({
    transform: [{ translateY: reduceMotion ? 0 : pressed.value * KEY_TRAVEL }],
  }));
  const look = keyLook(props);
  const mark = status ? STATUS_ICONS[status] : 'target';
  return (
    <Animated.View style={[styles.key, { left, width, height, zIndex: black ? 2 : 1 }, animation]}>
      <Pressable
        testID={`piano-key-${String(midi)}`}
        {...(Platform.OS === 'web' ? { dataSet: { focus: 'key' } } : {})}
        role="button"
        aria-label={spoken}
        aria-pressed={held || selected}
        aria-disabled={disabled}
        disabled={disabled}
        onPress={() => {
          onPress(midi);
        }}
        style={keyFace(black, look)}
      >
        <View pointerEvents="none" aria-hidden style={styles.label}>
          {held || selected || status ? (
            <Icon name={mark} color={look.text} size={black ? 18 : 22} strokeWidth={2.4} />
          ) : null}
          {label && (!black || width >= LABEL_WIDTH) ? (
            <MusicText
              variant="footnote"
              numberOfLines={1}
              maxFontSizeMultiplier={1.2}
              style={[styles.name, { color: look.text }]}
            >
              {label}
            </MusicText>
          ) : null}
        </View>
      </Pressable>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  frame: { borderRadius: RADIUS.input, overflow: 'hidden' },
  felt: { height: 8, backgroundColor: PIANO_COLORS.heroDeep },
  key: { position: 'absolute', top: 0 },
  face: {
    flex: 1,
    borderWidth: 1,
    borderTopWidth: 0,
    borderBottomWidth: KEY_TRAVEL + 1,
    borderBottomLeftRadius: RADIUS.mark,
    borderBottomRightRadius: RADIUS.mark,
    justifyContent: 'flex-end',
  },
  black: { borderBottomLeftRadius: 6, borderBottomRightRadius: 6 },
  label: { gap: SPACE.xs, alignItems: 'center', paddingBottom: SPACE.s },
  name: { textAlign: 'center' },
});
