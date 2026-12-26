import type { Score } from '@harmonia/notation';
import { eventBounds, layoutScore } from '@harmonia/notation';
import type { ScoreViewProps } from '@harmonia/notation/native';
import { ScoreView } from '@harmonia/notation/native';
import { highlightColors } from '@harmonia/ui';
import { useUiTheme } from '@harmonia/ui/native';
import type { ReactNode } from 'react';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { ScoreFit } from './score-fit';

/** Breite der Notenlinien (Notenlinienabstände); jede Spalte bekommt darauf gleich viel Platz. */
const STAFF_WIDTH = 32;
/** Innenrand des Notenbilds aus ScoreView (Notenlinienabstände) */
const SCORE_PADDING = 1;

/** Platz einer Spalte unter dem Notenbild in pt */
export interface ColumnPlace {
  readonly left: number;
  readonly width: number;
}

export const columnCenter = (columns: readonly ColumnPlace[], index: number) => {
  const column = columns[index];
  return column ? column.left + column.width / 2 : 0;
};

interface Props extends Omit<
  ScoreViewProps,
  'staffSpace' | 'color' | 'layoutOptions' | 'highlightColors'
> {
  /** Ein Notensystem mit einem Ereignis je Takt; Pausen bleiben freie Plätze. */
  readonly score: Score;
  /** Die Spalten sind echte Takte und bekommen Taktstriche. */
  readonly barlines?: boolean;
  /** Größter Notenlinienabstand (pt) */
  readonly max?: number;
  /** Steht unter dem Notenbild, z. B. Tonnamen oder Tasten zu den Spalten */
  readonly below?: (columns: readonly ColumnPlace[]) => ReactNode;
}

/** Notenlinien mit gleich breiten Spalten: Eine neue Note verschiebt die anderen nicht. */
export function ColumnStaff({ score, barlines = false, max = 15, below, ...view }: Props) {
  const { t } = useTranslation();
  const { colors, scheme } = useUiTheme();
  const count = score.staves[0]?.measures.length ?? 1;
  const layoutOptions = useMemo(
    () => ({ columns: { count, width: STAFF_WIDTH, barlines } }),
    [barlines, count],
  );
  const slots = useMemo(
    () => eventBounds(layoutScore(score, layoutOptions)),
    [layoutOptions, score],
  );
  return (
    <ScoreFit width={STAFF_WIDTH + 2 * SCORE_PADDING} max={max}>
      {(staffSpace) => (
        <View>
          <ScoreView
            score={score}
            staffSpace={staffSpace}
            color={colors.text}
            layoutOptions={layoutOptions}
            highlightColors={highlightColors(scheme)}
            highlightLabels={{
              correct: t('highlight.correct'),
              wrong: t('highlight.wrong'),
              active: t('highlight.active'),
            }}
            {...view}
          />
          {below?.(
            slots.map((slot) => ({
              left: (slot.x1 + SCORE_PADDING) * staffSpace,
              width: (slot.x2 - slot.x1) * staffSpace,
            })),
          )}
        </View>
      )}
    </ScoreFit>
  );
}
