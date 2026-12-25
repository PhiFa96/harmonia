import { SPACE } from '@harmonia/ui';
import { AppText, Icon, KeySurface, useUiTheme } from '@harmonia/ui/native';
import { useRef } from 'react';
import type { ViewInstance } from 'react-native';
import { Platform, StyleSheet, View } from 'react-native';

import { useWebChoiceInput } from './use-web-choice-input';

export interface TimeKey<T extends string> {
  readonly id: T;
  /** Große Aufschrift, z. B. „3:00“; `null` zeigt das Zeichen für „ohne Zeitlimit“. */
  readonly time: string | null;
  readonly name: string;
  /** Vollständiger Name für den Screenreader. Standard: `name` */
  readonly spoken?: string;
}

/** So schmal darf eine Taste werden (pt), bevor die nächste in eine neue Zeile rückt. */
const NARROWEST = { short: 80, long: 148 } as const;

/** Auswahl nach Dauer: Tasten nebeneinander mit großer Zeitangabe und Namen darunter */
export function TimeKeys<T extends string>({
  label,
  keys,
  names = 'short',
  selected,
  onSelect,
}: {
  readonly label: string;
  readonly keys: readonly TimeKey<T>[];
  /** `long` lässt Platz für Namen aus mehreren Wörtern. */
  readonly names?: keyof typeof NARROWEST;
  readonly selected: T;
  readonly onSelect: (id: T) => void;
}) {
  const { colors } = useUiTheme();
  const group = useRef<ViewInstance>(null);
  useWebChoiceInput(group, {
    choices: keys.map((key) => key.id),
    enabled: true,
    select: (value) => {
      onSelect(value as T);
    },
  });
  return (
    <View ref={group} role="radiogroup" aria-label={label} style={styles.group}>
      {keys.map(({ id, time, name, spoken }) => {
        const checked = id === selected;
        return (
          <KeySurface
            key={id}
            role="radio"
            aria-label={spoken ?? name}
            aria-checked={checked}
            {...(Platform.OS === 'web' ? { tabIndex: checked ? 0 : -1 } : {})}
            onPress={() => {
              onSelect(id);
            }}
            held={checked}
            face={checked ? colors.primarySoft : colors.surface}
            border={checked ? colors.primary : colors.surfaceEdge}
            edge={checked ? colors.primary : colors.surfaceEdge}
            style={[styles.key, { minWidth: NARROWEST[names] }]}
          >
            <View style={styles.time}>
              {time === null ? (
                <Icon
                  name="infinity"
                  size={36}
                  strokeWidth={2.6}
                  color={checked ? colors.primaryText : colors.text}
                />
              ) : (
                <AppText variant="title1" role="none" tone={checked ? 'primary' : 'default'}>
                  {time}
                </AppText>
              )}
            </View>
            <AppText variant="small" tone={checked ? 'primary' : 'muted'} style={styles.name}>
              {name}
            </AppText>
          </KeySurface>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.m },
  key: {
    flexGrow: 1,
    flexBasis: 0,
    // Oben beginnen, damit die Zeiten auch neben einem zweizeiligen Namen auf einer Höhe stehen
    alignItems: 'center',
    gap: SPACE.xs,
    minHeight: 96,
    paddingHorizontal: SPACE.xs,
    paddingVertical: SPACE.l,
  },
  time: { height: 36, justifyContent: 'center' },
  name: { textAlign: 'center' },
});
