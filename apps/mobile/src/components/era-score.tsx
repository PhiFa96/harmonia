// Das Klangmodell einer Station in der Schreibweise seiner Zeit. Beim Abspielen leuchtet die Note, die gerade
// klingt, gelb auf und ihr Schein wandert mit. „Bewegung reduzieren“: Der Schein springt, statt zu gleiten.

import type { HistoryEraId } from '@harmonia/content';
import type { Score } from '@harmonia/notation';
import { sameEvent } from '@harmonia/notation';
import { drawElement } from '@harmonia/notation/native';
import { LAYOUT, RADIUS, SPACE } from '@harmonia/ui';
import { fadeTo, moveTo, useUiTheme } from '@harmonia/ui/native';
import { useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import Svg, { G, Path } from 'react-native-svg';

import type { EraPage } from '@/history/era-notation';
import { eraPages } from '@/history/era-notation';
import { NoteGlow } from './quarter-note';

/** Kleinster und größter Linienabstand (pt); zwei Blätter übereinander bleiben kleiner. */
const GAP = { min: 7, max: 18, stacked: 13 } as const;
/** Durchmesser des Scheins in Linienabständen */
const GLOW = 5.4;

export interface EraScoreProps {
  readonly era: HistoryEraId;
  readonly score: Score;
  /** Vergangene Viertel seit dem Anfang; `null`, solange nichts klingt */
  readonly beat: number | null;
  /** Beschreibt die Noten; fehlt, wenn daneben ein vorlesbares Notenbild steht. */
  readonly label?: string;
}

export function EraScore({ era, score, beat, label }: EraScoreProps) {
  const window = useWindowDimensions();
  const [measured, setMeasured] = useState(0);
  // Bis zur ersten Messung zählt die Breite der Bühne auf dem Handy, damit nichts springt.
  const width =
    measured ||
    Math.min(window.width - 2 * LAYOUT.screenPadding, LAYOUT.maxContentWidth) - 2 * SPACE.l;
  const { needed, most } = useMemo(() => {
    const sheets = eraPages(era, score, 1);
    return {
      needed: Math.max(...sheets.map((sheet) => sheet.width)),
      most: sheets.length > 1 ? GAP.stacked : GAP.max,
    };
  }, [era, score]);
  const gap = Math.max(GAP.min, Math.min(most, Math.floor((width / needed) * 10) / 10));
  const pages = useMemo(() => eraPages(era, score, gap), [era, gap, score]);
  return (
    <View
      {...(label === undefined
        ? { 'aria-hidden': true, importantForAccessibility: 'no-hide-descendants' as const }
        : { accessible: true, role: 'img' as const, 'aria-label': label })}
      onLayout={({ nativeEvent }) => {
        setMeasured(nativeEvent.layout.width);
      }}
      style={styles.pages}
    >
      {pages.map((page, index) => (
        <Sheet key={index} page={page} width={width} gap={gap} beat={beat} />
      ))}
    </View>
  );
}

/** Ein Blatt mit einer Stimme */
function Sheet({
  page,
  width,
  gap,
  beat,
}: {
  readonly page: EraPage;
  readonly width: number;
  readonly gap: number;
  readonly beat: number | null;
}) {
  const { colors, reduceMotion } = useUiTheme();
  const inset = Math.max(0, (width - page.width) / 2);
  const now =
    beat === null ? undefined : page.notes.find(({ from, to }) => from <= beat && beat < to);
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const shine = useSharedValue(0);
  const lit = useRef(false);
  useEffect(() => {
    if (now) {
      // Der erste Schein erscheint gleich an seiner Note, erst danach wandert er.
      const jump = reduceMotion || !lit.current;
      x.value = jump ? now.x : moveTo(now.x, 'firm', false);
      y.value = jump ? now.y : moveTo(now.y, 'firm', false);
    }
    lit.current = now !== undefined;
    shine.value = fadeTo(now ? 0.75 : 0, reduceMotion);
  }, [now, reduceMotion, shine, x, y]);
  const glow = useAnimatedStyle(() => ({
    opacity: shine.value,
    transform: [{ translateX: x.value }, { translateY: y.value }],
  }));
  const size = gap * GLOW;
  return (
    <View style={{ width, height: page.height }}>
      <View style={[styles.paper, { backgroundColor: colors.onHero }]} />
      <Animated.View
        style={[
          styles.glow,
          { left: inset - size / 2, top: -size / 2, width: size, height: size },
          glow,
        ]}
      >
        <NoteGlow color={colors.accent} />
      </Animated.View>
      <Svg width={width} height={page.height}>
        {page.lines.length ? (
          <Path
            d={page.lines.map((line) => `M0 ${line.toFixed(1)}H${width.toFixed(1)}`).join('')}
            stroke={colors.onHero}
            strokeOpacity={LINE_OPACITY}
            strokeWidth={Math.max(1, gap / 9)}
          />
        ) : null}
        <G transform={`translate(${inset.toFixed(1)} 0)`}>
          {page.elements.map((element, index) => {
            const { ref } = element;
            const sounding = now !== undefined && ref !== undefined && sameEvent(ref, now.ref);
            return (
              // Linien und Taktstriche treten hinter die Noten zurück.
              <G key={index} opacity={element.kind === 'line' && !ref ? LINE_OPACITY : 1}>
                {drawElement(element, index, sounding ? colors.accent : colors.onHero, 'Bravura')}
              </G>
            );
          })}
        </G>
      </Svg>
    </View>
  );
}

const LINE_OPACITY = 0.6;

const styles = StyleSheet.create({
  pages: { gap: SPACE.s },
  paper: { ...StyleSheet.absoluteFill, opacity: 0.09, borderRadius: RADIUS.control },
  glow: { position: 'absolute' },
});
