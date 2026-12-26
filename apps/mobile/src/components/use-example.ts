import type { LessonContent } from '@harmonia/content';
import { pulseExample } from '@harmonia/exercises';
import { parseScore } from '@harmonia/notation';
import { useMemo } from 'react';
import { useExercisePlayback } from './use-exercise-playback';

/** Lernbeispiel aus einer Einführungskarte oder einem Artikel, ohne seine Bildunterschrift */
export type ExampleSource = Pick<
  LessonContent['introduction'][number]['examples'][number],
  'score' | 'pulse' | 'keyboard' | 'staffPresentation'
>;

/** Noten oder Zählzeiten eines Lernbeispiels samt Wiedergabe; gezeichnet wird es von `ExampleMedia`. */
export function useExample(source: ExampleSource) {
  const score = useMemo(() => parseScore(source.score), [source.score]);
  const pulse = useMemo(
    () => (source.pulse ? pulseExample(score, source.pulse.bpm) : undefined),
    [score, source.pulse],
  );
  const audio = useExercisePlayback(pulse ?? score);
  return { source, score, pulse, audio };
}
