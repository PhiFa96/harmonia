import type { DictationItem, Evaluation } from '@harmonia/exercises';
import {
  dictationAnswerId,
  dictationDurationId,
  dictationInputScore,
  dictationInputValues,
  dictationStatuses,
  durationName,
  formatPitch,
  pitchInputLabel,
} from '@harmonia/exercises';
import { engineLanguage } from '@harmonia/i18n';
import type { HighlightKind, Score } from '@harmonia/notation';
import { eventBounds, keyboardMidi, layoutScore } from '@harmonia/notation';
import { DurationSymbol, ScoreView } from '@harmonia/notation/native';
import { SPACE, highlightColors } from '@harmonia/ui';
import { AppText, Button, useUiTheme } from '@harmonia/ui/native';
import { useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import type { ViewInstance } from 'react-native';
import { Platform, StyleSheet, View } from 'react-native';
import { useMusicLocale } from '@/i18n';
import { usePageRoot } from './action-dock';
import { InputKey } from './input-key';
import { NoteNames } from './note-names';
import { PianoKeyboard } from './piano-keyboard';
import { ScoreFit } from './score-fit';
import { ScoreImage } from './score-image';
import { StaffCard } from './staff-card';
import { useChoiceDigits } from './use-choice-digits';
import { useScreenFocused } from './use-screen-focused';
import { useWide } from './use-wide';

/** Breite der Notenlinien (Notenlinienabstände); jede Note bekommt darauf gleich viel Platz. */
const STAFF_WIDTH = 32;

interface Props {
  readonly item: DictationItem;
  readonly answer: string | null;
  readonly result?: Evaluation;
  readonly onSelect: (answer: string | null) => void;
}

/** Diktat: Jede Taste setzt die nächste Note. Die freien Plätze zeigen, wie viele noch fehlen. */
export function DictationAnswerInput({ item, answer, result, onSelect }: Props) {
  const { t } = useTranslation();
  const locale = useMusicLocale();
  const values = dictationInputValues(item, answer) ?? [];
  const total = item.pitches.length;
  const melody = item.type === 'MELODY_DICTATION';
  const enabled = useScreenFocused() && !result && values.length < total;
  const labels = values.map((value) => {
    const pitch = item.inputPitches.find((entry) => formatPitch(entry) === value);
    const length = item.inputDurations.find((entry) => dictationDurationId(entry) === value);
    if (melody) return pitch ? pitchInputLabel(pitch, locale) : value;
    return length ? durationName(length, engineLanguage(locale)) : value;
  });
  const statuses = result && answer !== null ? dictationStatuses(item, answer) : undefined;
  const add = (value: string) => {
    if (enabled) onSelect(dictationAnswerId([...values, value]));
  };
  const spoken = labels.map((label, index) => {
    const status = statuses?.[index];
    if (status === undefined) return label;
    return `${label}: ${t(status ? 'highlight.correct' : 'highlight.wrong')}`;
  });
  return (
    <View style={styles.container}>
      <StaffCard
        {...(result
          ? {}
          : {
              status: t('exercise.dictationProgress', { count: values.length, total }),
              hint: t(
                values.length < total
                  ? `exercise.dictationHint_${item.type}`
                  : 'exercise.dictationDone',
              ),
            })}
      >
        <ScoreImage
          label={[t('exercise.dictationScore'), spoken.join(', ')].filter(Boolean).join(': ')}
        >
          <DictationStaff
            score={dictationInputScore(item, answer)}
            names={melody ? labels : []}
            marks={
              statuses
                ? statuses.map((status) => (status ? 'correct' : 'wrong'))
                : values.length < total
                  ? { next: values.length }
                  : []
            }
          />
        </ScoreImage>
      </StaffCard>
      {result ? null : (
        <>
          {melody ? (
            <PianoKeyboard
              fixedRange={{ first: 60, last: 67 }}
              enabled={enabled}
              onPitch={(pitch) => {
                const chosen = item.inputPitches.find(
                  (value) => keyboardMidi(value) === keyboardMidi(pitch),
                );
                if (chosen) add(formatPitch(chosen));
              }}
            />
          ) : (
            <ValueKeys item={item} enabled={enabled} onAdd={add} />
          )}
          <Button
            variant="ghost"
            icon="eraser"
            label={t('exercise.dictationUndo')}
            disabled={values.length === 0}
            onPress={() => {
              onSelect(values.length > 1 ? dictationAnswerId(values.slice(0, -1)) : null);
            }}
          />
        </>
      )}
    </View>
  );
}

function DictationStaff({
  score,
  names,
  marks,
}: {
  readonly score: Score;
  readonly names: readonly string[];
  /** Nach der Wertung ein Zeichen je Note, davor nur der Platz, der als nächster dran ist */
  readonly marks: readonly HighlightKind[] | { readonly next: number };
}) {
  const { t } = useTranslation();
  const { colors, scheme } = useUiTheme();
  const count = score.staves[0]?.measures.length ?? 1;
  const layoutOptions = useMemo(() => ({ columns: { count, width: STAFF_WIDTH } }), [count]);
  const slots = useMemo(
    () => eventBounds(layoutScore(score, layoutOptions)),
    [layoutOptions, score],
  );
  const highlights =
    'next' in marks
      ? [{ ref: { measure: marks.next, event: 0 }, kind: 'active' as const }]
      : marks.map((kind, measure) => ({ ref: { measure, event: 0 }, kind }));
  return (
    <ScoreFit width={STAFF_WIDTH + 2} max={15}>
      {(staffSpace) => (
        <View>
          <ScoreView
            score={score}
            staffSpace={staffSpace}
            color={colors.text}
            layoutOptions={layoutOptions}
            highlights={highlights}
            highlightColors={highlightColors(scheme)}
            highlightLabels={{
              correct: t('highlight.correct'),
              wrong: t('highlight.wrong'),
              active: t('highlight.active'),
            }}
          />
          {names.length ? (
            <NoteNames
              names={names}
              center={(index) => {
                const slot = slots[index];
                return slot ? ((slot.x1 + slot.x2) / 2 + 1) * staffSpace : 0;
              }}
            />
          ) : null}
        </View>
      )}
    </ScoreFit>
  );
}

/** Notenwerte als Tasten mit ihrem Zeichen; am Rechner auch über die Ziffern */
function ValueKeys({
  item,
  enabled,
  onAdd,
}: {
  readonly item: DictationItem;
  readonly enabled: boolean;
  readonly onAdd: (value: string) => void;
}) {
  const { t } = useTranslation();
  const locale = useMusicLocale();
  const wide = useWide();
  const page = usePageRoot();
  const group = useRef<ViewInstance>(null);
  const choices = item.inputDurations.map(dictationDurationId);
  useChoiceDigits(page, group, { choices, enabled, select: onAdd });
  return (
    <View ref={group} role="group" aria-label={t('exercise.dictationValues')} style={styles.values}>
      {item.inputDurations.map((value, index) => {
        const name = durationName(value, engineLanguage(locale));
        return (
          <InputKey
            key={choices[index]}
            state={enabled ? 'open' : 'rest'}
            role="button"
            aria-label={name}
            aria-disabled={!enabled}
            disabled={!enabled}
            onPress={() => {
              onAdd(dictationDurationId(value));
            }}
            style={styles.value}
          >
            {(look) => (
              <>
                {Platform.OS === 'web' && wide && page ? (
                  <AppText variant="footnote" tone="muted" aria-hidden style={styles.digit}>
                    {String(index + 1)}
                  </AppText>
                ) : null}
                <View aria-hidden importantForAccessibility="no-hide-descendants">
                  <DurationSymbol duration={value} kind="note" color={look.text} label={name} />
                </View>
                <AppText variant="small" role="none" style={{ color: look.text }}>
                  {name}
                </AppText>
              </>
            )}
          </InputKey>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: SPACE.m },
  values: { flexDirection: 'row', gap: SPACE.s },
  value: { flex: 1, gap: SPACE.xs, paddingVertical: SPACE.m, paddingHorizontal: SPACE.xs },
  digit: { position: 'absolute', top: 8, left: 10 },
});
