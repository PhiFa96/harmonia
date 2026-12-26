import { LAYOUT, SPACE, TOUCH } from '@harmonia/ui';
import { Logo, useUiTheme } from '@harmonia/ui/native';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LearningStatus } from './learning-status';

/** Kopf der Hauptseiten auf dem Handy: Name der App, Serie und Tagesziel. */
export function TopBar() {
  const { t } = useTranslation();
  const { colors } = useUiTheme();
  const { top } = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { paddingTop: top + SPACE.xs, backgroundColor: colors.background }]}>
      <Logo label={t('onboarding.brand')} size={30} />
      <LearningStatus />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: TOUCH.min + SPACE.xs,
    paddingHorizontal: LAYOUT.screenPadding - SPACE.xs,
  },
});
