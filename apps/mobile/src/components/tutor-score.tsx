import type { KnowledgeLocale } from '@harmonia/content';
import { engineLanguage } from '@harmonia/i18n';
import type { Score } from '@harmonia/notation';
import { describeScore, followSteps, layoutGrandStaff, layoutScore } from '@harmonia/notation';
import { GrandStaffView } from '@harmonia/notation/native';
import { useUiTheme } from '@harmonia/ui/native';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { EXAMPLE_BPM } from '@/exercises/play-example';
import { FollowedScore } from './followed-score';
import { ScoreFit } from './score-fit';
import { ScoreImage } from './score-image';
import { useSoundingStep } from './use-sounding-step';

const SCORE_LAYOUT = { endBarline: 'final', alignStaves: true } as const;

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
  bpm = EXAMPLE_BPM,
  startedAt = null,
  testID,
}: {
  readonly score: Score;
  /** Sprache des Gesprächs, nicht die der App */
  readonly locale: KnowledgeLocale;
  readonly bpm?: number;
  /** Zeit der Audio-Uhr beim ersten Ton, solange das Beispiel klingt */
  readonly startedAt?: number | null;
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
  const steps = useMemo(
    () => (startedAt === null ? [] : followSteps(score, bpm, SCORE_LAYOUT)),
    [bpm, score, startedAt],
  );
  const onsets = useMemo(() => steps.map((step) => step.atSeconds), [steps]);
  const position = useSoundingStep(onsets, startedAt);
  const step = position === null ? undefined : steps[position];
  return (
    <ScoreFit
      width={width + 2}
      min={9}
      hint={t('lesson.scrollExample')}
      focus={step?.x1}
      {...(testID === undefined ? {} : { testID })}
    >
      {(staffSpace) => (
        <ScoreImage label={label}>
          {grand ? (
            <GrandStaffView score={score} staffSpace={staffSpace} color={colors.text} />
          ) : (
            <FollowedScore
              score={score}
              step={step}
              staffSpace={staffSpace}
              layoutOptions={SCORE_LAYOUT}
              locale={locale}
            />
          )}
        </ScoreImage>
      )}
    </ScoreFit>
  );
}
