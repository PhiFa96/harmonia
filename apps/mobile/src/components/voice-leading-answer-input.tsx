import type { Evaluation, Voice, VoiceLeadingItem } from '@harmonia/exercises';
import {
  SATB_VOICES,
  checkSatb,
  pitchInputLabel,
  satbAnswer,
  satbAnswerId,
  satbOptions,
  satbScore,
} from '@harmonia/exercises';
import { engineLanguage } from '@harmonia/i18n';
import type { EventRef, Highlight, Pitch, Score } from '@harmonia/notation';
import { MAX_STEP, MIN_STEP, moveByStep, pitchAt, setPitch, stepOf } from '@harmonia/notation';
import { SPACE } from '@harmonia/ui';
import type { IconName } from '@harmonia/ui/native';
import { AppText, Button, Card, IconButton, MusicText, Segments } from '@harmonia/ui/native';
import { useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ViewInstance } from 'react-native';
import { StyleSheet, View } from 'react-native';
import { useMusicLocale } from '@/i18n';
import type { AnswerState } from './answer-look';
import type { ColumnPlace } from './column-staff';
import { ColumnStaff } from './column-staff';
import { GrandScore } from './grand-score';
import { InputKey } from './input-key';
import { NoteTools } from './note-tools';
import { SatbFindings, satbFindings } from './satb-findings';
import { SatbRules } from './satb-rules';
import { StaffCard } from './staff-card';
import { useExercisePlayback } from './use-exercise-playback';
import { useMoveHint } from './use-move-hint';
import { useScreenFocused } from './use-screen-focused';
import { useWebChoiceInput } from './use-web-choice-input';
import { useWide } from './use-wide';

interface Props {
  readonly item: VoiceLeadingItem;
  readonly answer: string | null;
  readonly result?: Evaluation;
  readonly showSolution: boolean;
  readonly disabled?: boolean;
  readonly onInspect?: () => void;
  readonly onSelect: (answer: string | null) => void;
}

const BARS = ['0', '1', '2', '3'] as const;
/** So viele Stellen über und unter dem Stimmumfang lassen sich noch antippen. */
const BEYOND_RANGE = 2;
const UNDO_LIMIT = 100;

const clefOf = (voice: Voice) => (voice === 'bass' || voice === 'tenor' ? 'bass' : 'treble');

/** Eine Note wird gezogen; der ganze Zug ist ein Schritt für „Rückgängig“. */
interface Drag {
  readonly base: Score;
  saved: boolean;
}

