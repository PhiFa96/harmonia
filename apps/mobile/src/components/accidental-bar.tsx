import type { GlyphName } from '@harmonia/notation';
import { glyphMetrics } from '@harmonia/notation';
import { SPACE, TOUCH } from '@harmonia/ui';
import { useHaptics } from '@harmonia/ui/native';
import { useTranslation } from 'react-i18next';
import { useRef } from 'react';
import { InputKey } from './input-key';
import { useWebChoiceInput } from './use-web-choice-input';
import type { ViewInstance } from 'react-native';
import { Platform, StyleSheet, View } from 'react-native';
import Svg, { Text as SvgText } from 'react-native-svg';

/** Zeichenfläche innerhalb des 2-pt-Rands */
const INNER = TOUCH.buttonMedium - 4;
const FONT_SIZE = 34;

/**
 * Zeichen und senkrechte Lage: Bravura setzt Versetzungszeichen auf die Grundlinie wie im Notensystem.
 * Damit sie auf der Taste mittig stehen, wird die Grundlinie um die Mitte der SMuFL-Box verschoben
 * (1 Notenlinienabstand = ein Viertel der Schriftgröße).
 */
function glyph(name: GlyphName) {
  const { codepoint, bBoxNE, bBoxSW } = glyphMetrics(name);
  return {
    text: String.fromCodePoint(codepoint),
    center: (bBoxNE[1] + bBoxSW[1]) / 8,
    width: bBoxNE[0] / 4,
  };
}

/** Versetzungszeichen von Doppel-b bis Doppelkreuz: Alteration, SMuFL-Zeichen (Bravura), Glossarbegriff. */
const ACCIDENTALS = [
  { alter: -2, ...glyph('accidentalDoubleFlat'), term: 'glossary:doubleFlat' },
  { alter: -1, ...glyph('accidentalFlat'), term: 'glossary:flat' },
  { alter: 0, ...glyph('accidentalNatural'), term: 'glossary:natural' },
  { alter: 1, ...glyph('accidentalSharp'), term: 'glossary:sharp' },
  { alter: 2, ...glyph('accidentalDoubleSharp'), term: 'glossary:doubleSharp' },
] as const;

/** Ein Versetzungszeichen aus der Notenschrift, auf einer Taste genau mittig. */
export function AccidentalGlyph({
  alter,
  color,
  size = FONT_SIZE,
  width,
}: {
  readonly alter: number;
  readonly color: string;
  /** Schriftgröße; ein Notenlinienabstand ist ein Viertel davon. */
  readonly size?: number;
  /** Breite der Zeichenfläche; Standard: so breit wie das Zeichen */
  readonly width?: number;
}) {
  const sign = ACCIDENTALS.find((entry) => entry.alter === alter);
  if (!sign) return null;
  const box = width ?? Math.ceil(sign.width * size) + 2;
  return (
    <View aria-hidden>
      <Svg width={box} height={INNER}>
        <SvgText
          // x/y sind bei Text die Position der Grundlinie (keine Verschiebung); die Typen
          // von react-native-svg markieren sie fälschlich als veraltet (wie in score-view.tsx)
          // eslint-disable-next-line @typescript-eslint/no-deprecated
          x={box / 2}
          // eslint-disable-next-line @typescript-eslint/no-deprecated
          y={INNER / 2 + sign.center * size}
          textAnchor="middle"
          fontFamily="Bravura"
          fontSize={size}
          fill={color}
        >
          {sign.text}
        </SvgText>
      </Svg>
    </View>
  );
}

interface AccidentalBarProps {
  /** Alteration der gewählten Note; undefined = keine Note gewählt (Leiste gesperrt). */
  readonly value: number | undefined;
  readonly disabled?: boolean;
  readonly onChange: (alter: number) => void;
}

/** Fünf Tasten von Doppel-b bis Doppelkreuz: setzen das Versetzungszeichen der gewählten Note. */
export function AccidentalBar({ value, onChange, disabled: locked = false }: AccidentalBarProps) {
  // Beschriftung der Zeichen aus dem Glossar (Kreuz/sharp …)
  const { t } = useTranslation(['translation', 'glossary']);
  const haptics = useHaptics();
  const disabled = value === undefined || locked;
  const group = useRef<ViewInstance>(null);
  useWebChoiceInput(group, {
    choices: ACCIDENTALS.map((a) => String(a.alter)),
    enabled: !disabled,
    select: (next) => {
      haptics.tap();
      onChange(Number(next));
    },
  });
  return (
    <View ref={group} role="radiogroup" aria-label={t('practice.accidentals')} style={styles.bar}>
      {ACCIDENTALS.map(({ alter, term }) => {
        const selected = value === alter;
        return (
          <InputKey
            key={alter}
            state={disabled ? 'rest' : selected ? 'selected' : 'open'}
            role="radio"
            aria-checked={selected}
            aria-disabled={disabled}
            aria-label={t(term)}
            disabled={disabled}
            {...(Platform.OS === 'web' ? { tabIndex: !disabled && selected ? 0 : -1 } : {})}
            onPress={() => {
              onChange(alter);
            }}
            style={styles.key}
          >
            {(look) => <AccidentalGlyph alter={alter} color={look.text} width={INNER} />}
          </InputKey>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', gap: SPACE.s },
  key: { flex: 1, minWidth: TOUCH.min, minHeight: TOUCH.buttonMedium },
});
