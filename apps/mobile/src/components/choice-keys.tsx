import { keyboardOrder } from '@harmonia/exercises';
import { FONT_FAMILIES, RADIUS, SPACE, TOUCH } from '@harmonia/ui';
import { AppText, Icon, KeySurface, MusicText, useUiTheme } from '@harmonia/ui/native';
import { useTranslation } from 'react-i18next';
import { useRef } from 'react';
import type { ViewInstance } from 'react-native';
import { Platform, StyleSheet, View } from 'react-native';
import { usePageRoot } from './action-dock';
import { answerLook } from './answer-look';
import { useChoiceDigits } from './use-choice-digits';
import { useWebChoiceInput } from './use-web-choice-input';
import { useWide } from './use-wide';

/**
 * Anordnung nach der Länge der Antworten: Tonnamen wie Klaviertasten nebeneinander, andere kurze Antworten
 * in einer Reihe, mittlere paarweise, lange untereinander, damit sie sich in Ruhe lesen lassen. Auf breiten
 * Fenstern stehen auch drei oder vier mittlere in einer Reihe; so bleiben Aufgabe und Erklärung zusammen
 * sichtbar.
 */
type Arrangement = 'keys' | 'row' | 'strip' | 'pairs' | 'list';
const KEY_LABEL = 4;
/** Zeichen je Aufschrift, die in einer Reihe aus drei oder vier Tasten Platz haben */
const STRIP_LABEL: Readonly<Record<number, number>> = { 3: 18, 4: 14 };
const PAIR_LABEL = 22;

function arrange(
  choices: readonly string[],
  label: (choice: string) => string,
  wide: boolean,
): { readonly arrangement: Arrangement; readonly ordered: readonly string[] } {
  const longest = Math.max(...choices.map((choice) => Array.from(label(choice)).length));
  if (choices.length >= 3 && choices.length <= 5 && longest <= KEY_LABEL) {
    // Klaviertasten in falscher Reihenfolge wären ein falsches Bild.
    const keys = keyboardOrder(choices);
    return keys ? { arrangement: 'keys', ordered: keys } : { arrangement: 'row', ordered: choices };
  }
  if (wide && longest <= (STRIP_LABEL[choices.length] ?? 0))
    return { arrangement: 'strip', ordered: choices };
  return {
    arrangement: choices.length % 2 === 0 && longest <= PAIR_LABEL ? 'pairs' : 'list',
    ordered: choices,
  };
}

export interface ChoiceKeysProps {
  readonly choices: readonly string[];
  readonly label: (choice: string) => string;
  readonly answer: string | null;
  /** Die richtige Antwort; angegeben, sobald gewertet ist */
  readonly expected?: string | undefined;
  /** Schon versuchte falsche Antworten: Sie bleiben angekreuzt stehen und lassen sich nicht mehr wählen. */
  readonly missed?: readonly string[];
  readonly disabled?: boolean;
  /** Zuordnen: der Begriff, dem diese Erklärung schon gehört, sonst null */
  readonly owner?: ((choice: string) => string | null) | undefined;
  readonly onSelect: (choice: string) => void;
  /** Enter auf der schon gewählten Antwort prüft sie (Web). */
  readonly onSubmit?: (() => void) | undefined;
}

