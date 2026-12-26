import { engineLanguage } from '@harmonia/i18n';
import type { Highlight, Score } from '@harmonia/notation';
import { layoutScore } from '@harmonia/notation';
import { ScoreView } from '@harmonia/notation/native';
import { SPACE, highlightColors } from '@harmonia/ui';
import { AppText, Card, useUiTheme } from '@harmonia/ui/native';
import { useTranslation } from 'react-i18next';
import { StyleSheet } from 'react-native';
import { useMusicLocale } from '@/i18n';
import { ScoreFit } from './score-fit';

interface Props {
  readonly score: Score;
  readonly highlights?: readonly Highlight[];
  /** Standard: „So sieht die Lösung aus“ */
  readonly title?: string;
}

/** Das richtige Notenbild nach der Wertung, ganz sichtbar statt angeschnitten. */
export function SolutionCard({ score, highlights, title }: Props) {
  const { t } = useTranslation();
  const locale = useMusicLocale();
  const { colors, scheme } = useUiTheme();
  return (
    <Card padding={SPACE.s} style={styles.card}>
      <AppText variant="title3" style={styles.title}>
        {title ?? t('exercise.inputSolution')}
      </AppText>
      <ScoreFit width={layoutScore(score, { endBarline: 'final' }).width + 2}>
        {(staffSpace) => (
          <ScoreView
            score={score}
            staffSpace={staffSpace}
            color={colors.text}
            describeOptions={engineLanguage(locale)}
            layoutOptions={{ endBarline: 'final' }}
            {...(highlights
              ? {
                  highlights,
                  highlightColors: highlightColors(scheme),
                  highlightLabels: { correct: t('highlight.correct') },
                }
              : {})}
          />
        )}
      </ScoreFit>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: SPACE.xs },
  title: { paddingHorizontal: SPACE.s, paddingTop: SPACE.xs },
});
