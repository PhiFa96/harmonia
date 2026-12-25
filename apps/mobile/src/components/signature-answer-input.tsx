import type { Evaluation, KeySignatureItem } from '@harmonia/exercises';
import {
  signatureAnswerId,
  signatureAnswerNotes,
  signatureInputNotes,
  signatureNoteLabel,
  signatureSolutionScore,
} from '@harmonia/exercises';
import { SignatureEntry } from '@harmonia/notation/native';
import { SPACE, TOUCH } from '@harmonia/ui';
import { AppText, MusicText, useUiTheme } from '@harmonia/ui/native';
import { useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ViewInstance } from 'react-native';
import { Platform, StyleSheet, View } from 'react-native';
import { useMusicLocale } from '@/i18n';
import { AccidentalGlyph } from './accidental-bar';
import { EraserKey } from './eraser-key';
import { InputKey } from './input-key';
import { SolutionCard } from './solution-card';
import { StaffCard } from './staff-card';
import { useWebChoiceInput } from './use-web-choice-input';

interface Props {
  readonly item: KeySignatureItem;
  readonly answer: string | null;
  readonly result?: Evaluation;
  readonly showSolution: boolean;
  readonly onSelect: (answer: string | null) => void;
}
/** Vorzeichnung Zeichen für Zeichen eingeben; das Notensystem zeigt sie in der eingegebenen Reihenfolge. */
export function SignatureAnswerInput({ item, answer, result, showSolution, onSelect }: Props) {
  const { t } = useTranslation(),
    locale = useMusicLocale(),
    { colors } = useUiTheme();
  const [alter, setAlter] = useState<1 | -1>(1);
  const group = useRef<ViewInstance>(null);
  useWebChoiceInput(group, {
    choices: ['1', '-1'],
    enabled: !result,
    select: (value) => {
      setAlter(value === '1' ? 1 : -1);
    },
  });
  const notes = useMemo(() => signatureAnswerNotes(answer) ?? [], [answer]);
  const full = notes.length === 7;
  const none = answer !== null && !notes.length;
  const status =
    answer === null
      ? t('exercise.signatureNothingEntered')
      : t('exercise.signatureEntered', {
          notes: notes.length
            ? notes.map((note) => signatureNoteLabel(note, locale)).join(' → ')
            : t('exercise.signatureEmpty'),
        });
  return (
    <View style={styles.container}>
      <StaffCard status={status}>
        <View style={styles.staff}>
          <SignatureEntry clef={item.clef} notes={notes} color={colors.text} />
        </View>
      </StaffCard>
      {result ? null : (
        <>
          <View
            ref={group}
            role="radiogroup"
            aria-label={t('exercise.signatureInput')}
            style={styles.row}
          >
            {([1, -1] as const).map((value) => (
              <InputKey
                key={value}
                state={alter === value ? 'selected' : 'open'}
                role="radio"
                aria-checked={alter === value}
                aria-label={t(value === 1 ? 'exercise.signatureSharp' : 'exercise.signatureFlat')}
                {...(Platform.OS === 'web' ? { tabIndex: alter === value ? 0 : -1 } : {})}
                onPress={() => {
                  setAlter(value);
                }}
                style={styles.sign}
              >
                {(look) => (
                  <>
                    <AccidentalGlyph alter={value} color={look.text} size={30} />
                    <AppText style={[styles.strong, { color: look.text }]}>
                      {t(value === 1 ? 'exercise.signatureSharp' : 'exercise.signatureFlat')}
                    </AppText>
                  </>
                )}
              </InputKey>
            ))}
          </View>
          <View style={styles.notes}>
            {signatureInputNotes(alter).map((note) => (
              <InputKey
                key={note.letter}
                state={full ? 'rest' : 'open'}
                role="button"
                aria-label={t('exercise.signatureAppend', {
                  note: signatureNoteLabel(note, locale),
                })}
                aria-disabled={full}
                disabled={full}
                onPress={() => {
                  onSelect(signatureAnswerId([...notes, note]));
                }}
                style={styles.note}
              >
                {(look) => (
                  <MusicText role="none" style={[styles.strong, { color: look.text }]}>
                    {signatureNoteLabel(note, locale)}
                  </MusicText>
                )}
              </InputKey>
            ))}
          </View>
          <View style={styles.row}>
            <InputKey
              state={none ? 'selected' : 'open'}
              role="button"
              aria-pressed={none}
              onPress={() => {
                onSelect(signatureAnswerId([]));
              }}
              style={styles.none}
            >
              {(look) => (
                <AppText style={[styles.strong, { color: look.text }]}>
                  {t('exercise.signatureNoAccidentals')}
                </AppText>
              )}
            </InputKey>
            <EraserKey
              label={t('exercise.signatureRemoveLast')}
              disabled={!notes.length}
              onPress={() => {
                onSelect(signatureAnswerId(notes.slice(0, -1)));
              }}
            />
          </View>
        </>
      )}
      {showSolution ? <SolutionCard score={signatureSolutionScore(item)} /> : null}
    </View>
  );
}
const styles = StyleSheet.create({
  container: { gap: SPACE.m },
  staff: { alignItems: 'center' },
  row: { flexDirection: 'row', gap: SPACE.s },
  sign: { flex: 1, flexDirection: 'row', gap: SPACE.s, minHeight: TOUCH.buttonMedium },
  // Sieben Stammtöne nebeneinander; auf sehr schmalen Geräten in zwei Reihen
  notes: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.xs + 2 },
  note: { flexGrow: 1, flexBasis: 44, minHeight: TOUCH.buttonLarge },
  none: { flex: 1, minHeight: TOUCH.buttonMedium },
  strong: { fontFamily: 'Figtree-SemiBold' },
});