/** Vierstimmiger Satz: oben die Partitur, darunter die gewählte Stimme zum Schreiben. */
export function VoiceLeadingAnswerInput({
  item,
  answer,
  result,
  showSolution,
  disabled = false,
  onInspect,
  onSelect,
}: Props) {
  const { t } = useTranslation();
  const locale = useMusicLocale();
  const moveHint = useMoveHint();
  const focused = useScreenFocused();
  const { mode } = item.params;
  const [voice, setVoice] = useState<Voice>(mode === 'soprano' ? 'alto' : 'soprano');
  const [bar, setBar] = useState(0);
  const [checked, setChecked] = useState(false);
  const [chosen, setChosen] = useState<number | null>(null);
  const [undo, setUndo] = useState<readonly string[]>([]);
  const [redo, setRedo] = useState<readonly string[]>([]);
  const drag = useRef<Drag | null>(null);
  const slices = useMemo(() => satbAnswer(item, answer) ?? item.given, [answer, item]);
  const score = useMemo(() => satbScore(slices, item.fifths), [item, slices]);
  const part = useMemo(() => satbScore(slices, item.fifths, voice), [item, slices, voice]);
  const example = useMemo(() => satbScore(item.example, item.fifths), [item]);
  const audio = useExercisePlayback(score);
  const solo = useExercisePlayback(part);
  const exampleAudio = useExercisePlayback(showSolution ? example : undefined);

  const current = satbAnswerId(slices);
  const empty = satbAnswerId(item.given);
  const filled = slices.flatMap((slice) => SATB_VOICES.filter((name) => slice[name])).length;
  const placed = slices.some((slice) => slice[voice]);
  const given = mode === voice;
  const enabled = focused && !disabled && !result;
  const editing = enabled && !given;
  const pitch = slices[bar]?.[voice];

  const report = checkSatb(item, current);
  const showReport = !!result || checked;
  const findings = showReport ? satbFindings(report.issues) : [];
  const visible = chosen === null ? findings : findings.filter((_, index) => index === chosen);
  const wrongBars = new Set(
    visible
      .filter(({ severity, voices }) => severity === 'error' && voices.includes(voice))
      .flatMap(({ bars }) => bars),
  );

  const show = (value: string) => {
    setChecked(false);
    setChosen(null);
    onSelect(value);
  };
  const save = () => {
    setUndo((steps) => [...steps.slice(1 - UNDO_LIMIT), current]);
    setRedo([]);
  };
  const change = (at: number, next: Pitch | null, move?: Drag) => {
    if (!editing || at < 0 || at >= BARS.length) return;
    const value = satbAnswerId(
      slices.map((slice, index) => (index === at ? { ...slice, [voice]: next } : slice)),
    );
    if (value === current || !satbAnswer(item, value)) return;
    if (!move?.saved) save();
    if (move) move.saved = true;
    setBar(at);
    show(value);
  };
  const fromScore = (next: Score, ref: EventRef, move?: Drag) => {
    change(ref.measure, pitchAt(next, ref) ?? null, move);
  };
  const selectVoice = (next: Voice) => {
    drag.current = null;
    setVoice(next);
  };

  const { ranges } = satbOptions(item);
  const range = ranges?.[voice];
  const inputSteps = useMemo(() => {
    if (!range) return { highest: MIN_STEP, lowest: MAX_STEP };
    const clef = clefOf(voice);
    return {
      highest: Math.max(MIN_STEP, Math.min(0, stepOf(range.max, clef) - BEYOND_RANGE)),
      lowest: Math.min(MAX_STEP, Math.max(8, stepOf(range.min, clef) + BEYOND_RANGE)),
    };
  }, [range, voice]);
  const input = editing
    ? {
        editable: BARS.map((_, measure) => ({ measure, event: 0 })),
        inputSteps,
        onTap: (hit: { readonly measure: number; readonly pitch: Pitch }) => {
          change(hit.measure, hit.pitch);
        },
        onDragNote: (ref: EventRef, steps: number, done: boolean) => {
          const move = drag.current ?? { base: part, saved: false };
          drag.current = done ? null : move;
          fromScore(moveByStep(move.base, ref, steps), ref, move);
        },
        onAdjustNote: (ref: EventRef, steps: 1 | -1) => {
          const middle = {
            letter: 'C' as const,
            alter: 0,
            octave: clefOf(voice) === 'bass' ? 3 : 4,
          };
          const base = pitchAt(part, ref) ? part : setPitch(part, ref, middle);
          fromScore(moveByStep(base, ref, steps), ref);
        },
      }
    : {};

  const state = (at: number): AnswerState => {
    if (result && wrongBars.has(at)) return 'wrong';
    if (result && report.passed) return 'correct';
    return at === bar ? 'selected' : 'open';
  };
  return (
    <View style={styles.editor} testID="satb-editor">
      <StaffCard
        {...(result
          ? {}
          : { status: t('exercise.satbFilled', { count: filled }), hint: undefined })}
      >
        <GrandScore
          score={score}
          names={item.functions}
          startedAt={audio.startedAt ?? solo.startedAt}
          marks={{
            highlights: visible.flatMap(marksOf),
            highlightLabels: { wrong: t('highlight.wrong'), active: t('exercise.satb_warning') },
          }}
        />
        <View style={styles.listen}>
          <ListenButton audio={audio} label={t('exercise.satbPlayAll')} disabled={filled === 0} />
          <ListenButton audio={solo} label={t('exercise.satbPlayVoice')} disabled={!placed} />
        </View>
        {audio.error || solo.error ? (
          <AppText tone="danger" aria-live="polite" style={styles.error}>
            {t('exercise.audioError')}
          </AppText>
        ) : null}
      </StaffCard>
      <Segments
        label={t('exercise.satbVoice')}
        options={SATB_VOICES.map((name) => {
          const label = t(`exercise.satb_${name}`);
          return {
            value: name,
            label,
            testID: `satb-voice-${name}`,
            ...(name === mode
              ? {
                  icon: 'lock' as const,
                  accessibilityLabel: t('exercise.satbVoiceGiven', { voice: label }),
                }
              : {}),
          };
        })}
        selected={voice}
        onSelect={selectVoice}
      />
      <StaffCard
        {...(result
          ? {}
          : {
              status: range
                ? t('exercise.satbVoiceRange', {
                    voice: t(`exercise.satb_${voice}`),
                    low: pitchInputLabel(range.min, locale),
                    high: pitchInputLabel(range.max, locale),
                  })
                : t(`exercise.satb_${voice}`),
              hint: given ? t('exercise.satbGiven') : placed ? moveHint : t('exercise.satbTapHint'),
            })}
      >
        <View testID="satb-input-staff">
          <ColumnStaff
            score={part}
            barlines
            describeOptions={engineLanguage(locale)}
            freeLabel={t('exercise.satbEmpty')}
            highlights={BARS.flatMap((_, measure) => {
              const kind = wrongBars.has(measure)
                ? 'wrong'
                : result
                  ? report.passed
                    ? 'correct'
                    : null
                  : measure === bar
                    ? 'active'
                    : null;
              return kind ? [{ ref: { measure, event: 0 }, kind }] : [];
            })}
            {...input}
            below={(columns) => (
              <BarKeys
                columns={columns}
                harmonies={item.functions}
                notes={slices.map((slice) => {
                  const note = slice[voice];
                  return note ? pitchInputLabel(note, locale) : null;
                })}
                state={state}
                selected={bar}
                enabled={focused}
                onSelect={(at) => {
                  drag.current = null;
                  setBar(at);
                }}
              />
            )}
          />
        </View>
      </StaffCard>
      {result ? null : (
        <>
          <NoteTools
            value={pitch?.alter}
            disabled={!editing}
            onChange={(alter) => {
              if (pitch) change(bar, { ...pitch, alter });
            }}
            onRemove={() => {
              change(bar, null);
            }}
          />
          <View style={styles.steps}>
            <EditKey
              icon="undo"
              label={t('exercise.satbUndo')}
              disabled={!enabled || !undo.length}
              onPress={() => {
                const value = undo.at(-1);
                if (!value) return;
                setRedo((steps) => [...steps, current]);
                setUndo((steps) => steps.slice(0, -1));
                show(value);
              }}
            />
            <EditKey
              icon="redo"
              label={t('exercise.satbRedo')}
              disabled={!enabled || !redo.length}
              onPress={() => {
                const value = redo.at(-1);
                if (!value) return;
                setUndo((steps) => [...steps, current]);
                setRedo((steps) => steps.slice(0, -1));
                show(value);
              }}
            />
            <EditKey
              icon="trash"
              label={t('exercise.satbClear')}
              disabled={!enabled || current === empty}
              onPress={() => {
                save();
                show(empty);
              }}
            />
          </View>
        </>
      )}
      {!result && onInspect ? (
        <Button
          variant="secondary"
          icon="eye"
          label={t('exercise.satbCheck')}
          disabled={!enabled}
          onPress={() => {
            onInspect();
            setChecked(true);
            setChosen(null);
          }}
        />
      ) : null}
      {showReport ? (
        <SatbFindings
          passed={report.passed}
          findings={findings}
          onChoose={(index) => {
            const finding = findings[index];
            if (!finding) return;
            setChosen(index);
            setBar(finding.at);
            selectVoice(finding.voices[0]);
          }}
        />
      ) : null}
      {showSolution ? (
        <Card padding={SPACE.s}>
          <AppText variant="title3" style={styles.title}>
            {t('exercise.satbExample')}
          </AppText>
          <GrandScore score={example} names={item.functions} startedAt={exampleAudio.startedAt} />
          <View style={styles.listen}>
            <ListenButton audio={exampleAudio} label={t('exercise.play')} />
          </View>
          {exampleAudio.error ? (
            <AppText tone="danger" aria-live="polite" style={styles.error}>
              {t('exercise.audioError')}
            </AppText>
          ) : null}
        </Card>
      ) : null}
      <SatbRules item={item} />
    </View>
  );
}

