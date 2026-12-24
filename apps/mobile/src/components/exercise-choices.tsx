import type { Evaluation, ExerciseItem } from '@harmonia/exercises';
import { choiceLabel, keyboardOrder } from '@harmonia/exercises';
import type { ColorTokens } from '@harmonia/ui';
import { FONT_FAMILIES, RADIUS, SPACE, TOUCH } from '@harmonia/ui';
import type { IconName } from '@harmonia/ui/native';
import { AppText, Icon, KeySurface, MusicText, useUiTheme } from '@harmonia/ui/native';
import { useTranslation } from 'react-i18next';
import { useRef } from 'react';
import type { ViewInstance } from 'react-native';
import { Platform, StyleSheet, View } from 'react-native';
import { useLocale } from '@/i18n';
import { usePageRoot } from './action-dock';
import { useChoiceDigits } from './use-choice-digits';
import { useWebChoiceInput } from './use-web-choice-input';
import { useWide } from './use-wide';

/**
 * Anordnung nach der Länge der Antworten: Tonnamen wie Klaviertasten nebeneinander, andere kurze Antworten
 * in einer Reihe, mittlere paarweise, lange untereinander, damit sie sich in Ruhe lesen lassen.
 */
type Arrangement = 'keys' | 'row' | 'pairs' | 'list';
const KEY_LABEL = 4;
const PAIR_LABEL = 22;

function arrange(
  choices: readonly string[],
  label: (choice: string) => string,
): { readonly arrangement: Arrangement; readonly ordered: readonly string[] } {
  const longest = Math.max(...choices.map((choice) => Array.from(label(choice)).length));
  if (choices.length >= 3 && choices.length <= 5 && longest <= KEY_LABEL) {
    // Klaviertasten in falscher Reihenfolge wären ein falsches Bild.
    const keys = keyboardOrder(choices);
    return keys ? { arrangement: 'keys', ordered: keys } : { arrangement: 'row', ordered: choices };
  }
  return {
    arrangement: choices.length % 2 === 0 && longest <= PAIR_LABEL ? 'pairs' : 'list',
    ordered: choices,
  };
}

/** `rest` sind die übrigen Antworten nach der Wertung. */
type ChoiceState = 'open' | 'selected' | 'correct' | 'wrong' | 'rest';

interface Look {
  readonly face: string;
  readonly line: string;
  readonly edge: string;
  readonly text: string;
  readonly icon?: IconName;
}

function look(state: ChoiceState, c: ColorTokens): Look {
  switch (state) {
    case 'open':
      return { face: c.surface, line: c.surfaceEdge, edge: c.surfaceEdge, text: c.text };
    case 'selected':
      return {
        face: c.primarySoft,
        line: c.primary,
        edge: c.primary,
        text: c.primaryText,
        icon: 'target',
      };
    case 'correct':
      return {
        face: c.successSoft,
        line: c.success,
        edge: c.success,
        text: c.text,
        icon: 'check',
      };
    case 'wrong':
      return { face: c.dangerSoft, line: c.danger, edge: c.danger, text: c.text, icon: 'close' };
    case 'rest':
      return { face: c.background, line: c.border, edge: 'transparent', text: c.textMuted };
  }
}

