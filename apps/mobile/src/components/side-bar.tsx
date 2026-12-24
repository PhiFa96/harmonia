import { SPACE } from '@harmonia/ui';
import { Logo, useUiTheme } from '@harmonia/ui/native';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { BottomTabBar } from 'expo-router/js-tabs';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LearningStatus } from './learning-status';
import { LegalFooter } from './legal-footer';

/** Leiste links am Desktop: Name der App, Hauptseiten, Lernstand und Rechtslinks. */
export function SideBar(props: BottomTabBarProps) {
  const { t } = useTranslation();
  const { colors } = useUiTheme();
  const { top, bottom, left } = useSafeAreaInsets();
  return (
    <View
      style={[
        styles.bar,
        {
          paddingTop: top + SPACE.xl,
          paddingBottom: bottom + SPACE.l,
          paddingLeft: left,
          backgroundColor: colors.surface,
          borderColor: colors.border,
        },
      ]}
    >
      <Logo label={t('onboarding.brand')} size={40} style={styles.brand} />
      <BottomTabBar {...props} />
      <View style={styles.status}>
        <LearningStatus detailed />
        <LegalFooter inline />
      </View>
    </View>
  );
}

export const SIDE_BAR_WIDTH = 248;

const styles = StyleSheet.create({
  bar: { width: SIDE_BAR_WIDTH, borderRightWidth: 1 },
  brand: { paddingHorizontal: SPACE.xl, paddingBottom: SPACE.l },
  status: { paddingHorizontal: SPACE.xl, gap: SPACE.l },
});
