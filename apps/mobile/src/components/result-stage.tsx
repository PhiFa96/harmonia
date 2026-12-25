import type { Wave } from '@harmonia/ui';
import { RADIUS, SPACE } from '@harmonia/ui';
import type { ChipProps } from '@harmonia/ui/native';
import { AppText, Chip, ProgressRing, StagePanel, useUiTheme } from '@harmonia/ui/native';
import type { ReactNode, RefObject } from 'react';
import type { ViewInstance } from 'react-native';
import { Platform, StyleSheet, View } from 'react-native';

export interface ResultStageProps {
  readonly title: string;
  /** Ziel für den Fokus nach dem Wechsel auf das Ergebnis */
  readonly titleRef: RefObject<ViewInstance | null>;
  /** Richtige von beantworteten Aufgaben; ohne Antworten entfällt der Ring. */
  readonly score: { readonly correct: number; readonly total: number };
  /** Vollständiger Satz zum Ergebnis; zugleich der Name des Rings */
  readonly summary: string;
  /** Belohnungen, z. B. „+15 XP“ */
  readonly chips?: readonly Pick<ChipProps, 'icon' | 'label'>[];
  /** Feiert einmal mit Noten, wenn das Ziel geschafft ist. */
  readonly celebrate: boolean;
  readonly children?: ReactNode;
}

const RING = 132;
/** Die Notenlinien laufen hinter dem Ring, der wie eine große Note darauf sitzt; der Text bleibt frei. */
const RIBBON = {
  gap: 13,
  wave: (width: number): Wave => ({
    axis: 'x',
    center: SPACE.xl + RING / 2,
    amplitude: 12,
    length: width * 1.1,
    phase: 0.6,
  }),
};

/** Ergebnis eines Durchgangs auf violetter Bühne: Ring, Überschrift, Satz, Belohnungen. */
export function ResultStage({
  title,
  titleRef,
  score,
  summary,
  chips = [],
  celebrate,
  children,
}: ResultStageProps) {
  const { colors } = useUiTheme();
  return (
    <StagePanel ribbon={RIBBON} celebrate={celebrate} style={styles.stage}>
      {score.total > 0 ? (
        <ProgressRing
          fill
          size={RING}
          thickness={14}
          value={score.correct / score.total}
          label={title}
          valueText={summary}
          color={colors.accent}
          trackColor={colors.heroDeep}
          style={[styles.ring, { backgroundColor: colors.heroDeep }]}
        >
          <AppText variant="display" role="none" style={{ color: colors.onHero }}>
            {`${String(score.correct)}/${String(score.total)}`}
          </AppText>
        </ProgressRing>
      ) : null}
      <View style={styles.texts}>
        <View
          ref={titleRef}
          aria-label={title}
          {...(Platform.OS === 'web' ? { tabIndex: -1 } : {})}
        >
          <AppText variant="title1" style={[styles.center, { color: colors.onHero }]}>
            {title}
          </AppText>
        </View>
        <AppText style={[styles.center, { color: colors.onHeroMuted }]}>{summary}</AppText>
        {children}
      </View>
      {chips.length ? (
        <View style={styles.chips}>
          {chips.map((chip) => (
            <Chip key={chip.label} tone="hero" {...chip} />
          ))}
        </View>
      ) : null}
    </StagePanel>
  );
}

const styles = StyleSheet.create({
  stage: {
    borderRadius: RADIUS.sheet,
    padding: SPACE.xl,
    gap: SPACE.l,
    alignItems: 'center',
  },
  // Dunkle Scheibe hinter der Zahl, damit die Notenlinien sie nicht kreuzen
  ring: { borderRadius: RADIUS.full },
  texts: { gap: SPACE.xs, alignItems: 'center' },
  center: { textAlign: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: SPACE.s },
});