/** Betroffene Noten in der Partitur: Fehler rot, Warnungen und Hinweise violett */
const marksOf = ({
  bars,
  voices,
  severity,
}: ReturnType<typeof satbFindings>[number]): readonly Highlight[] =>
  bars.flatMap((measure) =>
    voices.map((name) => ({
      kind: severity === 'error' ? 'wrong' : 'active',
      ref: {
        measure,
        event: 0,
        staff: clefOf(name) === 'bass' ? 1 : 0,
        voice: name === 'alto' || name === 'bass' ? 1 : 0,
      },
    })),
  );

function ListenButton({
  audio,
  label,
  disabled = false,
}: {
  readonly audio: ReturnType<typeof useExercisePlayback>;
  readonly label: string;
  readonly disabled?: boolean;
}) {
  const { t } = useTranslation();
  return (
    <Button
      size="medium"
      variant="secondary"
      icon={audio.playing ? 'stop' : 'speaker'}
      label={audio.playing ? t('exercise.stop') : label}
      disabled={disabled}
      onPress={
        audio.playing
          ? audio.stop
          : () => {
              void audio.play();
            }
      }
    />
  );
}

/** Unter jedem Takt eine Taste mit seiner Harmonie und der Note der gewählten Stimme */
function BarKeys({
  columns,
  harmonies,
  notes,
  state,
  selected,
  enabled,
  onSelect,
}: {
  readonly columns: readonly ColumnPlace[];
  readonly harmonies: readonly string[];
  readonly notes: readonly (string | null)[];
  readonly state: (bar: number) => AnswerState;
  readonly selected: number;
  readonly enabled: boolean;
  readonly onSelect: (bar: number) => void;
}) {
  const { t } = useTranslation();
  const group = useRef<ViewInstance>(null);
  useWebChoiceInput(group, {
    choices: BARS,
    enabled,
    select: (value) => {
      onSelect(Number(value));
    },
  });
  return (
    <View
      ref={group}
      role="radiogroup"
      aria-label={t('exercise.satbChooseBar')}
      style={styles.bars}
    >
      {columns.map(({ left, width }, index) => {
        const harmony = harmonies[index] ?? '';
        const note = notes[index];
        return (
          <InputKey
            key={index}
            testID={`satb-bar-${String(index + 1)}`}
            state={state(index)}
            role="radio"
            aria-checked={index === selected}
            aria-label={`${t('exercise.satbBar', { bar: index + 1 })}: ${harmony}, ${note ?? t('exercise.satbEmpty')}`}
            onPress={() => {
              onSelect(index);
            }}
            style={[styles.bar, { left: left + SPACE.xs / 2, width: width - SPACE.xs }]}
          >
            {(look) => (
              <>
                <AppText variant="footnote" role="none" style={{ color: look.text }}>
                  {harmony.split(' ')[0]}
                </AppText>
                <MusicText variant="small" style={{ color: look.text }}>
                  {note ?? '–'}
                </MusicText>
              </>
            )}
          </InputKey>
        );
      })}
    </View>
  );
}

/** Ein Schritt am ganzen Satz: am Rechner mit Text, sonst nur das Symbol */
function EditKey(props: {
  readonly icon: IconName;
  readonly label: string;
  readonly disabled: boolean;
  readonly onPress: () => void;
}) {
  return useWide() ? (
    <Button size="medium" variant="ghost" {...props} />
  ) : (
    <IconButton {...props} />
  );
}

const styles = StyleSheet.create({
  editor: { gap: SPACE.m },
  listen: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: SPACE.s,
    padding: SPACE.s,
  },
  error: { textAlign: 'center' },
  title: { padding: SPACE.s },
  steps: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: SPACE.m },
  bars: { height: 68 },
  bar: { position: 'absolute', top: 0, paddingVertical: SPACE.xs },
});
