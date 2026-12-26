import type { Evaluation, ScaleItem } from '@harmonia/exercises';
import {
  pitchAnswerId,
  scaleAnswerId,
  scaleAnswerPitches,
  scaleAnswerScore,
  scalePitches,
  scaleSlot,
  scaleSlotIndex,
  scaleSolutionScore,
  writtenAnswerPitch,
} from '@harmonia/exercises';
import { engineLanguage } from '@harmonia/i18n';
import type { EventRef, Score, StaffHit } from '@harmonia/notation';
import {
  eventBounds,
  layoutScore,
  moveByStep,
  pitchAt,
  placePitch,
  removePitch,
  setAlter,
  setPitch,
} from '@harmonia/notation';
import { ScoreView } from '@harmonia/notation/native';
import { SPACE, TOUCH, highlightColors } from '@harmonia/ui';
import { AppText, Icon, useUiTheme } from '@harmonia/ui/native';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ViewInstance, ScrollViewInstance } from 'react-native';
import { Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useMusicLocale } from '@/i18n';
import { InputKey } from './input-key';
import { NoteTools } from './note-tools';
import { ScoreFit } from './score-fit';
import { SolutionCard } from './solution-card';
import { StaffCard } from './staff-card';
import { useMoveHint } from './use-move-hint';
import { useScreenFocused } from './use-screen-focused';
import { useWebChoiceInput } from './use-web-choice-input';

