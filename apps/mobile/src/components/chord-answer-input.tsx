import type { ChordItem, Evaluation } from '@harmonia/exercises';
import {
  chordAnswerId,
  chordAnswerPitches,
  chordAnswerScore,
  chordAnswerStatuses,
  chordEditScore,
  chordSolutionScore,
  pitchAnswerId,
  pitchInputLabel,
  writtenAnswerPitch,
} from '@harmonia/exercises';
import { engineLanguage } from '@harmonia/i18n';
import type { EventRef, Score, StaffHit } from '@harmonia/notation';
import {
  layoutScore,
  moveByStep,
  pitchAt,
  placePitch,
  removePitch,
  setAlter,
  setPitch,
} from '@harmonia/notation';
import { ScoreView } from '@harmonia/notation/native';
import { SPACE, highlightColors } from '@harmonia/ui';
import { AppText, Card, Icon, MusicText, useUiTheme } from '@harmonia/ui/native';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ViewInstance } from 'react-native';
import { Platform, StyleSheet, View } from 'react-native';
import { useMusicLocale } from '@/i18n';
import { InputKey } from './input-key';
import { NoteTools } from './note-tools';
import { ScoreFit } from './score-fit';
import { SolutionCard } from './solution-card';
import { StaffCard } from './staff-card';
import { useMoveHint } from './use-move-hint';
import { useScreenFocused } from './use-screen-focused';
import { useWebChoiceInput } from './use-web-choice-input';

