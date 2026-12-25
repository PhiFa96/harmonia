// Umschalter: wenige kurze Möglichkeiten nebeneinander in einer Spur, z. B. monatlich oder jährlich.
// Die gewählte liegt als Taste obenauf; der Zustand steht zusätzlich in aria-pressed.

import type { StyleProp, ViewStyle } from 'react-native';
import { Platform, StyleSheet, View } from 'react-native';

import { RADIUS, SPACE, TOUCH } from '../tokens.ts';
import type { IconName } from './icons.tsx';
import { Icon } from './icons.tsx';
import { KeySurface } from './key-surface.tsx';
import { AppText } from './text.tsx';
import { useUiTheme } from './theme.tsx';

export interface SegmentsProps<T extends string> {
  /** Name der Gruppe für den Screenreader */
  readonly label: string;
  readonly options: readonly {
    readonly value: T;
    readonly label: string;
    /** Vollständiger Name, wenn die Aufschrift gekürzt ist; enthält die Aufschrift. */
    readonly accessibilityLabel?: string;
    /** Steht vor der Aufschrift, z. B. ein Schloss; die Bedeutung gehört in `accessibilityLabel`. */
    readonly icon?: IconName;
    readonly testID?: string;
  }[];
  readonly selected: T;
  readonly onSelect: (value: T) => void;
  readonly style?: StyleProp<ViewStyle>;
  readonly testID?: string;
}

export function Segments<T extends string>({
  label,
  options,
  selected,
  onSelect,
  style,
  testID,
}: SegmentsProps<T>) {
  const { colors } = useUiTheme();
  return (
    <View
      role="group"
      aria-label={label}
      style={[styles.track, { backgroundColor: colors.sunken }, style]}
      {...(testID === undefined ? {} : { testID })}
    >
      {options.map((option) => {
        const chosen = option.value === selected;
        return (
          <KeySurface
            key={option.value}
            {...(option.testID === undefined ? {} : { testID: option.testID })}
            role="button"
            aria-label={option.accessibilityLabel ?? option.label}
            {...(Platform.OS === 'web'
              ? { 'aria-pressed': chosen }
              : { accessibilityState: { selected: chosen } })}
            onPress={() => {
              onSelect(option.value);
            }}
            face={chosen ? colors.surface : 'transparent'}
            border={chosen ? colors.primary : 'transparent'}
            radius={RADIUS.input}
            style={[styles.segment, options.length > EVEN_UP_TO ? styles.byText : null]}
          >
            {option.icon ? (
              <Icon
                name={option.icon}
                size={14}
                strokeWidth={2.4}
                color={chosen ? colors.primary : colors.textMuted}
              />
            ) : null}
            <AppText variant="small" tone={chosen ? 'primary' : 'muted'} style={styles.label}>
              {option.label}
            </AppText>
          </KeySurface>
        );
      })}
    </View>
  );
}

/** Bis zu dieser Zahl sind alle gleich breit; darüber richtet sich die Breite nach dem Text. */
const EVEN_UP_TO = 3;

const styles = StyleSheet.create({
  track: { flexDirection: 'row', borderRadius: RADIUS.control, padding: SPACE.xs },
  segment: {
    flex: 1,
    minHeight: TOUCH.min,
    flexDirection: 'row',
    gap: SPACE.xs,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACE.m,
  },
  label: { textAlign: 'center', flexShrink: 1 },
  byText: { flexBasis: 'auto', paddingHorizontal: SPACE.xs },
});
