import type { Evaluation, MatchItem } from '@harmonia/exercises';
import {
  knowledgeChoiceFact,
  knowledgeDefinition,
  knowledgeFactId,
  knowledgeFactLabel,
  knowledgeStatuses,
  matchAnswerId,
  matchAnswerValues,
} from '@harmonia/exercises';
import { FONT_FAMILIES, SPACE, TOUCH } from '@harmonia/ui';
import { AppText, Icon, MusicText, useUiTheme } from '@harmonia/ui/native';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ViewInstance } from 'react-native';
import { Platform, StyleSheet, View } from 'react-native';
import { useMusicLocale } from '@/i18n';
import { EraserKey } from './eraser-key';
import { ExerciseChoices } from './exercise-choices';
import { InputKey } from './input-key';
import { useWebChoiceInput } from './use-web-choice-input';

interface Props {
  readonly item: MatchItem;
  readonly answer: string | null;
  readonly result?: Evaluation;
  readonly onSelect: (value: string | null) => void;
}

/**
 * Begriffe zuordnen: oben die Begriffe als Tasten, darunter die Erklärungen. Jede Erklärung hat eine leere
 * Stelle, in die der gewählte Begriff rutscht. Nach der Wertung stehen die Paare untereinander.
 */
export function MatchAnswerInput({ item, answer, result, onSelect }: Props) {
  const { t } = useTranslation();
  const locale = useMusicLocale();
  const { colors } = useUiTheme();
  const [selected, setSelected] = useState(0);
  const group = useRef<ViewInstance>(null);
  const values = matchAnswerValues(item, answer ?? '') ?? item.facts.map(() => null);
  const ids = item.facts.map(knowledgeFactId);
  const terms = item.facts.map((fact) => knowledgeFactLabel(fact, locale));
  const statuses = result ? knowledgeStatuses(item, answer ?? '') : undefined;
  const selectTerm = (id: string) => {
    if (!result) setSelected(ids.indexOf(id));
  };
  useWebChoiceInput(group, { choices: ids, enabled: !result, select: selectTerm });
  const edit = (value: string | null) => {
    if (result) return;
    onSelect(
      matchAnswerId(
        values.map((previous, index) =>
          index === selected ? value : previous === value && value !== null ? null : previous,
        ),
      ),
    );
  };
  const current = terms[selected];
  return (
    <View style={styles.container}>
      <View
        ref={group}
        role="radiogroup"
        aria-label={t('exercise.matchSelectTerm')}
        style={result ? styles.pairs : styles.terms}
      >
        {terms.map((term, index) => {
          const id = ids[index] ?? '';
          const chosen = knowledgeChoiceFact(item, values[index] ?? '');
          const status = statuses?.[index];
          const definition = chosen
            ? knowledgeDefinition(chosen, locale)
            : t('exercise.matchUnset');
          return (
            <InputKey
              key={id}
              testID={`match-term-${String(index)}`}
              state={
                status === undefined
                  ? index === selected
                    ? 'selected'
                    : 'open'
                  : status
                    ? 'correct'
                    : 'wrong'
              }
              role="radio"
              aria-checked={index === selected}
              aria-disabled={!!result}
              disabled={!!result}
              aria-label={`${term}, ${definition}${status === undefined ? '' : `, ${t(status ? 'highlight.correct' : 'highlight.wrong')}`}`}
              {...(Platform.OS === 'web'
                ? { tabIndex: !result && index === selected ? 0 : -1 }
                : {})}
              onPress={() => {
                selectTerm(id);
              }}
              style={result ? styles.pair : styles.term}
            >
              {(look) =>
                result ? (
                  <>
                    <View style={styles.pairText}>
                      <MusicText style={styles.strong}>{term}</MusicText>
                      <MusicText variant="small" tone="muted">
                        {definition}
                      </MusicText>
                    </View>
                    {look.icon ? (
                      <Icon name={look.icon} size={20} color={look.line} strokeWidth={2.8} />
                    ) : null}
                  </>
                ) : (
                  <>
                    <MusicText role="none" style={[styles.strong, { color: look.text }]}>
                      {term}
                    </MusicText>
                    {/* Punkt: Dieser Begriff hat schon eine Erklärung. */}
                    <View
                      style={[
                        styles.dot,
                        chosen
                          ? { backgroundColor: colors.primary, borderColor: colors.primary }
                          : { borderColor: look.line },
                      ]}
                    />
                  </>
                )
              }
            </InputKey>
          );
        })}
      </View>
      {!result && current !== undefined ? (
        <>
          <MusicText variant="title3">
            {t('exercise.matchDefinitions', { term: current })}
          </MusicText>
          <ExerciseChoices
            item={item}
            answer={values[selected] ?? null}
            owner={(value) => terms[values.indexOf(value)] ?? null}
            onSelect={edit}
          />
          <View style={styles.footer}>
            <AppText variant="small" tone="muted" aria-live="polite" style={styles.count}>
              {t('exercise.matchFilled', {
                count: values.filter((value) => value !== null).length,
                total: item.facts.length,
              })}
            </AppText>
            <EraserKey
              label={t('exercise.matchClear')}
              disabled={values[selected] === null}
              onPress={() => {
                edit(null);
              }}
            />
          </View>
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: SPACE.l },
  // Begriffe stehen wie Wortkärtchen nebeneinander, jedes so breit wie sein Text.
  terms: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.s },
  term: {
    flexGrow: 1,
    flexDirection: 'row',
    gap: SPACE.s,
    minHeight: TOUCH.buttonMedium,
    paddingHorizontal: SPACE.l,
    paddingVertical: SPACE.s,
  },
  strong: { fontFamily: FONT_FAMILIES.semibold, flexShrink: 1 },
  dot: { width: 10, height: 10, borderRadius: 5, borderWidth: 2 },
  pairs: { gap: SPACE.s },
  pair: {
    flexDirection: 'row',
    gap: SPACE.m,
    paddingHorizontal: SPACE.l,
    paddingVertical: SPACE.m,
  },
  pairText: { flex: 1, gap: SPACE.xs },
  footer: { flexDirection: 'row', alignItems: 'center', gap: SPACE.m },
  count: { flex: 1 },
});
