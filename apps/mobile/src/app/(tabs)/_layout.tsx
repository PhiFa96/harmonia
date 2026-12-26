import { enabledInRelease } from '@/content/release-scope';
import { SideBar } from '@/components/side-bar';
import { TopBar } from '@/components/top-bar';
import { useWide } from '@/components/use-wide';
import { FONT_FAMILIES, RADIUS, SPACE } from '@harmonia/ui';
import type { IconName } from '@harmonia/ui/native';
import { Icon, useUiTheme } from '@harmonia/ui/native';
import { BottomTabBar, Tabs } from 'expo-router/js-tabs';
import type { ColorValue } from 'react-native';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';

export default function TabLayout() {
  const { t } = useTranslation();
  const { colors } = useUiTheme();
  const { bottom } = useSafeAreaInsets();
  const wide = useWide();
  /** Symbol eines Tabs, gefüllt wenn aktiv; schmal liegt es dann auf einer violetten Fläche */
  const tabIcon =
    (name: IconName) =>
    ({ color, focused }: { color: ColorValue; focused: boolean }) =>
      wide ? (
        <Icon name={name} color={color} filled={focused} size={26} />
      ) : (
        <View style={[styles.icon, focused ? { backgroundColor: colors.primarySoft } : null]}>
          <Icon name={name} color={color} filled={focused} size={26} />
        </View>
      );
  const tutor = (
    <Tabs.Screen
      name="tutor"
      options={{ title: t('tutor.title'), tabBarIcon: tabIcon('sparkle') }}
    />
  );
  const leagues = (
    <Tabs.Screen
      name="leagues"
      options={{ title: t('leagues.title'), tabBarIcon: tabIcon('crown') }}
    />
  );
  return (
    <Tabs
      tabBar={(props) => (wide ? <SideBar {...props} /> : <BottomTabBar {...props} />)}
      screenOptions={{
        tabBarActiveTintColor: colors.primaryText,
        tabBarInactiveTintColor: colors.textMuted,
        header: () => <TopBar />,
        headerShown: !wide,
        ...(wide
          ? {
              tabBarPosition: 'left',
              tabBarVariant: 'material',
              tabBarLabelPosition: 'beside-icon',
              tabBarActiveBackgroundColor: colors.primarySoft,
              tabBarStyle: styles.side,
              tabBarItemStyle: { marginBottom: SPACE.xs },
              tabBarLabelStyle: { fontFamily: FONT_FAMILIES.bold, fontSize: 17 },
            }
          : {
              tabBarPosition: 'bottom',
              tabBarVariant: 'uikit',
              tabBarLabelPosition: 'below-icon',
              tabBarStyle: { height: BAR_HEIGHT + bottom },
              tabBarItemStyle: { paddingTop: SPACE.xs },
              tabBarLabelStyle: { fontFamily: FONT_FAMILIES.bold, fontSize: 12, marginTop: 2 },
            }),
      }}
    >
      <Tabs.Screen name="index" options={{ title: t('tabs.learn'), tabBarIcon: tabIcon('path') }} />
      <Tabs.Screen
        name="practice"
        options={{ title: t('tabs.practice'), tabBarIcon: tabIcon('metronome') }}
      />
      {enabledInRelease('tutor') ? (
        tutor
      ) : (
        <Tabs.Protected guard={false} redirectTo="/unavailable">
          {tutor}
        </Tabs.Protected>
      )}
      {enabledInRelease('leagues') ? (
        leagues
      ) : (
        <Tabs.Protected guard={false} redirectTo="/unavailable">
          {leagues}
        </Tabs.Protected>
      )}
      <Tabs.Screen
        name="profile"
        options={{ title: t('tabs.profile'), tabBarIcon: tabIcon('person') }}
      />
    </Tabs>
  );
}

/** Höhe der Tab-Leiste ohne den unteren Geräterand */
const BAR_HEIGHT = 64;

const styles = StyleSheet.create({
  icon: {
    width: 56,
    height: 30,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  side: {
    flex: 1,
    minWidth: 0,
    borderRightWidth: 0,
    paddingTop: 0,
    paddingBottom: 0,
    backgroundColor: 'transparent',
  },
});
