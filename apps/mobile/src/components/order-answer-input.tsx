import type { Evaluation, OrderItem } from '@harmonia/exercises';
import {
  choiceLabel,
  knowledgeStatuses,
  orderAnswerId,
  orderAnswerValues,
} from '@harmonia/exercises';
import { FONT_FAMILIES, RADIUS, SPACE, TOUCH } from '@harmonia/ui';
import { AppText, Icon, IconButton, MusicText, useUiTheme } from '@harmonia/ui/native';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { useMusicLocale } from '@/i18n';
import { InputKey } from './input-key';

interface Props {
  readonly item: OrderItem;
  readonly answer: string | null;
  readonly result?: Evaluation;
  readonly onSelect: (value: string | null) => void;
}

/**
 * Reihenfolge bilden: nummerierte Plätze von oben nach unten, darunter die Angaben als Tasten. Der erste und
 * der letzte Platz sagen, welches Ende dorthin gehört, damit die Richtung nicht verloren geht.
 */
export function OrderAnswerInput({ item, answer, result, onSelect }: Props) {
  const { t } = useTranslation();
  const locale = useMusicLocale();
  const { colors } = useUiTheme();
  const values = orderAnswerValues(item, answer ?? '') ?? [];
  const statuses = result ? knowledgeStatuses(item, answer ?? '') : undefined;
  const last = item.values.length - 1;
  const edit = (next: readonly string[]) => {
    if (!result) onSelect(orderAnswerId(next));
  };
  const move = (index: number, change: number) => {
    const next = [...values],
      source = next[index],
      target = next[index + change];
    if (source === undefined || target === undefined) return;
    next[index] = target;
    next[index + change] = source;
    edit(next);
  };
  const end = (index: number) =>
    index === 0 || index === last
      ? t(
          `exercise.orderEnd_${item.topic}_${(index === 0) === (item.direction === 'ascending') ? 'low' : 'high'}`,
        )
      : null;
  return (
    <View style={styles.container}>
      <View role="group" aria-label={t('exercise.orderAnswer')} style={styles.slots}>
        {item.values.map((_, index) => {
          const id = values[index];
          const status = statuses?.[index];
          const place = (
            <AppText
              variant="small"
              tone={id === undefined ? 'muted' : 'primary'}
              aria-hidden
              style={styles.place}
            >
              {String(index + 1)}
            </AppText>
          );
          if (id === undefined)
            return (
              <View
                key={index}
                aria-hidden
                style={[styles.slot, styles.empty, { borderColor: colors.borderStrong }]}
              >
                {place}
                <AppText tone="muted">{end(index)}</AppText>
              </View>
            );
          const label = choiceLabel(item, id, locale);
          return (
            <View
              key={index}
              testID={`order-position-${String(index)}`}
              style={[
                styles.slot,
                {
                  backgroundColor:
                    status === undefined
                      ? colors.surface
                      : status
                        ? colors.successSoft
                        : colors.dangerSoft,
                  borderColor:
                    status === undefined
                      ? colors.surfaceEdge
                      : status
                        ? colors.success
                        : colors.danger,
                },
              ]}
            >
              {place}
              <MusicText
                aria-label={t('exercise.orderPosition', { index: index + 1, value: label })}
                style={styles.label}
              >
                {label}
              </MusicText>
              {status === undefined ? (
                <>
                  <IconButton
                    testID={`order-up-${String(index)}`}
                    icon="chevronUp"
                    size={22}
                    label={t('exercise.orderUp', { value: label })}
                    disabled={index === 0}
                    onPress={() => {
                      move(index, -1);
                    }}
                  />
                  <IconButton
                    testID={`order-down-${String(index)}`}
                    icon="chevronDown"
                    size={22}
                    label={t('exercise.orderDown', { value: label })}
                    disabled={index === values.length - 1}
                    onPress={() => {
                      move(index, 1);
                    }}
                  />
                  <IconButton
                    testID={`order-remove-${String(index)}`}
                    icon="close"
                    size={20}
                    color={colors.textMuted}
                    label={t('exercise.orderRemove', { value: label })}
                    onPress={() => {
                      edit(values.filter((__, position) => position !== index));
                    }}
                  />
                </>
              ) : (
                <View style={styles.status}>
                  <Icon
                    name={status ? 'check' : 'close'}
                    size={20}
                    color={status ? colors.success : colors.danger}
                    strokeWidth={2.8}
                  />
                  <AppText variant="small" tone={status ? 'success' : 'danger'}>
                    {t(status ? 'highlight.correct' : 'highlight.wrong')}
                  </AppText>
                </View>
              )}
            </View>
          );
        })}
      </View>
      {result ? null : (
        <>
          <AppText variant="small" tone="muted" aria-live="polite">
            {t('exercise.orderFilled', { count: values.length, total: item.values.length })}
          </AppText>
          <View role="group" aria-label={t('exercise.orderChoices')} style={styles.bank}>
            {item.choices.map((id) => {
              const used = values.includes(id);
              return (
                <InputKey
                  key={id}
                  testID={`order-option-${id}`}
                  state={used ? 'rest' : 'open'}
                  role="button"
                  aria-disabled={used}
                  disabled={used}
                  onPress={() => {
                    if (!used) edit([...values, id]);
                  }}
                  style={styles.option}
                >
                  {(look) => (
                    <MusicText role="none" style={[styles.optionText, { color: look.text }]}>
                      {choiceLabel(item, id, locale)}
                    </MusicText>
                  )}
                </InputKey>
              );
            })}
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: SPACE.l },
  slots: { gap: SPACE.s },
  slot: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: TOUCH.buttonLarge,
    borderWidth: 2,
    borderRadius: RADIUS.control,
    paddingLeft: SPACE.l,
    paddingRight: SPACE.xs,
    gap: SPACE.xs,
  },
  empty: { borderStyle: 'dashed' },
  place: { minWidth: SPACE.xl },
  label: { flex: 1, fontFamily: FONT_FAMILIES.semibold, paddingVertical: SPACE.s },
  status: { flexDirection: 'row', alignItems: 'center', gap: SPACE.xs, paddingRight: SPACE.m },
  bank: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.s },
  option: {
    width: '48%',
    flexGrow: 1,
    paddingHorizontal: SPACE.m,
    paddingVertical: SPACE.s,
  },
  optionText: { fontFamily: FONT_FAMILIES.semibold, textAlign: 'center' },
});
