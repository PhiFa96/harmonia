import { countedTotal, PASS_PERCENT } from '@harmonia/content';
import type { LessonProgress } from '@harmonia/content';
import { AppText } from '@harmonia/ui/native';
import { useTranslation } from 'react-i18next';
import { StyleSheet } from 'react-native';

export function LessonCompletionStatus({
  progress,
  minimumChoirCorrect,
  onHero = false,
}: {
  readonly progress: LessonProgress;
  readonly minimumChoirCorrect?: 1 | undefined;
  /** Mittig und hell auf der violetten Bühne des Ergebnisses */
  readonly onHero?: boolean;
}) {
  const { t } = useTranslation();
  const choirMissing = minimumChoirCorrect && (progress.choirCorrect ?? 0) < minimumChoirCorrect;
  return (
    <>
      <AppText
        tone={onHero ? 'onHero' : progress.passed ? 'success' : 'default'}
        style={onHero ? styles.center : null}
        aria-live="polite"
      >
        {t(
          progress.passed
            ? 'path.passed'
            : choirMissing
              ? 'path.choirRequiredResult'
              : 'path.failed',
          {
            correct: progress.eligibleCorrect,
            total: countedTotal(progress),
            percent: PASS_PERCENT,
          },
        )}
      </AppText>
      {minimumChoirCorrect ? (
        <AppText tone={onHero ? 'onHeroMuted' : 'default'} style={onHero ? styles.center : null}>
          {t('path.choirProgress', { count: progress.choirCorrect ?? 0 })}
        </AppText>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({ center: { textAlign: 'center' } });