/** Antworten zur Auswahl, jede eine Taste. Nach der Wertung zeigen sie Richtig und Falsch. */
export function ChoiceKeys({
  choices,
  label: nameOf,
  answer,
  expected,
  missed = [],
  disabled = false,
  owner,
  onSelect,
  onSubmit,
}: ChoiceKeysProps) {
  const { t } = useTranslation();
  const { colors } = useUiTheme();
  const wide = useWide();
  const group = useRef<ViewInstance>(null);
  const page = usePageRoot();
  const rated = expected !== undefined;
  const enabled = !rated && !disabled;
  const { arrangement, ordered } = arrange(choices, nameOf, wide);
  const select = (value: string) => {
    if (!missed.includes(value)) onSelect(value);
  };
  useWebChoiceInput(group, {
    choices: ordered,
    enabled,
    select,
    ...(onSubmit ? { selected: answer, submit: onSubmit } : {}),
  });
  useChoiceDigits(page, group, { choices: ordered, enabled, select });
  // Am Rechner zeigt jede Antwort ihre Zifferntaste.
  const digits = Platform.OS === 'web' && wide && page !== null;
  // Mit der Tabulatortaste erreicht man die gewählte Antwort, sonst die erste, die noch offen ist.
  const reachable =
    answer !== null && !missed.includes(answer)
      ? answer
      : ordered.find((value) => !missed.includes(value));
  return (
    <View
      ref={group}
      role="radiogroup"
      aria-label={t('exercise.answers')}
      style={[styles.choices, styles[arrangement]]}
    >
      {ordered.map((value, index) => {
        const selected = answer === value;
        const correct = expected === value;
        const tried = missed.includes(value);
        const wrong = tried || (rated && selected && !correct);
        const usable = enabled && !tried;
        const label = nameOf(value);
        const { face, line, edge, text, icon } = answerLook(
          correct ? 'correct' : wrong ? 'wrong' : rated ? 'rest' : selected ? 'selected' : 'open',
          colors,
        );
        const term = owner?.(value) ?? null;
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
            aria-disabled={!usable}
            aria-label={`${term === null ? '' : `${term}: `}${label}${correct ? `, ${t('highlight.correct')}` : wrong ? `, ${t('highlight.wrong')}` : ''}`}
            disabled={!usable}
            {...(Platform.OS === 'web'
              ? { tabIndex: enabled && value === reachable ? 0 : -1 }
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
            {owner ? (
              <View style={styles.matched}>
                <TermSlot term={term} />
                <MusicText role="none" style={{ color: text }}>
                  {label}
                </MusicText>
              </View>
            ) : (
              <MusicText
                variant={arrangement === 'keys' || arrangement === 'row' ? 'title2' : 'body'}
                role="none"
                style={[LABEL_STYLES[arrangement], { color: text }]}
              >
                {label}
              </MusicText>
            )}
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

/** Leere Stelle vor einer Erklärung; hier erscheint der Begriff, dem sie zugeordnet ist. */
function TermSlot({ term }: { readonly term: string | null }) {
  const { colors } = useUiTheme();
  return (
    <View
      style={[
        styles.slot,
        term === null
          ? { borderColor: colors.borderStrong, borderStyle: 'dashed' }
          : { borderColor: colors.primary, backgroundColor: colors.primary },
      ]}
    >
      {term === null ? null : (
        <MusicText variant="small" role="none" tone="onPrimary">
          {term}
        </MusicText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  choices: { gap: SPACE.s },
  keys: { flexDirection: 'row', justifyContent: 'center', gap: SPACE.xs + 2 },
  row: { flexDirection: 'row' },
  strip: { flexDirection: 'row' },
  pairs: { flexDirection: 'row', flexWrap: 'wrap' },
  list: {},
  choice: { alignItems: 'center', justifyContent: 'center' },
  digit: { position: 'absolute', top: SPACE.s, left: SPACE.m - 2 },
  listDigit: { minWidth: SPACE.m, textAlign: 'center' },
  icon: { position: 'absolute', top: SPACE.s, right: SPACE.s },
  matched: { flex: 1, alignItems: 'flex-start', gap: SPACE.s },
  slot: {
    minWidth: 88,
    minHeight: 28,
    justifyContent: 'center',
    borderWidth: 1.5,
    borderRadius: RADIUS.mark,
    paddingHorizontal: SPACE.s + 2,
  },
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
  // Die Aufschrift steht unter Ziffer und Haken, damit lange Namen sie nicht berühren.
  strip: {
    flex: 1,
    minHeight: 76,
    justifyContent: 'flex-end',
    paddingHorizontal: SPACE.xs,
    paddingTop: SPACE.xl,
    paddingBottom: SPACE.m,
  },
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
  strip: { fontFamily: FONT_FAMILIES.semibold, textAlign: 'center' },
  pairs: { fontFamily: FONT_FAMILIES.semibold, textAlign: 'center' },
  list: { fontFamily: FONT_FAMILIES.semibold, flex: 1 },
});
