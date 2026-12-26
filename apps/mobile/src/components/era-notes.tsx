// Kleine Notengruppen in der Schreibweise einer Epoche: Quadratnoten, Rauten, Basstöne mit einer Ziffer und
// Achtel mit Balken. Schmuckzeichen der Zeitreise, auf dem Notenband der Bühne und in einer Kachel.

import type { HistoryEraId } from '@harmonia/content';
import { drawElement } from '@harmonia/notation/native';
import type { Wave } from '@harmonia/ui';
import { RADIUS, ribbonPoint, staffOffset, staffPath } from '@harmonia/ui';
import { useUiTheme } from '@harmonia/ui/native';
import { StyleSheet, View } from 'react-native';
import Svg, { G, Path } from 'react-native-svg';

interface Group {
  readonly glyph: string;
  /** Breite des Notenkopfs und Abstand der Noten (Linienabstände) */
  readonly head: number;
  readonly spacing: number;
  /** Tonschritte über der untersten Linie */
  readonly positions: readonly number[];
  /** Rückt die Gruppe in der Kachel nach unten (Linienabstände), damit Hälse und Ziffern hineinpassen. */
  readonly drop: number;
}

const GROUPS: Readonly<Record<HistoryEraId, Group>> = {
  medieval: { glyph: '\uE990', head: 0.64, spacing: 1.5, positions: [2, 3, 4, 6], drop: -0.5 },
  renaissance: { glyph: '\uE95F', head: 1.28, spacing: 2, positions: [3, 4, 5], drop: 0.7 },
  baroque: { glyph: '\uE1D6', head: 1.18, spacing: 2.4, positions: [6, 7], drop: 0.4 },
  classical: { glyph: '\uE0A4', head: 1.18, spacing: 1.75, positions: [0, 1, 2, 0], drop: 0.1 },
};
/** Ziffer 6 des Generalbasses: Zeichen, Breite, Größe und Höhe über der Mittellinie */
const FIGURE = { glyph: '\uEA5B', width: 0.94, scale: 1.35, offset: 2.6 } as const;
/** Oberkante der Hälse und Dicke von Hals und Balken bei den Achteln der Klassik */
const BEAM = { position: 8.6, stem: 0.13, thickness: 0.5 } as const;

/** Der gregorianische Choral stand auf vier Linien, die fünfte kam später dazu. */
export const chantLines = [-2, -1, 0, 1] as const;

export function EraNotes({
  era,
  wave,
  at,
  gap,
  color,
}: {
  readonly era: HistoryEraId;
  readonly wave: Wave;
  /** Mitte der Gruppe in Laufrichtung (pt) */
  readonly at: number;
  readonly gap: number;
  readonly color: string;
}) {
  const { glyph, head, spacing, positions } = GROUPS[era];
  const along = positions.map(
    (_, index) => at + (index - (positions.length - 1) / 2) * spacing * gap,
  );
  const sign = (text: string, width: number, size: number, where: number, offset: number) => {
    const { x, y, angle } = ribbonPoint(wave, where, offset);
    return (
      <G
        key={`${text}:${where.toFixed(1)}`}
        transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${angle.toFixed(1)})`}
      >
        {drawElement(
          // Bei SMuFL-Schriften ist ein Geviert vier Linienabstände hoch.
          { kind: 'text', text, x: (-width * size) / 2, y: 0, fontSize: 4 * size },
          0,
          color,
          'Bravura',
        )}
      </G>
    );
  };
  return (
    <>
      {positions.map((position, index) =>
        sign(glyph, head, gap, along[index] ?? at, staffOffset(position, gap)),
      )}
      {era === 'baroque'
        ? along.map((where) =>
            sign(FIGURE.glyph, FIGURE.width, gap * FIGURE.scale, where, FIGURE.offset * gap),
          )
        : null}
      {era === 'classical' ? (
        <Beam wave={wave} along={along} positions={positions} head={head} gap={gap} color={color} />
      ) : null}
    </>
  );
}

/** Hälse nach oben und ein Balken darüber */
function Beam({
  wave,
  along,
  positions,
  head,
  gap,
  color,
}: {
  readonly wave: Wave;
  readonly along: readonly number[];
  readonly positions: readonly number[];
  readonly head: number;
  readonly gap: number;
  readonly color: string;
}) {
  const stem = Math.max(1.4, BEAM.stem * gap);
  const point = (where: number, position: number) => {
    const { x, y } = ribbonPoint(wave, where + (head * gap - stem) / 2, staffOffset(position, gap));
    return `${x.toFixed(1)} ${y.toFixed(1)}`;
  };
  const top = BEAM.position - BEAM.thickness;
  return (
    <>
      <Path
        d={along
          .map((where, index) => `M${point(where, positions[index] ?? 0)}L${point(where, top)}`)
          .join('')}
        stroke={color}
        strokeWidth={stem}
      />
      <Path
        d={`M${along.map((where) => point(where, top)).join('L')}`}
        stroke={color}
        strokeWidth={BEAM.thickness * gap}
        strokeLinecap="square"
        fill="none"
      />
    </>
  );
}

const TILE = { size: 64, gap: 7 } as const;

/** Kachel mit den Noten einer Epoche, das Erkennungszeichen einer Station */
export function EraMark({ era }: { readonly era: HistoryEraId }) {
  const { colors } = useUiTheme();
  const { size, gap } = TILE;
  const wave: Wave = {
    axis: 'x',
    center: size / 2 + GROUPS[era].drop * gap,
    amplitude: 0,
    length: size,
    phase: 0,
  };
  return (
    <View aria-hidden style={[styles.tile, { backgroundColor: colors.primarySoft }]}>
      <Svg width={size} height={size}>
        <Path
          d={staffPath(wave, 0, size, gap, undefined, era === 'medieval' ? chantLines : undefined)}
          stroke={colors.primary}
          strokeOpacity={0.35}
          strokeWidth={1.2}
        />
        <EraNotes era={era} wave={wave} at={size / 2} gap={gap} color={colors.primary} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    width: TILE.size,
    height: TILE.size,
    borderRadius: RADIUS.control,
    overflow: 'hidden',
  },
});
