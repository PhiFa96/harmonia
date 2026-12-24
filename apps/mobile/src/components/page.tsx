import { LAYOUT, SPACE } from '@harmonia/ui';
import type { ReactNode, Ref } from 'react';
import { useContext } from 'react';
import type { ScrollViewInstance } from 'react-native';
import { Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';

import { DockFrame } from './action-dock';
import { useWide } from './use-wide';

export interface PageProps {
  readonly ref?: Ref<ScrollViewInstance>;
  /** Nutzt auf breiten Bildschirmen den Platz für zwei Spalten */
  readonly spread?: boolean;
  /** Eigene Seite ohne Tab-Leiste, z. B. eine Lektion: hält unten Abstand zum Home-Balken. */
  readonly standalone?: boolean;
  readonly children: ReactNode;
}

/** Seite der App: scrollt, ist mittig, behält überall denselben Rand und trägt die Leiste unten. */
export function Page({ ref, spread = false, standalone = false, children }: PageProps) {
  const wide = useWide();
  const bottom = useContext(SafeAreaInsetsContext)?.bottom ?? 0;
  const inset = standalone ? bottom : 0;
  return (
    <DockFrame inset={inset}>
      <ScrollView
        {...(ref === undefined ? {} : { ref })}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.container,
          wide ? styles.containerWide : null,
          inset ? { paddingBottom: SPACE.xxxl + inset } : null,
        ]}
        // Eigene Seiten lassen sich im Web sofort mit den Pfeiltasten scrollen.
        {...(Platform.OS === 'web' && standalone ? { tabIndex: 0 } : {})}
      >
        <View style={[styles.content, wide && spread ? styles.contentWide : null]}>{children}</View>
      </ScrollView>
    </DockFrame>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: LAYOUT.screenPadding, paddingBottom: SPACE.xxxl },
  containerWide: { paddingTop: SPACE.xxl },
  content: { width: '100%', maxWidth: LAYOUT.maxContentWidth, alignSelf: 'center', gap: SPACE.l },
  contentWide: { maxWidth: LAYOUT.maxWideWidth },
});
