import { SPACE } from '@harmonia/ui';
import type { ReactNode } from 'react';
import { Children } from 'react';
import { StyleSheet, View } from 'react-native';

export interface GridProps {
  /** Spalten; 1 stellt alles untereinander */
  readonly columns: number;
  /** Mehr Luft zwischen den Zeilen, wenn die Zellen eigene Überschriften haben */
  readonly loose?: boolean;
  readonly children: ReactNode;
}

/** Raster mit gleich breiten Spalten. Die Zellen einer Zeile sind gleich hoch. */
export function Grid({ columns, loose = false, children }: GridProps) {
  const cells = Children.toArray(children);
  const rows = Array.from({ length: Math.ceil(cells.length / columns) }, (_, row) =>
    Array.from({ length: columns }, (_, column) => cells[row * columns + column]),
  );
  return (
    <View style={loose ? styles.loose : styles.grid}>
      {rows.map((row, index) => (
        <View key={index} style={styles.row}>
          {row.map((cell, column) => (
            <View key={column} style={styles.cell}>
              {cell}
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { gap: SPACE.m },
  loose: { gap: SPACE.xl },
  row: { flexDirection: 'row', gap: SPACE.m },
  cell: { flex: 1 },
});
