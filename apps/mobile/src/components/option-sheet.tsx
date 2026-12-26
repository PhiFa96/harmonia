import { RADIUS, SPACE, TOUCH } from '@harmonia/ui';
import { AppText, BottomSheet, Icon, PressRow, useHaptics, useUiTheme } from '@harmonia/ui/native';
import { useTranslation } from 'react-i18next';
import type { ViewInstance } from 'react-native';
import { Platform, StyleSheet, View } from 'react-native';
import { useRef } from 'react';
import { useWebChoiceInput } from './use-web-choice-input';

export interface Option<T extends string> {
  readonly value: T;
  readonly label: string;
}

interface OptionSheetProps<T extends string> {
  readonly visible: boolean;
  readonly onClose: () => void;
  readonly title: string;
  readonly options: readonly Option<T>[];
  readonly selected: T;
  readonly onSelect: (value: T) => void;
}

/** Auswahl aus wenigen Möglichkeiten (Optionsfelder) in einem Dialog; die Auswahl schließt ihn. */
export function OptionSheet<T extends string>({
  visible,
  onClose,
  title,
  options,
  selected,
  onSelect,
}: OptionSheetProps<T>) {
  const { t } = useTranslation();
  return (
    <BottomSheet visible={visible} onClose={onClose} title={title} closeLabel={t('common.close')}>
      <OptionRows
        title={title}
        options={options}
        selected={selected}
        onSelect={onSelect}
        onClose={onClose}
      />
    </BottomSheet>
  );
}

/** Mounted with the actual dialog, so DOM refs exist before keyboard listeners attach. */
function OptionRows<T extends string>({
  title,
  options,
  selected,
  onSelect,
  onClose,
}: Omit<OptionSheetProps<T>, 'visible'>) {
  const { colors } = useUiTheme();
  const haptics = useHaptics();
  const group = useRef<ViewInstance>(null);
  const select = (value: string) => {
    const option = options.find((entry) => entry.value === value);
    if (!option) return;
    haptics.tap();
    onSelect(option.value);
    onClose();
  };
  useWebChoiceInput(group, {
    choices: options.map((option) => option.value),
    enabled: true,
    select,
    focusOnly: true,
  });
  return (
    <View ref={group} role="radiogroup" aria-label={title} style={styles.rows}>
      {options.map((option, index) => {
        const checked = option.value === selected;
        return (
          <PressRow
            key={option.value}
            role="radio"
            aria-label={option.label}
            aria-checked={checked}
            {...(Platform.OS === 'web'
              ? {
                  tabIndex:
                    checked || (!options.some((entry) => entry.value === selected) && index === 0)
                      ? 0
                      : -1,
                }
              : {})}
            onPress={() => {
              select(option.value);
            }}
            style={[styles.row, checked ? { backgroundColor: colors.primarySoft } : null]}
          >
            <AppText style={styles.label} tone={checked ? 'primary' : 'default'}>
              {option.label}
            </AppText>
            {checked ? <Icon name="check" color={colors.primaryText} strokeWidth={2.6} /> : null}
          </PressRow>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  // Die Zeilen ragen über den Rand hinaus, damit ihr Text unter der Überschrift beginnt.
  rows: { gap: SPACE.xs, marginHorizontal: -SPACE.m },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: TOUCH.buttonLarge,
    gap: SPACE.m,
    paddingHorizontal: SPACE.m,
    borderRadius: RADIUS.control,
  },
  label: { flex: 1 },
});
