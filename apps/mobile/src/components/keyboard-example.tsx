import type { KeyboardRange, Score } from '@harmonia/notation';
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
import { AppText, MusicText } from '@harmonia/ui/native';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Platform, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useMusicLocale } from '@/i18n';
import { MARKED_KEY, PIANO_COLORS, PianoFrame, keyFace, plainKey } from './piano-key';

/** Breiteste Taste und erlaubte Höhen im Bild (pt); es soll neben den Noten nicht zu wuchtig werden. */
const MAX_KEY = 72;
const HEIGHTS = { min: 96, max: 168 } as const;

/** Statische Lernabbildung: dieselben Tonhöhen wie im Notenbild, keine Eingabe oder Wiedergabe. */
export function KeyboardExample({
  score,
  range,
  showOctaves = false,
  locale: sourceLocale,
  caption,
}: {
  readonly score: Score;
  readonly range: KeyboardRange;
  readonly showOctaves?: boolean;
  readonly locale?: TextLocale;
  /** Satz unter dem Bild. Standard: Die Punkte gehören zum Notenbeispiel; `null` lässt ihn weg. */
  readonly caption?: string | null;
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
              {layout.keys.map((key) => {
                const marked = active.has(key.midi);
                const look = marked ? MARKED_KEY : plainKey(key.black);
                return (
                  <View
                    key={key.midi}
                    style={[
                      styles.key,
                      {
                        left: key.left,
                        width: key.width,
                        height: key.black ? height * 0.62 : height,
                        zIndex: key.black ? 2 : 1,
                      },
                    ]}
                  >
                    <View style={keyFace(key.black, look)}>
                      <View style={styles.mark}>
                        {marked ? (
                          <View style={[styles.dot, { backgroundColor: look.text }]} />
                        ) : null}
                        {key.black ? null : (
                          <MusicText
                            variant={whiteWidth < 40 ? 'small' : 'body'}
                            maxFontSizeMultiplier={1.2}
                            style={[styles.name, { color: marked ? look.text : PIANO_COLORS.text }]}
                          >
                            {showOctaves
                              ? keyboardLabel(keyboardPitch(key.midi), notationSystem(locale))
                              : signatureNoteLabel(keyboardPitch(key.midi), locale)}
                          </MusicText>
                        )}
                      </View>
                    </View>
                  </View>
                );
              })}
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

const styles = StyleSheet.create({
  container: { gap: SPACE.s },
  picture: { width: '100%', alignSelf: 'center' },
  canvas: { backgroundColor: PIANO_COLORS.borderStrong },
  key: { position: 'absolute', top: 0 },
  mark: { gap: SPACE.s, alignItems: 'center', paddingBottom: SPACE.s },
  dot: { width: 14, height: 14, borderRadius: 7 },
  name: { fontFamily: FONT_FAMILIES.bold, textAlign: 'center' },
});
