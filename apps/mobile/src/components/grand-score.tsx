import type { Score } from '@harmonia/notation';
import { eventBounds, followSteps, layoutScore } from '@harmonia/notation';
import type { ScoreViewProps } from '@harmonia/notation/native';
import { useMemo } from 'react';
import { View } from 'react-native';
import { EXAMPLE_BPM } from '@/exercises/play-example';
import { FollowedScore } from './followed-score';
import { NoteNames } from './note-names';
import { ScoreFit } from './score-fit';
import { useSoundingStep } from './use-sounding-step';

const LAYOUT_OPTIONS = { endBarline: 'final', alignStaves: true } as const;
/** Eine Pause steht hier für einen fehlenden Ton; gezeichnet läge sie auf den Noten der anderen Stimme. */
const DRAWN_OPTIONS = { ...LAYOUT_OPTIONS, hideRests: true } as const;
/** Innenrand des Notenbilds aus ScoreView (Notenlinienabstände) */
const SCORE_PADDING = 1;
/** Breite von vier Takten ohne Versetzungszeichen; so bleibt das Bild beim Eingeben gleich groß. */
const MIN_WIDTH = 44;

interface Props {
  readonly score: Score;
  /** Harmonie unter jedem Takt */
  readonly names: readonly string[];
  /** Zeit der Audio-Uhr beim ersten Ton, solange der Satz oder eine Stimme klingt */
  readonly startedAt: number | null;
  readonly marks?: Pick<ScoreViewProps, 'highlights' | 'highlightLabels'>;
}

/** Vier Stimmen auf zwei Notensystemen. Gelb zeigt beim Abspielen, welcher Takt gerade klingt. */
export function GrandScore({ score, names, startedAt, marks }: Props) {
  const steps = useMemo(() => followSteps(score, EXAMPLE_BPM, LAYOUT_OPTIONS), [score]);
  const onsets = useMemo(() => steps.map((step) => step.atSeconds), [steps]);
  const position = useSoundingStep(onsets, startedAt);
  const step = position === null ? undefined : steps[position];
  const { width, centers } = useMemo(() => {
    const layout = layoutScore(score, LAYOUT_OPTIONS);
    const bounds = eventBounds(layout);
    return {
      width: Math.max(MIN_WIDTH, layout.width + 2 * SCORE_PADDING),
      centers: names.map((_, measure) => {
        const places = bounds.filter((place) => place.measure === measure);
        const left = Math.min(...places.map(({ x1 }) => x1));
        const right = Math.max(...places.map(({ x2 }) => x2));
        return (left + right) / 2 + SCORE_PADDING;
      }),
    };
  }, [names, score]);
  return (
    <ScoreFit width={width} max={11} focus={step?.x1}>
      {(staffSpace) => (
        <View>
          <FollowedScore
            score={score}
            step={step}
            staffSpace={staffSpace}
            layoutOptions={DRAWN_OPTIONS}
            {...(marks ? { marks } : {})}
          />
          <NoteNames names={names} center={(index) => (centers[index] ?? 0) * staffSpace} />
        </View>
      )}
    </ScoreFit>
  );
}
