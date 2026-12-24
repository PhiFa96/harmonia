import { useRef } from 'react';
import type { ViewInstance } from 'react-native';
import { Platform, StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { FONT_FAMILIES, RADIUS, roundedRect, SPACE, TOUCH } from '@harmonia/ui';
import type { IconName } from '@harmonia/ui/native';
import { AppText, Icon, KeySurface, useUiTheme } from '@harmonia/ui/native';
import { useWebChoiceInput } from './use-web-choice-input';

/** Bild vor der Beschriftung: Symbol, Stufe (1–3 Balken) oder Anteil (Ring, 0–1). */
export type SetupVisual =
  { readonly icon: IconName } | { readonly level: 1 | 2 | 3 } | { readonly share: number };

export interface SetupOption<T extends string | number> {
  readonly value: T;
  readonly label: string;
  readonly description?: string;
  readonly visual?: SetupVisual;
}
export function OnboardingChoices<T extends string | number>({
  label,
  options,
  selected,
  onSelect,
  disabled = false,
  columns = 1,
}: {
  readonly label: string;
  readonly options: readonly SetupOption<T>[];
  readonly selected: T | null;
  readonly onSelect: (value: T) => void;
  readonly disabled?: boolean;
  /** Zwei Spalten für kurze Beschriftungen ohne Beschreibung. Standard: 1 */
  readonly columns?: 1 | 2;
}) {
  const { colors } = useUiTheme(),
    group = useRef<ViewInstance>(null);
  useWebChoiceInput(group, {
    choices: options.map((o) => String(o.value)),
    enabled: !disabled,
    select: (value) => {
      const option = options.find((o) => String(o.value) === value);
      if (option) onSelect(option.value);
    },
  });
  return (
    <View
      ref={group}
      role="radiogroup"
      aria-label={label}
      style={[styles.group, columns === 2 ? styles.columns : null]}
    >
      {options.map((option, index) => {
        const checked = option.value === selected;
        return (
          <KeySurface
            key={option.value}
            testID={`setup-choice-${String(option.value)}`}
            role="radio"
            aria-label={option.label}
            aria-checked={checked}
            aria-disabled={disabled}
            disabled={disabled}
            {...(Platform.OS === 'web'
              ? { tabIndex: !disabled && (checked || (selected === null && index === 0)) ? 0 : -1 }
              : {})}
            onPress={() => {
              onSelect(option.value);
            }}
            held={checked}
            face={checked ? colors.primarySoft : colors.surface}
            border={checked ? colors.primary : colors.surfaceEdge}
            edge={checked ? colors.primary : colors.surfaceEdge}
            style={[styles.option, columns === 2 ? styles.half : null]}
          >
            {option.visual ? <Visual visual={option.visual} checked={checked} /> : null}
            <View style={styles.text}>
              <AppText tone={checked ? 'primary' : 'default'} style={styles.label}>
                {option.label}
              </AppText>
              {option.description ? (
                <AppText variant="footnote" tone="muted">
                  {option.description}
                </AppText>
              ) : null}
            </View>
            <View
              style={[
                styles.mark,
                checked
                  ? { borderColor: colors.primary, backgroundColor: colors.primary }
                  : { borderColor: colors.borderStrong },
              ]}
            >
              {checked ? (
                <Icon name="check" color={colors.onPrimary} size={16} strokeWidth={3.4} />
              ) : null}
            </View>
          </KeySurface>
        );
      })}
    </View>
  );
}

const BOX = 44;

function Visual({ visual, checked }: { readonly visual: SetupVisual; readonly checked: boolean }) {
  const { colors } = useUiTheme();
  const foreground = checked ? colors.onPrimary : colors.primary;
  return (
    <View
      style={[styles.visual, { backgroundColor: checked ? colors.primary : colors.primarySoft }]}
    >
      {'icon' in visual ? (
        <Icon name={visual.icon} color={foreground} size={24} />
      ) : (
        <View aria-hidden>
          <Svg width={24} height={24} viewBox="0 0 24 24">
            {'level' in visual
              ? ([1, 2, 3] as const).map((bar) => (
                  <Path
                    key={bar}
                    d={roundedRect(bar * 7 - 5, 20 - bar * 5, 5, bar * 5, 1.6)}
                    fill={foreground}
                    opacity={bar <= visual.level ? 1 : 0.28}
                  />
                ))
              : null}
            {'share' in visual ? (
              <>
                <Circle
                  cx={12}
                  cy={12}
                  r={8.5}
                  stroke={foreground}
                  strokeOpacity={0.28}
                  strokeWidth={4}
                  fill="none"
                />
                <Circle
                  cx={12}
                  cy={12}
                  r={8.5}
                  stroke={foreground}
                  strokeWidth={4}
                  strokeLinecap="round"
                  strokeDasharray={`${String(visual.share * 2 * Math.PI * 8.5)} 100`}
                  transform="rotate(-90 12 12)"
                  fill="none"
                />
              </>
            ) : null}
          </Svg>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: SPACE.s + 2 },
  columns: { flexDirection: 'row', flexWrap: 'wrap' },
  half: { flexBasis: '45%', flexGrow: 1 },
  option: {
    minHeight: TOUCH.buttonLarge,
    paddingHorizontal: SPACE.m,
    paddingVertical: SPACE.m - 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.m,
  },
  visual: {
    width: BOX,
    height: BOX,
    borderRadius: RADIUS.input + 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1, gap: 2 },
  label: { fontFamily: FONT_FAMILIES.bold, lineHeight: 22 },
  mark: {
    width: 24,
    height: 24,
    borderRadius: RADIUS.full,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
