// Zeichen der App: zwei Noten mit Balken bilden ein H, die zweite Note leuchtet gelb. Maße wie in
// docs/plan/bilder/logo-zeichen.svg; tools/brand erzeugt daraus auch App-Symbol und Startbild.

import type { ColorValue, StyleProp, TextStyle, ViewStyle } from 'react-native';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Ellipse, Path } from 'react-native-svg';

import { roundedRect } from '../shape.ts';
import { COLORS, FONT_FAMILIES, SPACE } from '../tokens.ts';
import { useUiTheme } from './theme.tsx';

export interface LogoMarkProps {
  /** Kantenlänge (pt) */
  readonly size?: number;
  /** Farbe der ersten Note und des Balkens. Standard: Primärfarbe */
  readonly color?: ColorValue;
  /** Farbe der zweiten Note. Standard: Akzent */
  readonly accent?: ColorValue;
}

/** Zwei Hälse und der Balken dazwischen */
const STEMS = [
  roundedRect(31, 20, 8, 54, 1.5),
  roundedRect(65, 12, 8, 54, 1.5),
  'M31 47l42-9v11l-42 9z',
].join('');

export function LogoMark({ size = 32, color, accent }: LogoMarkProps) {
  const { colors } = useUiTheme();
  const fill = color ?? colors.primary;
  return (
    <View aria-hidden>
      <Svg width={size} height={size} viewBox="10 8 78 78">
        <Path d={STEMS} fill={fill} />
        <Ellipse cx={27} cy={75} rx={12.5} ry={9} transform="rotate(-22 27 75)" fill={fill} />
        <Ellipse
          cx={61}
          cy={67}
          rx={12.5}
          ry={9}
          transform="rotate(-22 61 67)"
          fill={accent ?? COLORS.light.accent}
        />
      </Svg>
    </View>
  );
}

export interface LogoProps extends LogoMarkProps {
  /** Name der App (aus den Übersetzungen) */
  readonly label: string;
  readonly textStyle?: StyleProp<TextStyle>;
  readonly style?: StyleProp<ViewStyle>;
}

/** Zeichen mit Namen. */
export function Logo({ label, size = 32, color, accent, textStyle, style }: LogoProps) {
  const { colors } = useUiTheme();
  return (
    <View style={[styles.row, style]}>
      <LogoMark
        size={size}
        {...(color === undefined ? {} : { color })}
        {...(accent === undefined ? {} : { accent })}
      />
      <Text
        style={[
          styles.name,
          { fontSize: size * 0.7, lineHeight: size * 0.9, letterSpacing: size * -0.014 },
          { color: color ?? colors.text },
          textStyle,
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: SPACE.s },
  name: { fontFamily: FONT_FAMILIES.extrabold },
});