export function ExerciseChoices({
  item,
  answer,
  result,
  disabled = false,
  onSelect,
  onSubmit,
}: {
  readonly item: ExerciseItem;
  readonly answer: string | null;
  readonly result?: Evaluation;
  readonly disabled?: boolean;
  readonly onSelect: (value: string) => void;
  /** Enter auf der schon gewählten Antwort prüft sie (Web). */
  readonly onSubmit?: () => void;
}) {
  const { t } = useTranslation();
  const locale = useLocale();
  const { colors } = useUiTheme();
  const wide = useWide();
  const group = useRef<ViewInstance>(null);
  const page = usePageRoot();
  const enabled = !result && !disabled;
  const { arrangement, ordered } = arrange(item.choices, (value) =>
    choiceLabel(item, value, locale),
  );
  useWebChoiceInput(group, {
    choices: ordered,
    enabled,
    select: onSelect,
    ...(onSubmit ? { selected: answer, submit: onSubmit } : {}),
  });
  useChoiceDigits(page, group, { choices: ordered, enabled, select: onSelect });
  // Am Rechner zeigt jede Antwort ihre Zifferntaste.
  const digits = Platform.OS === 'web' && wide && page !== null;
  return (
    <View
      ref={group}
      role="radiogroup"
      aria-label={t('exercise.answers')}
      style={[styles.choices, styles[arrangement]]}
    >
      {ordered.map((value, index) => {
        const selected = answer === value;
        const correct = result?.expected === value;
        const wrong = result !== undefined && selected && !correct;
        const label = choiceLabel(item, value, locale);
        const { face, line, edge, text, icon } = look(
          correct ? 'correct' : wrong ? 'wrong' : result ? 'rest' : selected ? 'selected' : 'open',
          colors,
        );
        const digit = digits ? (
          <AppText
            variant="footnote"
            tone="muted"
            aria-hidden
            style={arrangement === 'list' ? styles.listDigit : styles.digit}
          >
            {String(index + 1)}
          </AppText>
        ) : null;
        return (
          <KeySurface
            key={value}
            testID={`answer-${value}`}
            role="radio"
            aria-checked={selected}
            aria-disabled={!enabled}
            aria-label={`${label}${correct ? `, ${t('highlight.correct')}` : wrong ? `, ${t('highlight.wrong')}` : ''}`}
            disabled={!enabled}
            {...(Platform.OS === 'web'
              ? { tabIndex: enabled && (selected || (answer === null && index === 0)) ? 0 : -1 }
              : {})}
            onPress={() => {
              onSelect(value);
            }}
            face={face}
            border={line}
            edge={edge}
            // Die gewählte Taste bleibt gedrückt; die richtige springt bei der Auflösung wieder hoch.
            held={selected && !correct}
            style={[styles.choice, KEY_STYLES[arrangement]]}
          >
            {digit}
            <MusicText
              variant={arrangement === 'keys' || arrangement === 'row' ? 'title2' : 'body'}
              role="none"
              style={[LABEL_STYLES[arrangement], { color: text }]}
            >
              {label}
            </MusicText>
            {icon ? (
              <View aria-hidden style={arrangement === 'list' ? null : styles.icon}>
                <Icon name={icon} color={line} size={20} strokeWidth={2.8} />
              </View>
            ) : null}
          </KeySurface>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  choices: { gap: SPACE.s },
  keys: { flexDirection: 'row', justifyContent: 'center', gap: SPACE.xs + 2 },
  row: { flexDirection: 'row' },
  pairs: { flexDirection: 'row', flexWrap: 'wrap' },
  list: {},
  choice: { alignItems: 'center', justifyContent: 'center' },
  digit: { position: 'absolute', top: SPACE.s, left: SPACE.m - 2 },
  listDigit: { minWidth: SPACE.m, textAlign: 'center' },
  icon: { position: 'absolute', top: SPACE.s, right: SPACE.s },
});

const KEY_STYLES = StyleSheet.create({
  // Wie eine weiße Taste: oben fast eckig, unten rund, der Name steht am vorderen Ende.
  keys: {
    flex: 1,
    maxWidth: 104,
    minHeight: 116,
    justifyContent: 'flex-end',
    paddingBottom: SPACE.m,
    borderTopLeftRadius: RADIUS.mark,
    borderTopRightRadius: RADIUS.mark,
  },
  row: { flex: 1, minHeight: 72, paddingHorizontal: SPACE.xs, paddingVertical: SPACE.m },
  pairs: {
    width: '48%',
    flexGrow: 1,
    minHeight: 64,
    paddingHorizontal: SPACE.m,
    paddingVertical: SPACE.m,
  },
  list: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: SPACE.m,
    minHeight: TOUCH.buttonLarge,
    paddingHorizontal: SPACE.l,
    paddingVertical: SPACE.m,
  },
});

const LABEL_STYLES = StyleSheet.create({
  keys: { textAlign: 'center' },
  row: { textAlign: 'center' },
  pairs: { fontFamily: FONT_FAMILIES.semibold, textAlign: 'center' },
  list: { fontFamily: FONT_FAMILIES.semibold, flex: 1 },
});
