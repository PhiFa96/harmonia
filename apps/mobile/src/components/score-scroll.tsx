import type { ReactNode } from 'react';
import { useState } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { Platform, ScrollView } from 'react-native';

interface Props {
  readonly children: ReactNode;
  readonly contentContainerStyle?: StyleProp<ViewStyle>;
  readonly testID?: string;
  /** Name des Bereichs, wenn er sich schieben lässt */
  readonly label?: string;
}

/** Waagerecht scrollbares Notenbild. Nur wenn es nicht ganz passt, ist es im Web per Tastatur erreichbar. */
export function ScoreScroll({ children, contentContainerStyle, testID, label }: Props) {
  const [width, setWidth] = useState(0),
    [contentWidth, setContentWidth] = useState(0);
  // Browser runden Breiten; axe zählt schon einen Überstand von wenigen Pixeln als scrollbar.
  const overflows = width > 0 && contentWidth > width;
  return (
    <ScrollView
      horizontal
      contentContainerStyle={contentContainerStyle}
      {...(testID ? { testID } : {})}
      onLayout={(event) => {
        setWidth(event.nativeEvent.layout.width);
      }}
      onContentSizeChange={setContentWidth}
      {...(Platform.OS === 'web' && overflows
        ? { tabIndex: 0, ...(label === undefined ? {} : { 'aria-label': label }) }
        : {})}
    >
      {children}
    </ScrollView>
  );
}
