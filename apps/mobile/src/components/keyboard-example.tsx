import type { KeyboardRange, PianoKey, Score } from '@harmonia/notation';
import { signatureNoteLabel } from '@harmonia/exercises';
import type { TextLocale } from '@harmonia/i18n';
import { notationSystem } from '@harmonia/i18n';
import {
  MIN_WHITE_KEY,
  keyboardLabel,
  keyboardLayout,
  keyboardExampleTargets,
  keyboardPitch,
} from '@harmonia/notation';
import { FONT_FAMILIES, LAYOUT, SPACE } from '@harmonia/ui';
import { AppText, MusicText, moveTo, useUiTheme } from '@harmonia/ui/native';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Platform, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { useMusicLocale } from '@/i18n';
import {
  KEY_TRAVEL,
  MARKED_KEY,
  PIANO_COLORS,
  PianoFrame,
  SOUNDING_KEY,
  keyFace,
  plainKey,
} from './piano-key';

/** Breiteste Taste und erlaubte Höhen im Bild (pt); es soll neben den Noten nicht zu wuchtig werden. */
const MAX_KEY = 72;
const HEIGHTS = { min: 96, max: 168 } as const;

/** Klingt gerade nichts */
const SILENT: ReadonlySet<number> = new Set();

/**
 * Lernabbildung mit denselben Tonhöhen wie im Notenbild, ohne Eingabe. Beim Abspielen drückt sich die
 * klingende Taste von selbst, wie bei einem selbstspielenden Klavier.
 */
export function KeyboardExample({
  score,
  range,
  showOctaves = false,
  locale: sourceLocale,
  caption,
  sounding = SILENT,
}: {
  readonly score: Score;
  readonly range: KeyboardRange;
  readonly showOctaves?: boolean;
  readonly locale?: TextLocale;
  /** Satz unter dem Bild. Standard: Die Punkte gehören zum Notenbeispiel; `null` lässt ihn weg. */
  readonly caption?: string | null;
  /** MIDI-Nummern der gerade klingenden Tasten */
  readonly sounding?: ReadonlySet<number>;
}) {
  const { t } = useTranslation(),
    currentLocale = useMusicLocale();
  const locale = sourceLocale ?? currentLocale;
  const window = useWindowDimensions();
  const [measured, setMeasured] = useState(0);
  // Bis zur ersten Messung zählt die Breite einer Karte auf dieser Seite, damit nichts springt.
  const width =
    measured ||
    Math.min(window.width - 2 * LAYOUT.screenPadding, LAYOUT.maxContentWidth) - 2 * SPACE.l;
  const whites = useMemo(
    () => keyboardLayout(range).keys.filter((key) => !key.black).length,
    [range],
  );
  // Nur ein sehr breiter Ausschnitt lässt sich schieben; sonst sind alle markierten Tasten zugleich zu sehen.
  const whiteWidth = Math.min(MAX_KEY, Math.max(MIN_WHITE_KEY, width / whites));
  const layout = useMemo(() => keyboardLayout(range, whiteWidth), [range, whiteWidth]);
  const height = Math.min(HEIGHTS.max, Math.max(HEIGHTS.min, whiteWidth * 3));
  const { midi, pitches } = useMemo(() => keyboardExampleTargets(score, range), [score, range]);
  const active = new Set(midi);
  const notes = [...new Set(pitches.map((pitch) => keyboardLabel(pitch, notationSystem(locale))))];
  const scrollable = layout.width > width + 1;
  return (
    <View
      style={styles.container}
      onLayout={(event) => {
        setMeasured(event.nativeEvent.layout.width);
      }}
    >
      <View
        accessible
        role="img"
        aria-label={t('lesson.keyboardExample', { notes: notes.join(', ') })}
        testID="keyboard-example"
        style={[styles.picture, { maxWidth: layout.width }]}
      >
        <PianoFrame>
          <ScrollView
            horizontal
            testID="keyboard-example-scroll"
            {...(Platform.OS === 'web' && scrollable ? { tabIndex: 0 } : {})}
          >
            <View
              aria-hidden
              importantForAccessibility="no-hide-descendants"
              style={[styles.canvas, { width: layout.width, height }]}
            >
              {layout.keys.map((key) => (
                <ExampleKey
                  key={key.midi}
                  pianoKey={key}
                  height={key.black ? height * 0.62 : height}
                  marked={active.has(key.midi)}
                  sounding={sounding.has(key.midi)}
                  name={
                    key.black
                      ? null
                      : showOctaves
                        ? keyboardLabel(keyboardPitch(key.midi), notationSystem(locale))
                        : signatureNoteLabel(keyboardPitch(key.midi), locale)
                  }
                />
              ))}
            </View>
          </ScrollView>
        </PianoFrame>
      </View>
      {scrollable ? (
        <AppText variant="footnote" tone="muted">
          {t('lesson.scrollKeyboardExample')}
        </AppText>
      ) : null}
      {caption === null ? null : (
        <AppText variant="footnote" tone="muted">
          {caption ?? t('lesson.keyboardMarkers')}
        </AppText>
      )}
    </View>
  );
}

function ExampleKey({
  pianoKey,
  height,
  marked,
  sounding,
  name,
}: {
  readonly pianoKey: PianoKey;
  readonly height: number;
  readonly marked: boolean;
  readonly sounding: boolean;
  readonly name: string | null;
}) {
  const { reduceMotion } = useUiTheme();
  const { black, left, width } = pianoKey;
  const pressed = useSharedValue(0);
  useEffect(() => {
    pressed.value = moveTo(sounding ? 1 : 0, 'firm', reduceMotion);
  }, [pressed, reduceMotion, sounding]);
  const movement = useAnimatedStyle(() => ({
    transform: [{ translateY: reduceMotion ? 0 : pressed.value * KEY_TRAVEL }],
  }));
  const look = sounding ? SOUNDING_KEY : marked ? MARKED_KEY : plainKey(black);
  return (
    <Animated.View style={[styles.key, { left, width, height, zIndex: black ? 2 : 1 }, movement]}>
      <View style={keyFace(black, look)}>
        <View style={styles.mark}>
          {marked ? <View style={[styles.dot, { backgroundColor: look.text }]} /> : null}
          {name === null ? null : (
            <MusicText
              variant={width < 40 ? 'small' : 'body'}
              maxFontSizeMultiplier={1.2}
              style={[styles.name, { color: marked || sounding ? look.text : PIANO_COLORS.text }]}
            >
              {name}
            </MusicText>
          )}
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: { gap: SPACE.s },
  picture: { width: '100%', alignSelf: 'center' },
  canvas: { backgroundColor: PIANO_COLORS.borderStrong },
  key: { position: 'absolute', top: 0 },
  mark: { gap: SPACE.s, alignItems: 'center', paddingBottom: SPACE.s },
  dot: { width: 14, height: 14, borderRadius: 7 },
  name: { fontFamily: FONT_FAMILIES.bold, textAlign: 'center' },
});
