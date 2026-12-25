import { LAYOUT, SPACE } from '@harmonia/ui';
import { useUiTheme } from '@harmonia/ui/native';
import { Stack } from 'expo-router';
import type { ReactNode, Ref } from 'react';
import { useContext, useMemo, useState } from 'react';
import type { ScrollViewInstance } from 'react-native';
import { Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';

import { DockFrame } from './action-dock';
import { HeaderBack } from './header-back';
import { useWide } from './use-wide';

export interface PageProps {
  readonly ref?: Ref<ScrollViewInstance>;
  /**
   * Eigene Seite ohne Tab-Leiste, z. B. eine Lektion: Kopfzeile mit Zurück-Pfeil und diesem Titel,
   * unten Abstand zum Home-Balken.
   */
  readonly title?: string;
  /** Der Titel steht gerade groß auf der Seite und fehlt deshalb in der Kopfzeile. */
  readonly titleHidden?: boolean;
  /** Nutzt auf breiten Bildschirmen den Platz für zwei Spalten */
  readonly spread?: boolean;
  /** Der Zurück-Pfeil steht so weit außen wie die breite Leiste unten, der Inhalt bleibt schmal. */
  readonly headerSpread?: boolean;
  /** Steht unter der Kopfzeile fest, z. B. Uhr und Punkte eines Spiels */
  readonly pinned?: ReactNode;
  /** In der Leiste unten steht ein Eingabefeld; sie bleibt deshalb auch bei offener Tastatur stehen. */
  readonly dockFixed?: boolean;
  /** Meldet, wie weit die Seite gescrollt ist (pt) */
  readonly onOffset?: (offset: number) => void;
  readonly children: ReactNode;
}

/** Seite der App: scrollt, ist mittig, behält überall denselben Rand und trägt die Leiste unten. */
export function Page({
  ref,
  title,
  titleHidden = false,
  spread = false,
  headerSpread = spread,
  pinned,
  dockFixed = false,
  onOffset,
  children,
}: PageProps) {
  const wide = useWide();
  const { colors } = useUiTheme();
  const bottom = useContext(SafeAreaInsetsContext)?.bottom ?? 0;
  const standalone = title !== undefined;
  const inset = standalone ? bottom : 0;
  const [scrolled, setScrolled] = useState(false);
  return (
    <>
      {standalone ? <PageHeader title={title} hidden={titleHidden} spread={headerSpread} /> : null}
      <DockFrame inset={inset} fixed={dockFixed}>
        {pinned === undefined ? null : (
          <View style={[styles.pinned, { borderBottomColor: colors.border }]}>
            <View style={[styles.content, wide && spread ? styles.contentWide : null]}>
              {pinned}
            </View>
          </View>
        )}
        <ScrollView
          {...(ref === undefined ? {} : { ref })}
          keyboardShouldPersistTaps="handled"
          scrollEventThrottle={16}
          onScroll={({ nativeEvent }) => {
            const offset = nativeEvent.contentOffset.y;
            setScrolled(offset > 0);
            onOffset?.(offset);
          }}
          contentContainerStyle={[
            styles.container,
            wide ? styles.containerWide : null,
            standalone ? styles.containerBelowHeader : null,
            pinned === undefined ? null : styles.containerBelowPinned,
            inset ? { paddingBottom: SPACE.xxxl + inset } : null,
          ]}
          // Eigene Seiten und Gespräche lassen sich im Web mit den Pfeiltasten scrollen, auch wenn
          // gerade kein Bedienelement darin steht.
          {...(Platform.OS === 'web' && (standalone || dockFixed) ? { tabIndex: 0 } : {})}
        >
          <View style={[styles.content, wide && spread ? styles.contentWide : null]}>
            {children}
          </View>
        </ScrollView>
        {/* Erst beim Scrollen trennt eine Linie den Inhalt von der Leiste darüber. */}
        {scrolled && pinned === undefined && (standalone || !wide) ? (
          <View aria-hidden style={[styles.line, { backgroundColor: colors.border }]} />
        ) : null}
      </DockFrame>
    </>
  );
}

function PageHeader({
  title,
  hidden,
  spread,
}: {
  readonly title: string;
  readonly hidden: boolean;
  readonly spread: boolean;
}) {
  const options = useMemo(
    () => ({
      headerShown: true,
      title,
      headerTitle: hidden ? () => null : title,
      ...(Platform.OS === 'web' ? { headerLeft: () => <HeaderBack spread={spread} /> } : {}),
    }),
    [hidden, spread, title],
  );
  return <Stack.Screen options={options} />;
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: LAYOUT.screenPadding, paddingBottom: SPACE.xxxl },
  containerWide: { paddingTop: SPACE.xxl },
  containerBelowHeader: { paddingTop: SPACE.s },
  containerBelowPinned: { paddingTop: SPACE.l },
  content: { width: '100%', maxWidth: LAYOUT.maxContentWidth, alignSelf: 'center', gap: SPACE.l },
  contentWide: { maxWidth: LAYOUT.maxWideWidth },
  pinned: {
    paddingHorizontal: LAYOUT.screenPadding,
    paddingBottom: SPACE.m,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  line: { position: 'absolute', top: 0, left: 0, right: 0, height: StyleSheet.hairlineWidth },
});
