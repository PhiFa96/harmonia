import type { ChoirItem, Voice } from '@harmonia/exercises';
import { choirKeyName, choirScore } from '@harmonia/exercises';
import { followSteps, layoutScore } from '@harmonia/notation';
import type { ScoreViewProps } from '@harmonia/notation/native';
import { SPACE } from '@harmonia/ui';
import { AppText, Chip } from '@harmonia/ui/native';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { useMusicLocale } from '@/i18n';
import { FollowedScore } from './followed-score';
import { ScoreFit } from './score-fit';

const LAYOUT_OPTIONS = { endBarline: 'final', alignStaves: true } as const;
/** Innenrand des Notenbilds aus ScoreView (Notenlinienabstände) */
const SCORE_PADDING = 1;

/** Name des Stücks mit Stimme, Tonart und Tempo */
export function ChoirHeading({
  item,
  onStage = false,
}: {
  readonly item: ChoirItem;
  readonly onStage?: boolean;
}) {
  const { t } = useTranslation();
  const locale = useMusicLocale();
  const tone = onStage ? 'hero' : 'neutral';
  return (
    <View style={styles.heading}>
      <AppText variant="title2" tone={onStage ? 'onHero' : 'default'} style={styles.title}>
        {t(item.params.piece === 'home' ? 'exercise.choirHome' : 'exercise.choirArch')}
      </AppText>
      <View style={styles.facts}>
        <Chip tone={tone} label={t(`exercise.satb_${item.params.voice}`)} />
        <View testID="choir-key">
          <Chip tone={tone} label={t('exercise.choirKey', { key: choirKeyName(item, locale) })} />
        </View>
        <Chip tone={tone} icon="metronome" label={t('exercise.choirTempo', { bpm: item.bpm })} />
      </View>
    </View>
  );
}

/** Chornoten zum Mitlesen: Die Markierung steht unter der Note, die gerade dran ist. */
export function ChoirScoreView({
  item,
  voice,
  note,
  marks,
  onStage = false,
}: {
  readonly item: ChoirItem;
  /** Nur diese Stimme statt der ganzen Partitur */
  readonly voice?: Voice;
  /** Laufende Note ab 0; −1 ohne Markierung */
  readonly note: number;
  readonly marks?: Pick<ScoreViewProps, 'highlights' | 'highlightLabels'>;
  readonly onStage?: boolean;
}) {
  const { score, steps, width } = useMemo(() => {
    const source = voice ? choirScore(item, voice) : item.score;
    return {
      score: source,
      steps: followSteps(source, item.bpm, LAYOUT_OPTIONS),
      width: layoutScore(source, LAYOUT_OPTIONS).width + 2 * SCORE_PADDING,
    };
  }, [item, voice]);
  const step = steps[note];
  return (
    <ScoreFit width={width} min={8} max={11} focus={step?.x1}>
      {(staffSpace) => (
        <FollowedScore
          score={score}
          step={step}
          staffSpace={staffSpace}
          layoutOptions={LAYOUT_OPTIONS}
          onStage={onStage}
          {...(marks ? { marks } : {})}
        />
      )}
    </ScoreFit>
  );
}

const styles = StyleSheet.create({
  heading: { alignItems: 'center', gap: SPACE.s },
  title: { textAlign: 'center' },
  facts: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: SPACE.xs + 2 },
});
