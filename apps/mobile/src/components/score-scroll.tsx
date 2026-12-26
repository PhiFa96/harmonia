import { scrollStop } from '@harmonia/ui/native';
import type { ReactNode } from 'react';
import { useRef, useState } from 'react';
import type { ScrollViewInstance, StyleProp, ViewStyle } from 'react-native';
import { ScrollView } from 'react-native';
import { useSideFollow } from './use-side-follow';

interface Props {
  readonly children: ReactNode;
  readonly contentContainerStyle?: StyleProp<ViewStyle>;
  readonly testID?: string;
  /** Name des Bereichs, wenn er sich schieben lässt */
  readonly label?: string;
  /** Linke Kante der klingenden Stelle (pt); ein zu breites Bild schiebt sich mit ihr mit. */
  readonly focus?: number | undefined;
}

/** Waagerecht scrollbares Notenbild. Nur wenn es nicht ganz passt, ist es im Web per Tastatur erreichbar. */
export function ScoreScroll({ children, contentContainerStyle, testID, label, focus }: Props) {
  const [width, setWidth] = useState(0),
    [contentWidth, setContentWidth] = useState(0);
  const scroll = useRef<ScrollViewInstance>(null);
  // Browser runden Breiten; axe zählt schon einen Überstand von wenigen Pixeln als scrollbar.
  const overflows = width > 0 && contentWidth > width;
  const onScroll = useSideFollow(scroll, overflows ? focus : undefined, width);
  return (
    <ScrollView
      ref={scroll}
      horizontal
      scrollEventThrottle={32}
      onScroll={onScroll}
      contentContainerStyle={contentContainerStyle}
      {...(testID ? { testID } : {})}
      onLayout={(event) => {
        setWidth(event.nativeEvent.layout.width);
      }}
      onContentSizeChange={setContentWidth}
      {...scrollStop(overflows)}
      {...(overflows && label !== undefined ? { 'aria-label': label } : {})}
    >
      {children}
    </ScrollView>
  );
}
