import type { RhythmItem } from '@harmonia/exercises';
import { rhythmBeatCount, rhythmMeasureMs, rhythmTolerance } from '@harmonia/exercises';
import { StyleSheet, View } from 'react-native';

export interface TrackMark {
  /** Zeit nach dem Taktbeginn */
  readonly ms: number;
  readonly color: string;
  /** Hohler Notenkopf, z. B. für einen fehlenden Anschlag */
  readonly hollow?: boolean;
}

/**
 * Der Takt als einzelne Notenlinie wie beim Schlagzeug: kurze Striche für die Grundschläge, Notenköpfe dort,
 * wo etwas anfängt. Reine Ansicht; dieselben Angaben stehen daneben als Text.
 */
export function RhythmTrack({
  item,
  marks,
  line,
}: {
  readonly item: RhythmItem;
  readonly marks: readonly TrackMark[];
  readonly line: string;
}) {
  const measure = rhythmMeasureMs(item);
  // Links bleibt Platz für Anschläge, die kurz vor der Eins kommen und noch zählen.
  const early = rhythmTolerance(item);
  const place = (ms: number) =>
    `${String((100 * Math.min(measure, Math.max(-early, ms) + early)) / (measure + early))}%` as const;
  const beats = rhythmBeatCount(item);
  return (
    <View aria-hidden importantForAccessibility="no-hide-descendants" style={styles.track}>
      <View style={[styles.line, { backgroundColor: line }]} />
      {Array.from({ length: beats }, (_, index) => (
        <View
          key={`beat-${String(index)}`}
          style={[
            styles.beat,
            index === 0 && styles.first,
            { left: place((index * measure) / beats), backgroundColor: line },
          ]}
        />
      ))}
      <View style={[styles.beat, styles.first, styles.end, { backgroundColor: line }]} />
      {marks.map(({ ms, color, hollow }, index) => (
        <View
          key={index}
          style={[
            styles.head,
            { left: place(ms), borderColor: color },
            hollow ? null : { backgroundColor: color },
          ]}
        />
      ))}
    </View>
  );
}

const HEAD = 16;
const styles = StyleSheet.create({
  track: { height: 32, marginHorizontal: HEAD / 2 },
  line: { position: 'absolute', left: 0, right: 0, top: 15, height: 2, borderRadius: 1 },
  beat: { position: 'absolute', top: 11, width: 2, height: 10, marginLeft: -1 },
  first: { top: 6, height: 20 },
  end: { right: 0 },
  head: {
    position: 'absolute',
    top: 10,
    width: HEAD,
    height: 12,
    marginLeft: -HEAD / 2,
    borderRadius: 8,
    borderWidth: 2.5,
    transform: [{ rotate: '-20deg' }],
  },
});
