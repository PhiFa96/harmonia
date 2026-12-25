import type { Evaluation, PitchInputItem } from '@harmonia/exercises';
import {
  answerPitch,
  inputSlot,
  inputSolutionScore,
  inputTarget,
  keyAnswerId,
  keyFindKeyboardRange,
  pitchAnswerId,
} from '@harmonia/exercises';
import { engineLanguage } from '@harmonia/i18n';
import type { EventRef, Pitch, Score, StaffHit } from '@harmonia/notation';
import {
  describeEvent,
  eventAt,
  layoutScore,
  moveByStep,
  pitchAt,
  placePitch,
  setAlter,
  setPitch,
} from '@harmonia/notation';
import { ScoreView } from '@harmonia/notation/native';
import { SPACE, highlightColors } from '@harmonia/ui';
import { useUiTheme } from '@harmonia/ui/native';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { useMusicLocale } from '@/i18n';
import { NoteTools } from './note-tools';
import { PianoKeyboard } from './piano-keyboard';
import { ScoreFit } from './score-fit';
import { SolutionCard } from './solution-card';
import { StaffCard } from './staff-card';
import { useMoveHint } from './use-move-hint';
import { useScreenFocused } from './use-screen-focused';

interface Props {
  readonly item: PitchInputItem;
  readonly answer: string | null;
  readonly result?: Evaluation;
  readonly showSolution: boolean;
  readonly onSelect: (answer: string | null) => void;
}
/** Derselbe Baustein in freiem Üben und versionierten Lektionen. Die Antwort bleibt im Aufgabenablauf. */
export function PitchAnswerInput({ item, answer, result, showSolution, onSelect }: Props) {
  const { t } = useTranslation();
  const locale = useMusicLocale();
  const { colors, scheme } = useUiTheme();
  const moveHint = useMoveHint();
  const enabled = useScreenFocused() && !result;
  const slot = inputSlot(item);
  const placed = answer === null ? undefined : answerPitch(item, answer);
  const score =
    placed && item.type !== 'KEY_FIND' ? setPitch(item.score, slot, placed) : item.score;
  const dragStart = useRef<Score | null>(null);
  const options = engineLanguage(locale);
  const change = (next: Score) => {
    if (!enabled) return;
    const pitch = pitchAt(next, slot);
    if (pitch && answerPitch(item, pitchAnswerId(pitch))) onSelect(pitchAnswerId(pitch));
  };
  const onTap = (hit: StaffHit) => {
    if (hit.measure === slot.measure) change(placePitch(score, slot, hit.pitch));
  };
  const onDragNote = (ref: EventRef, steps: number, done: boolean) => {
    const base = dragStart.current ?? score;
    dragStart.current = done ? null : base;
    change(moveByStep(base, ref, steps));
  };
  const target = inputTarget(item);
  const event = eventAt(score, slot);
  const start =
    item.type === 'KEY_FIND' && item.presentation === 'step' ? pitchAt(score, slot) : undefined;
  if (item.type === 'KEY_FIND')
    return (
      <PianoKeyboard
        enabled={enabled}
        {...(item.keyboardRange ? { fixedRange: item.keyboardRange } : {})}
        initialRange={keyFindKeyboardRange(item)}
        {...(placed ? { selected: placed } : {})}
        onPitch={(pitch: Pitch) => {
          if (enabled) onSelect(keyAnswerId(pitch));
        }}
        highlights={
          result && placed
            ? [
                { pitch: placed, kind: result.correct ? 'correct' : 'wrong' },
                ...(!result.correct ? [{ pitch: target, kind: 'correct' as const }] : []),
              ]
            : start
              ? [{ pitch: start, kind: 'active' }]
              : []
        }
      />
    );
  // Bei „Setze fis²“ wäre der Name der gesetzten Note schon die Lösung.
  const status =
    !placed || !event
      ? t('practice.nothingPlaced')
      : item.type === 'NOTE_PLACE'
        ? t('exercise.notePlaced')
        : t('practice.placed', { note: describeEvent(event, options) });
  return (
    <View style={styles.container}>
      <StaffCard
        {...(result
          ? {}
          : { status, hint: placed ? moveHint : t('exercise.staffInputHint') })}
      >
        <ScoreFit width={layoutScore(score).width + 2} min={14}>
          {(staffSpace) => (
            <ScoreView
              score={score}
              staffSpace={staffSpace}
              color={colors.text}
              describeOptions={options}
              highlights={[
                { ref: slot, kind: result ? (result.correct ? 'correct' : 'wrong') : 'active' },
              ]}
              highlightColors={highlightColors(scheme)}
              highlightLabels={{ correct: t('highlight.correct'), wrong: t('highlight.wrong') }}
              {...(enabled
                ? {
                    editable: [slot],
                    onTap,
                    onDragNote,
                    onAdjustNote: (ref: EventRef, steps: 1 | -1) => {
                      const start =
                        item.type === 'INTERVAL_BUILD'
                          ? item.from
                          : {
                              letter: 'C' as const,
                              alter: 0,
                              octave: item.clef === 'treble' ? 4 : 3,
                            };
                      change(moveByStep(placed ? score : setPitch(score, ref, start), ref, steps));
                    },
                  }
                : {})}
            />
          )}
        </ScoreFit>
      </StaffCard>
      {result ? null : (
        <NoteTools
          value={placed?.alter}
          disabled={!enabled}
          onChange={(alter) => {
            change(setAlter(score, slot, alter));
          }}
          onRemove={() => {
            onSelect(null);
          }}
        />
      )}
      {showSolution ? (
        <SolutionCard
          score={inputSolutionScore(item)}
          highlights={[{ ref: slot, kind: 'correct' }]}
        />
      ) : null}
    </View>
  );
}
const styles = StyleSheet.create({
  container: { gap: SPACE.m },
});
