import type { Piece } from '@harmonia/content';
import { parseScore, singleVoice } from '@harmonia/notation';
import { ScoreView } from '@harmonia/notation/native';
import { SPACE } from '@harmonia/ui';
import { AppText, KeyCard, MusicText, useUiTheme } from '@harmonia/ui/native';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

/** So viele Takte reichen auch auf einer breiten Karte bis über den Rand. */
const OPENING_MEASURES = 7;
const LAYOUT_OPTIONS = { endBarline: 'none' } as const;

/** Karte eines Stücks mit seinem Notenanfang, wie in einem Werkverzeichnis. */
export function PieceCard({
  piece,
  title,
  work,
  onPress,
}: {
  readonly piece: Piece;
  readonly title: string;
  readonly work: string;
  readonly onPress: () => void;
}) {
  const { t } = useTranslation();
  const { colors } = useUiTheme();
  const opening = useMemo(() => {
    const { staves } = singleVoice(parseScore(piece.score), 0, 0);
    return {
      staves: staves.map((staff) => ({
        ...staff,
        measures: staff.measures.slice(0, OPENING_MEASURES),
      })),
    };
  }, [piece.score]);
  return (
    <KeyCard
      label={title}
      face={colors.surface}
      edge={colors.surfaceEdge}
      border={colors.surfaceEdge}
      onPress={onPress}
      style={styles.card}
    >
      <View style={styles.texts}>
        <AppText variant="small" tone="primary">
          {t('pieces.by', { composer: piece.composer, year: piece.year })}
        </AppText>
        <MusicText variant="title3">{title}</MusicText>
        <AppText variant="footnote" tone="muted">
          {work}
        </AppText>
      </View>
      {/* Der Notenanfang läuft rechts aus der Karte hinaus: Das Stück geht weiter. */}
      <View aria-hidden importantForAccessibility="no-hide-descendants" style={styles.opening}>
        <View style={styles.notes}>
          <ScoreView
            score={opening}
            staffSpace={8}
            color={colors.text}
            layoutOptions={LAYOUT_OPTIONS}
          />
        </View>
      </View>
    </KeyCard>
  );
}

const styles = StyleSheet.create({
  card: { flexGrow: 1, gap: SPACE.m, paddingVertical: SPACE.l },
  texts: { gap: 2, paddingHorizontal: SPACE.l },
  opening: { marginTop: 'auto', height: 88, overflow: 'hidden', paddingLeft: SPACE.s },
  notes: { flex: 1, flexDirection: 'row', alignItems: 'center' },
});
