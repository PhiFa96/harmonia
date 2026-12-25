import type { ContextItem } from '@harmonia/exercises';
import { contextSourceText, contextNotationDescription } from '@harmonia/exercises';
import { engineLanguage } from '@harmonia/i18n';
import { layoutScore } from '@harmonia/notation';
import { ScoreView } from '@harmonia/notation/native';
import { SPACE } from '@harmonia/ui';
import { MusicText, useUiTheme } from '@harmonia/ui/native';
import { View } from 'react-native';
import { useLocale } from '@/i18n';
import { ScoreFit } from './score-fit';
import { ScoreImage } from './score-image';

export function ContextQuestion({ item }: { readonly item: ContextItem }) {
  const locale = useLocale(),
    { colors } = useUiTheme();
  const score = item.source.kind === 'score' ? item.source.score : undefined;
  return (
    <View testID="context-question" style={{ gap: SPACE.m }}>
      <MusicText>{contextSourceText(item, locale)}</MusicText>
      {score ? (
        <ScoreFit
          width={layoutScore(score, { endBarline: 'final' }).width + 2}
          testID="context-score-scroll"
        >
          {(staffSpace) => (
            <ScoreImage label={contextNotationDescription(item, locale)}>
              <ScoreView
                score={score}
                color={colors.text}
                staffSpace={staffSpace}
                describeOptions={engineLanguage(locale)}
                layoutOptions={{ endBarline: 'final' }}
              />
            </ScoreImage>
          )}
        </ScoreFit>
      ) : null}
    </View>
  );
}
