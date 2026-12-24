import { LAYOUT, SPACE } from '@harmonia/ui';
import type { ReactNode, Ref } from 'react';
import type { ScrollViewInstance } from 'react-native';
import { ScrollView, StyleSheet, View } from 'react-native';

import { useWide } from './use-wide';

export interface PageProps {
  readonly ref?: Ref<ScrollViewInstance>;
  /** Nutzt auf breiten Bildschirmen den Platz für zwei Spalten */
  readonly spread?: boolean;
  readonly children: ReactNode;
}

/** Seite eines Tabs: scrollt, ist mittig und behält überall denselben Rand. */
export function Page({ ref, spread = false, children }: PageProps) {
  const wide = useWide();
  return (
    <ScrollView
      {...(ref === undefined ? {} : { ref })}
      contentContainerStyle={[styles.container, wide ? styles.containerWide : null]}
    >
      <View style={[styles.content, wide && spread ? styles.contentWide : null]}>{children}</View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: LAYOUT.screenPadding, paddingBottom: SPACE.xxxl },
  containerWide: { paddingTop: SPACE.xxl },
  content: { width: '100%', maxWidth: LAYOUT.maxContentWidth, alignSelf: 'center', gap: SPACE.l },
  contentWide: { maxWidth: LAYOUT.maxWideWidth },
});
