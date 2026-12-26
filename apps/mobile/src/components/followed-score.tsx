import type { TextLocale } from '@harmonia/i18n';
import { engineLanguage } from '@harmonia/i18n';
import type { FollowStep, LayoutOptions, Score } from '@harmonia/notation';
import type { ScoreViewProps } from '@harmonia/notation/native';
import { ScoreView } from '@harmonia/notation/native';
import { RADIUS, SPACE, highlightColors } from '@harmonia/ui';
import { useUiTheme } from '@harmonia/ui/native';
import { StyleSheet, View } from 'react-native';
import { useLocale } from '@/i18n';

/** Innenrand des Notenbilds aus ScoreView (Notenlinienabstände) */
const SCORE_PADDING = 1;

/** Linke Kante der Markierung an einem Schritt (pt), z. B. zum Mitscrollen */
export const markerLeft = (step: FollowStep, staffSpace: number) =>
  (step.x1 + SCORE_PADDING) * staffSpace - SPACE.xs;

/** Notenbild zum Mitlesen: Die gelbe Markierung steht unter dem, was gerade klingt. */
export function FollowedScore({
  score,
  step,
  staffSpace,
  layoutOptions,
  locale: sourceLocale,
  marks,
  onStage = false,
}: {
  readonly score: Score;
  /** Der klingende Schritt aus `followPlan` oder `followSteps` mit denselben `layoutOptions` */
  readonly step: FollowStep | undefined;
  readonly staffSpace: number;
  readonly layoutOptions: LayoutOptions;
  /** Sprache und Tonnamen der Beschreibung; Standard ist die Sprache der App */
  readonly locale?: TextLocale;
  /** Hervorgehobene Noten samt ihrer Bedeutung für den Screenreader */
  readonly marks?: Pick<ScoreViewProps, 'highlights' | 'highlightLabels'>;
  /** Auf der violetten Bühne statt auf einer Karte */
  readonly onStage?: boolean;
}) {
  const { colors, scheme } = useUiTheme();
  const appLocale = useLocale();
  const locale = sourceLocale ?? appLocale;
  return (
    <View>
      {step ? (
        <View
          testID="piece-marker"
          aria-hidden
          style={[
            styles.marker,
            {
              backgroundColor: onStage ? colors.heroDeep : colors.accentSoft,
              borderColor: colors.accent,
              left: markerLeft(step, staffSpace),
              width: (step.x2 - step.x1) * staffSpace + SPACE.s,
            },
          ]}
        />
      ) : null}
      <ScoreView
        score={score}
        staffSpace={staffSpace}
        color={onStage ? colors.onHero : colors.text}
        describeOptions={engineLanguage(locale)}
        layoutOptions={layoutOptions}
        {...(marks ? { ...marks, highlightColors: highlightColors(scheme) } : {})}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  marker: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    borderRadius: RADIUS.mark,
    borderBottomWidth: 4,
  },
});
