import type { KnowledgeLocale } from '@harmonia/content';
import { engineLanguage } from '@harmonia/i18n';
import type { Score } from '@harmonia/notation';
import { describeScore, layoutGrandStaff, layoutScore } from '@harmonia/notation';
import { GrandStaffView, ScoreView } from '@harmonia/notation/native';
import { useUiTheme } from '@harmonia/ui/native';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { ScoreFit } from './score-fit';
import { ScoreImage } from './score-image';

const SCORE_LAYOUT = { endBarline: 'final' } as const;

/** Breite als Lernbild im großen System; `null`, wenn der Satz mehr als einen Zielton zeigt */
function grandWidth(score: Score): number | null {
  try {
    return layoutGrandStaff(score).width;
  } catch {
    return null;
  }
}

/** Notenbild im Gespräch, z. B. die Aufgabe oder ein Beispiel des Tutors */
export function TutorScore({
  score,
  locale,
  testID,
}: {
  readonly score: Score;
  /** Sprache des Gesprächs, nicht die der App */
  readonly locale: KnowledgeLocale;
  readonly testID?: string;
}) {
  const { t } = useTranslation();
  const { colors } = useUiTheme();
  const { grand, width, label } = useMemo(() => {
    const learning = grandWidth(score);
    return {
      grand: learning !== null,
      width: learning ?? layoutScore(score, SCORE_LAYOUT).width,
      label: describeScore(score, engineLanguage(locale))
        .map(({ text }) => text)
        .join('; '),
    };
  }, [locale, score]);
  return (
    <ScoreFit
      width={width + 2}
      min={9}
      hint={t('lesson.scrollExample')}
      {...(testID === undefined ? {} : { testID })}
    >
      {(staffSpace) => (
        <ScoreImage label={label}>
          {grand ? (
            <GrandStaffView score={score} staffSpace={staffSpace} color={colors.text} />
          ) : (
            <ScoreView
              score={score}
              staffSpace={staffSpace}
              color={colors.text}
              layoutOptions={SCORE_LAYOUT}
            />
          )}
        </ScoreImage>
      )}
    </ScoreFit>
  );
}
