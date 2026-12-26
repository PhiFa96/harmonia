import type { SatbIssue } from '@harmonia/exercises';
import { SATB_VOICES, satbIssueBars } from '@harmonia/exercises';
import { SPACE } from '@harmonia/ui';
import { AppText, ListGroup, ListItem } from '@harmonia/ui/native';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

/** Gleicher Befund in denselben Stimmen; er steht einmal da und nennt alle Takte. */
export interface SatbFinding extends Pick<SatbIssue, 'rule' | 'severity' | 'voices'> {
  /** Betroffene Takte, ab 0 gezählt */
  readonly bars: readonly number[];
  /** Takt, in dem man die Stelle ändert */
  readonly at: number;
}

/** Fasst gleiche Befunde zusammen: In einem leeren Satz fehlt sonst jeder Ton einzeln. */
export function satbFindings(issues: readonly SatbIssue[]): readonly SatbFinding[] {
  const groups = new Map<string, SatbIssue[]>();
  for (const issue of issues) {
    const key = [issue.rule, issue.severity, ...issue.voices].join(':');
    groups.set(key, [...(groups.get(key) ?? []), issue]);
  }
  return [...groups.values()].flatMap((group) => {
    const [first] = group;
    if (!first) return [];
    const { rule, severity, voices, at } = first;
    const bars = [...new Set(group.flatMap(satbIssueBars))].sort((a, b) => a - b);
    return [{ rule, severity, voices, at, bars }];
  });
}

/** Ergebnis der Vorprüfung. Ein Befund führt zu seiner Stelle im Satz. */
export function SatbFindings({
  passed,
  findings,
  onChoose,
}: {
  readonly passed: boolean;
  readonly findings: readonly SatbFinding[];
  readonly onChoose: (index: number) => void;
}) {
  const { t } = useTranslation();
  return (
    <View testID="satb-findings" style={styles.findings}>
      <AppText aria-live="polite">
        {t(passed ? 'exercise.satbPass' : 'exercise.satbFail', { count: findings.length })}
      </AppText>
      {findings.length ? (
        <ListGroup>
          {findings.map(({ rule, severity, voices, bars }, index) => {
            const place = [
              t('exercise.satbBars', {
                count: bars.length,
                bars: bars.map((bar) => bar + 1).join(', '),
              }),
              // Wie in der Partitur von oben nach unten
              SATB_VOICES.filter((voice) => voices.includes(voice))
                .map((voice) => t(`exercise.satb_${voice}`))
                .join(', '),
            ].join(' · ');
            const reason = t('exercise.satbReason', {
              severity: t(`exercise.satb_${severity}`),
              reason: t(`exercise.satbRule_${rule}`),
            });
            return (
              <ListItem
                key={index}
                icon={severity === 'error' ? 'alert' : 'bulb'}
                label={place}
                description={reason}
                last={index === findings.length - 1}
                onPress={() => {
                  onChoose(index);
                }}
              />
            );
          })}
        </ListGroup>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({ findings: { gap: SPACE.s } });
