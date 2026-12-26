// Erkennungszeichen einer Person. Namen zeigt die App Freunden nicht; dafür ergibt jede Kontokennung
// vier Töne, die auf beiden Geräten gleich aussehen und die man sich zurufen kann.

import { createRng, signatureNoteLabel } from '@harmonia/exercises';
import type { MusicLocale } from '@harmonia/i18n';
import { glyphMetrics } from '@harmonia/notation';
import { RADIUS } from '@harmonia/ui';
import { useUiTheme } from '@harmonia/ui/native';
import { StyleSheet, View } from 'react-native';
import Svg, { Ellipse, Path, Text as SvgText } from 'react-native-svg';

const NOTES = 4;
/** Töne im Violinschlüssel von der untersten bis zur obersten Linie */
const LETTERS = ['E', 'F', 'G', 'A', 'B', 'C', 'D', 'E', 'F'] as const;

/** Stufen über der untersten Linie: immer dieselben je Kennung, nie zweimal derselbe Ton nacheinander */
export function motifOf(id: string): readonly number[] {
  const rng = createRng(id);
  const motif = [rng.int(0, LETTERS.length - 1)];
  while (motif.length < NOTES)
    motif.push(((motif.at(-1) ?? 0) + rng.int(1, LETTERS.length - 1)) % LETTERS.length);
  return motif;
}

/** Dieselben Töne als Text, z. B. „A–E–H–F“ */
export function motifNames(id: string, locale: MusicLocale): string {
  return motifOf(id)
    .map((position) => signatureNoteLabel({ letter: LETTERS[position] ?? 'E', alter: 0 }, locale))
    .join('–');
}

const GAP = 5;
const SIZE = { width: 84, height: 52 } as const;
const BOTTOM = SIZE.height / 2 + 2 * GAP;
const CLEF = 8;
const FIRST = 35;
const STEP = 13;

/** Kleines Notenbild zur Kennung; das eigene steht auf violettem Grund. */
export function FriendMotif({ id, own = false }: { readonly id: string; readonly own?: boolean }) {
  const { colors } = useUiTheme();
  const ink = own ? colors.onPrimary : colors.primary;
  return (
    <View
      aria-hidden
      style={[styles.tile, { backgroundColor: own ? colors.primary : colors.primarySoft }]}
    >
      <Svg width={SIZE.width} height={SIZE.height}>
        <Path
          d={[0, 1, 2, 3, 4]
            .map((line) => `M0 ${String(BOTTOM - line * GAP)}H${String(SIZE.width)}`)
            .join('')}
          stroke={ink}
          strokeOpacity={0.4}
          strokeWidth={1}
        />
        <SvgText
          // eslint-disable-next-line @typescript-eslint/no-deprecated -- x ist die Schnittstelle von react-native-svg
          x={CLEF}
          // eslint-disable-next-line @typescript-eslint/no-deprecated -- siehe oben
          y={BOTTOM - GAP}
          fontFamily="Bravura"
          fontSize={4 * GAP}
          fill={ink}
        >
          {String.fromCodePoint(glyphMetrics('gClef').codepoint)}
        </SvgText>
        {motifOf(id).map((position, index) => {
          const x = FIRST + index * STEP;
          const y = BOTTOM - (position * GAP) / 2;
          const side = position < 4 ? 1 : -1;
          return (
            <Path
              key={`stem-${String(index)}`}
              d={`M${String(x + side * 2.9)} ${String(y)}v${String(side * -3.2 * GAP)}`}
              stroke={ink}
              strokeWidth={1.2}
              strokeLinecap="round"
            />
          );
        })}
        {motifOf(id).map((position, index) => {
          const x = FIRST + index * STEP;
          const y = BOTTOM - (position * GAP) / 2;
          return (
            <Ellipse
              key={index}
              cx={x}
              cy={y}
              rx={3.4}
              ry={2.4}
              transform={`rotate(-20 ${String(x)} ${String(y)})`}
              fill={ink}
            />
          );
        })}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { width: SIZE.width, height: SIZE.height, borderRadius: RADIUS.input, overflow: 'hidden' },
});
