import type { RushMode } from '@harmonia/content';
import { RUSH_MODES } from '@harmonia/content';
import { SPACE } from '@harmonia/ui';
import { AppText, Icon, KeySurface, useUiTheme } from '@harmonia/ui/native';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import type { ViewInstance } from 'react-native';
import { Platform, StyleSheet, View } from 'react-native';

import { useWebChoiceInput } from './use-web-choice-input';

/** Große Aufschrift der Taste; ohne Zeitlimit steht das Zeichen für unendlich. */
const TIMES: Readonly<Record<RushMode, string | null>> = {
  three: '3:00',
  five: '5:00',
  survival: null,
};

/** Spielmodus als drei Tasten nebeneinander: 3 Minuten, 5 Minuten oder ohne Zeitlimit */
export function RushModes({
  selected,
  onSelect,
}: {
  readonly selected: RushMode;
  readonly onSelect: (mode: RushMode) => void;
}) {
  const { t } = useTranslation();
  const { colors } = useUiTheme();
  const group = useRef<ViewInstance>(null);
  useWebChoiceInput(group, {
    choices: RUSH_MODES,
    enabled: true,
    select: (value) => {
      onSelect(value as RushMode);
    },
  });
  return (
    <View ref={group} role="radiogroup" aria-label={t('rush.modeTitle')} style={styles.group}>
      {RUSH_MODES.map((mode) => {
        const checked = mode === selected;
        const name = t(`rush.mode_${mode}`);
        const time = TIMES[mode];
        return (
          <KeySurface
            key={mode}
            role="radio"
            aria-label={name}
            aria-checked={checked}
            {...(Platform.OS === 'web' ? { tabIndex: checked ? 0 : -1 } : {})}
            onPress={() => {
              onSelect(mode);
            }}
            held={checked}
            face={checked ? colors.primarySoft : colors.surface}
            border={checked ? colors.primary : colors.surfaceEdge}
            edge={checked ? colors.primary : colors.surfaceEdge}
            style={styles.mode}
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
  group: { flexDirection: 'row', gap: SPACE.m },
  mode: {
    flex: 1,
    alignItems: 'center',
    gap: SPACE.xs,
    minHeight: 96,
    justifyContent: 'center',
    paddingHorizontal: SPACE.xs,
    paddingVertical: SPACE.m,
  },
  time: { height: 36, justifyContent: 'center' },
  name: { textAlign: 'center' },
});
