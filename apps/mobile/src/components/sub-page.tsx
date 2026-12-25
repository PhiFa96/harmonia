import { LAYOUT, SPACE } from '@harmonia/ui';
import { AppText } from '@harmonia/ui/native';
import type { ReactNode } from 'react';
import { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Page } from './page';
import { useWide } from './use-wide';

export interface SubPageProps {
  readonly title: string;
  /** Ein oder zwei Sätze unter der Überschrift */
  readonly intro?: string;
  /** Nutzt auf breiten Bildschirmen den Platz für zwei Spalten */
  readonly spread?: boolean;
  readonly children: ReactNode;
}

/** Nebenseite, z. B. Abo oder Datenschutz: große Überschrift, die beim Scrollen in die Kopfzeile wandert. */
export function SubPage({ title, intro, spread = false, children }: SubPageProps) {
  const wide = useWide();
  const [past, setPast] = useState(false);
  const titleEnd = useRef(Number.POSITIVE_INFINITY);
  return (
    <Page
      title={title}
      titleHidden={!past}
      spread={spread}
      onOffset={(offset) => {
        setPast(offset > titleEnd.current);
      }}
    >
      <View style={styles.heading}>
        <AppText
          variant={wide ? 'display' : 'title1'}
          onLayout={({ nativeEvent }) => {
            titleEnd.current = nativeEvent.layout.y + nativeEvent.layout.height;
          }}
        >
          {title}
        </AppText>
        {intro === undefined ? null : (
          <AppText tone="muted" style={styles.intro}>
            {intro}
          </AppText>
        )}
      </View>
      {children}
    </Page>
  );
}

const styles = StyleSheet.create({
  heading: { gap: SPACE.xs, paddingBottom: SPACE.xs },
  intro: { maxWidth: LAYOUT.maxContentWidth },
});