const INDICES = [1, 2, 3, 4, 5, 6, 7] as const;
const EDITABLE = INDICES.map(scaleSlot);
/** Zoom beim Schreiben: groß genug, um eine Linie sicher zu treffen */
const STAFF_SPACE = 14;
interface Props {
  readonly item: ScaleItem;
  readonly answer: string | null;
  readonly result?: Evaluation;
  readonly showSolution: boolean;
  readonly onSelect: (answer: string | null) => void;
}
export function ScaleAnswerInput({ item, answer, result, showSolution, onSelect }: Props) {
  const { t } = useTranslation(),
    locale = useMusicLocale();
  const { colors, scheme } = useUiTheme();
  const moveHint = useMoveHint();
  const [selected, setSelected] = useState(1);
  const enabled = useScreenFocused() && !result;
  const scroller = useRef<ScrollViewInstance>(null),
    group = useRef<ViewInstance>(null),
    viewport = useRef(0),
    drag = useRef<Score | null>(null);
  const pitches = scaleAnswerPitches(item, answer) ?? scaleAnswerPitches(item, null) ?? [];
  const score = scaleAnswerScore(item, answer),
    targets = scalePitches(item),
    slot = scaleSlot(selected);
  const currentScore = useRef(score);
  currentScore.current = score;
  const labels = {
    correct: t('highlight.correct'),
    wrong: t('highlight.wrong'),
    active: t('highlight.active'),
  };
  const kindAt = (index: number) =>
    result
      ? pitches[index] &&
        targets[index] &&
        scaleAnswerId([pitches[index]]) === scaleAnswerId([targets[index]])
        ? ('correct' as const)
        : ('wrong' as const)
      : ('active' as const);
  useWebChoiceInput(group, {
    choices: INDICES.map(String),
    enabled,
    select: (value) => {
      setSelected(Number(value));
    },
  });
  useEffect(() => {
    if (viewport.current <= 0) return;
    const ref = scaleSlot(selected);
    const bounds = eventBounds(layoutScore(currentScore.current)).find(
      (bounds) => bounds.measure === ref.measure && bounds.event === ref.event,
    );
    if (bounds)
      scroller.current?.scrollTo({
        x: Math.max(0, ((bounds.x1 + bounds.x2) / 2 + 1) * STAFF_SPACE - viewport.current / 2),
        animated: false,
      });
    // Auswahlwechsel bringt den Bearbeitungsplatz ins Bild; Eingabe verschiebt den Ausschnitt nicht.
  }, [selected]);
  const change = (next: Score, ref: EventRef) => {
    if (!enabled) return;
    const index = scaleSlotIndex(ref);
    if (index < 1 || index > 7) return;
    const pitch = pitchAt(next, ref);
    if (pitch && !writtenAnswerPitch(item.clef, pitchAnswerId(pitch))) return;
    setSelected(index);
    onSelect(scaleAnswerId(pitches.map((old, i) => (i === index ? (pitch ?? null) : old))));
  };
  const onTap = (hit: StaffHit) => {
    if (hit.event) change(placePitch(score, hit.event, hit.pitch), hit.event);
  };
  const onDragNote = (ref: EventRef, steps: number, done: boolean) => {
    const base = drag.current ?? score;
    drag.current = done ? null : base;
    change(moveByStep(base, ref, steps), ref);
  };
  const staff = (staffSpace: number) => (
    <ScoreView
      score={score}
      staffSpace={staffSpace}
      color={colors.text}
      describeOptions={engineLanguage(locale)}
      highlights={(result ? INDICES : [selected]).map((index) => ({
        ref: scaleSlot(index),
        kind: kindAt(index),
      }))}
      highlightColors={highlightColors(scheme)}
      highlightLabels={labels}
      {...(enabled
        ? {
            editable: EDITABLE,
            onTap,
            onDragNote,
            onAdjustNote: (ref: EventRef, steps: 1 | -1) => {
              const base = pitchAt(score, ref) ? score : setPitch(score, ref, item.tonic);
              change(moveByStep(base, ref, steps), ref);
            },
          }
        : {})}
    />
  );
  return (
    <View style={styles.container}>
      <StaffCard
        {...(result
          ? {}
          : {
              status: t('exercise.scaleFilled', { count: pitches.slice(1).filter(Boolean).length }),
              hint: pitches[selected] ? moveHint : t('exercise.scaleInputHint'),
            })}
      >
        {result ? (
          <ScoreFit width={layoutScore(score).width + 2}>{staff}</ScoreFit>
        ) : (
          <ScrollView
            ref={scroller}
            horizontal
            contentContainerStyle={styles.score}
            onLayout={(event) => {
              viewport.current = event.nativeEvent.layout.width;
            }}
          >
            {staff(STAFF_SPACE)}
          </ScrollView>
        )}
      </StaffCard>
      <View
        ref={group}
        role="radiogroup"
        aria-label={t('exercise.scaleSelectDegree')}
        style={styles.degrees}
      >
        {INDICES.map((index) => {
          const kind = kindAt(index);
          const state = kind !== 'active' ? kind : selected === index ? 'selected' : 'open';
          return (
            <InputKey
              key={index}
              testID={`scale-degree-${String(index + 1)}`}
              state={state}
              role="radio"
              aria-checked={selected === index}
              aria-disabled={!enabled}
              aria-label={`${t('exercise.scaleDegree', { index: index + 1 })}${result ? `, ${labels[kind]}` : ''}`}
              disabled={!enabled}
              {...(Platform.OS === 'web'
                ? { tabIndex: enabled && selected === index ? 0 : -1 }
                : {})}
              onPress={() => {
                setSelected(index);
              }}
              style={styles.degree}
            >
              {(look) => (
                <>
                  <AppText variant="title3" role="none" style={{ color: look.text }}>
                    {String(index + 1)}
                  </AppText>
                  {result && look.icon ? (
                    <Icon name={look.icon} color={look.line} size={16} strokeWidth={3} />
                  ) : pitches[index] ? (
                    // Punkt: Dieser Ton steht schon im Notensystem.
                    <View style={[styles.dot, { backgroundColor: colors.primary }]} />
                  ) : null}
                </>
              )}
            </InputKey>
          );
        })}
      </View>
      {result ? null : (
        <NoteTools
          value={pitches[selected]?.alter}
          disabled={!enabled}
          onChange={(alter) => {
            change(setAlter(score, slot, alter), slot);
          }}
          onRemove={() => {
            change(removePitch(score, slot), slot);
          }}
        />
      )}
      {showSolution ? (
        <SolutionCard
          score={scaleSolutionScore(item)}
          highlights={INDICES.map((index) => ({ ref: scaleSlot(index), kind: 'correct' }))}
        />
      ) : null}
    </View>
  );
}
const styles = StyleSheet.create({
  container: { gap: SPACE.m },
  score: { flexGrow: 0, justifyContent: 'center', minWidth: '100%' },
  // Sieben Tasten nebeneinander wie auf einer Klaviatur
  degrees: { flexDirection: 'row', gap: SPACE.xs + 2 },
  degree: { flex: 1, minHeight: TOUCH.buttonLarge },
  dot: { position: 'absolute', bottom: 7, width: 6, height: 6, borderRadius: 3 },
});