const SLOT: EventRef = { measure: 1, event: 0 };
interface Props {
  readonly item: ChordItem;
  readonly answer: string | null;
  readonly result?: Evaluation;
  readonly showSolution: boolean;
  readonly onSelect: (answer: string | null) => void;
}
/** Einzelne Töne bearbeiten, gleichzeitig notierte Akkordansicht erhalten. */
export function ChordAnswerInput({ item, answer, result, showSolution, onSelect }: Props) {
  const { t } = useTranslation(),
    locale = useMusicLocale(),
    { colors, scheme } = useUiTheme(),
    moveHint = useMoveHint();
  const [selected, setSelected] = useState<1 | 2 | 3>(1);
  const enabled = useScreenFocused() && !result,
    group = useRef<ViewInstance>(null),
    drag = useRef<Score | null>(null);
  const pitches = chordAnswerPitches(item, answer) ?? [item.bass, null, null],
    statuses = chordAnswerStatuses(item, answer);
  const filled = pitches.slice(1).filter(Boolean).length;
  const score = chordEditScore(item, answer, selected),
    chordScore = chordAnswerScore(item, answer);
  const choose = (value: string) => {
    drag.current = null;
    setSelected(value === '1' ? 1 : value === '2' ? 2 : 3);
  };
  const slots = (pitches.length === 4 ? [1, 2, 3] : [1, 2]) as readonly (1 | 2 | 3)[];
  useWebChoiceInput(group, { choices: slots.map(String), enabled, select: choose });
  const change = (next: Score) => {
    if (!enabled) return;
    const pitch = pitchAt(next, SLOT);
    if (pitch && !writtenAnswerPitch(item.clef, pitchAnswerId(pitch))) return;
    onSelect(
      chordAnswerId(pitches.map((old, index) => (index === selected ? (pitch ?? null) : old))),
    );
  };
  const onTap = (hit: StaffHit) => {
    if (hit.measure === SLOT.measure) change(placePitch(score, SLOT, hit.pitch));
  };
  const onDragNote = (ref: EventRef, steps: number, done: boolean) => {
    const base = drag.current ?? score;
    drag.current = done ? null : base;
    change(moveByStep(base, ref, steps));
  };
  return (
    <View style={styles.container}>
      <View
        ref={group}
        role="radiogroup"
        aria-label={t('exercise.chordSelectTone')}
        style={styles.tones}
      >
        {slots.map((index) => {
          const pitch = pitches[index],
            label = t('exercise.chordTone', { index: index + 1 }),
            value = pitch ? pitchInputLabel(pitch, locale) : t('exercise.chordToneEmpty');
          const correct = statuses[index] ?? false;
          const current = !result && selected === index;
          return (
            <InputKey
              key={index}
              testID={`chord-tone-${String(index + 1)}`}
              state={result ? (correct ? 'correct' : 'wrong') : current ? 'selected' : 'open'}
              role="radio"
              aria-checked={selected === index}
              aria-disabled={!enabled}
              aria-label={`${label}, ${value}${result ? `, ${t(correct ? 'highlight.correct' : 'highlight.wrong')}` : ''}`}
              disabled={!enabled}
              {...(Platform.OS === 'web'
                ? { tabIndex: enabled && selected === index ? 0 : -1 }
                : {})}
              onPress={() => {
                choose(String(index));
              }}
              style={styles.tone}
            >
              {(look) => (
                <>
                  <AppText
                    variant="footnote"
                    style={{ color: current ? look.text : colors.textMuted }}
                  >
                    {label}
                  </AppText>
                  <MusicText
                    variant={pitch ? 'title3' : 'body'}
                    role="none"
                    numberOfLines={1}
                    style={{ color: pitch ? look.text : colors.textMuted }}
                  >
                    {pitch ? value : '–'}
                  </MusicText>
                  {result && look.icon ? (
                    <View aria-hidden style={styles.status}>
                      <Icon name={look.icon} size={18} color={look.line} strokeWidth={2.8} />
                    </View>
                  ) : null}
                </>
              )}
            </InputKey>
          );
        })}
      </View>
      {result ? null : (
        <>
          <StaffCard
            status={t(
              pitches.length === 4 ? 'exercise.chordFilledSeventh' : 'exercise.chordFilled',
              { count: filled },
            )}
            hint={pitches[selected] ? moveHint : t('exercise.chordInputHint')}
          >
            <ScoreFit width={layoutScore(score).width + 2} min={11}>
              {(staffSpace) => (
                <ScoreView
                  score={score}
                  staffSpace={staffSpace}
                  color={colors.text}
                  describeOptions={engineLanguage(locale)}
                  highlights={[{ ref: SLOT, kind: 'active' }]}
                  highlightColors={highlightColors(scheme)}
                  {...(enabled
                    ? {
                        editable: [SLOT],
                        onTap,
                        onDragNote,
                        onAdjustNote: (ref: EventRef, steps: 1 | -1) => {
                          const base = pitchAt(score, ref)
                            ? score
                            : setPitch(score, ref, item.bass);
                          change(moveByStep(base, ref, steps));
                        },
                      }
                    : {})}
                />
              )}
            </ScoreFit>
          </StaffCard>
          <NoteTools
            value={pitches[selected]?.alter}
            disabled={!enabled}
            onChange={(alter) => {
              change(setAlter(score, SLOT, alter));
            }}
            onRemove={() => {
              change(removePitch(score, SLOT));
            }}
          />
        </>
      )}
      {filled || result ? (
        <Card padding={SPACE.s} style={styles.preview}>
          <AppText variant="title3" style={styles.title}>
            {t('exercise.chordPreview')}
          </AppText>
          <View testID="chord-preview">
            <ScoreFit width={layoutScore(chordScore).width + 2}>
              {(staffSpace) => (
                <ScoreView
                  score={chordScore}
                  staffSpace={staffSpace}
                  color={colors.text}
                  describeOptions={engineLanguage(locale)}
                />
              )}
            </ScoreFit>
          </View>
        </Card>
      ) : null}
      {showSolution ? <SolutionCard score={chordSolutionScore(item)} /> : null}
    </View>
  );
}
const styles = StyleSheet.create({
  container: { gap: SPACE.m },
  tones: { flexDirection: 'row', gap: SPACE.s },
  tone: { flex: 1, minHeight: 64, paddingHorizontal: SPACE.xs, paddingVertical: SPACE.s },
  status: { position: 'absolute', top: SPACE.s, right: SPACE.s },
  preview: { gap: SPACE.xs },
  title: { paddingHorizontal: SPACE.s, paddingTop: SPACE.xs },
});
