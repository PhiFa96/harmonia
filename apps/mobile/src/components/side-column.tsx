import { LAYOUT, SPACE } from '@harmonia/ui';
import type { ReactNode } from 'react';
import { useState } from 'react';
import type { ViewStyle } from 'react-native';
import { Platform, StyleSheet, useWindowDimensions, View } from 'react-native';

/** `sticky` gibt es nur im Browser; die Typen von React Native kennen es nicht. */
const STICKY = { position: 'sticky', top: SPACE.xxl } as unknown as ViewStyle;

/**
 * Randspalte neben langem Inhalt. Im Browser bleibt sie beim Scrollen stehen, solange sie ganz ins
 * Fenster passt; sonst scrollt sie mit, damit nichts unerreichbar wird.
 */
export function SideColumn({ children }: { readonly children: ReactNode }) {
  const window = useWindowDimensions();
  const [height, setHeight] = useState(0);
  const fits = height > 0 && height + 2 * SPACE.xxl <= window.height;
  return (
    <View
      onLayout={(event) => {
        setHeight(event.nativeEvent.layout.height);
      }}
      style={[styles.column, Platform.OS === 'web' && fits ? STICKY : null]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({ column: { width: LAYOUT.sideWidth, gap: SPACE.l } });
