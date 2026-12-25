import type { ExerciseSession } from '@harmonia/exercises';
import { SPACE } from '@harmonia/ui';
import type { MelodyStep } from '@harmonia/ui/native';
import { AppText, MelodyProgress, ProgressBar } from '@harmonia/ui/native';
import { StyleSheet, View } from 'react-native';

/** Mit so vielen Aufgaben bleiben die Noten auf einem schmalen Handy noch unterscheidbar. */
const MELODY = { min: 3, max: 16 } as const;

function melodySteps(session: ExerciseSession, resultsHidden = false): MelodyStep[] {
  const results = new Map(
    session.records.map((record) => [record.index, record.result.correct] as const),
  );
  return session.items.map((_, index) => {
    const correct = results.get(index);
    if (correct !== undefined) return correct || resultsHidden ? 'solved' : 'missed';
    return session.skipped.includes(index) ? 'skipped' : 'open';
  });
}

/** Stand im Durchgang: eine Note je Aufgabe, darunter Einordnung und Zähler. */
export function TaskProgress({
  session,
  value,
  resultsHidden,
  label,
  text,
  note,
}: {
  readonly session: ExerciseSession;
  /**
   * Eigener Fortschritt (0 bis 1), wenn die Zahl der Aufgaben nicht feststeht. `null` zeigt nur den
   * Zähler, z. B. wenn der Spielstand schon über der Aufgabe steht.
   */
  readonly value?: number | null | undefined;
  /** In einer Prüfung sieht jede beantwortete Note gleich aus und verrät nicht, ob sie stimmt. */
  readonly resultsHidden?: boolean | undefined;
  readonly label: string;
  /** Zähler, z. B. „Aufgabe 3 von 10“ */
  readonly text: string;
  /** Woher die Aufgabe stammt, z. B. „Bekanntes festigen“ */
  readonly note?: string | undefined;
}) {
  const count = session.items.length;
  const melody = value === undefined && count >= MELODY.min && count <= MELODY.max;
  return (
    <View style={styles.progress}>
      {value === null ? null : melody ? (
        <MelodyProgress
          steps={melodySteps(session, resultsHidden)}
          current={session.index}
          label={label}
          valueText={text}
        />
      ) : (
        <ProgressBar
          value={value ?? (session.records.length + session.skipped.length) / count}
          label={label}
          valueText={text}
        />
      )}
      <ProgressLine text={text} note={note} />
    </View>
  );
}

/** Zeile unter den Noten: links die Einordnung, rechts der Zähler */
export function ProgressLine({
  text,
  note,
}: {
  readonly text: string;
  readonly note?: string | undefined;
}) {
  return (
    <View style={styles.row}>
      {note === undefined ? null : (
        <AppText variant="small" tone="muted" style={styles.note}>
          {note}
        </AppText>
      )}
      <AppText variant="small" tone="muted">
        {text}
      </AppText>
    </View>
  );
}

/** Rückblick auf eine beendete Runde: Noten, die noch hohl sind, kommen gleich noch einmal dran. */
export function RoundRecap({
  session,
  label,
  text,
}: {
  readonly session: ExerciseSession;
  readonly label: string;
  readonly text: string;
}) {
  const count = session.items.length;
  return (
    <View style={styles.progress}>
      {count >= MELODY.min && count <= MELODY.max ? (
        <MelodyProgress
          steps={melodySteps(session)}
          current={count}
          label={label}
          valueText={text}
        />
      ) : null}
      <AppText variant="title3">{text}</AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  progress: { gap: SPACE.s },
  row: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: SPACE.m },
  note: { flexShrink: 1 },
});
