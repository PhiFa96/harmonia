import { enabledInRelease } from '@/content/release-scope';
import type { KeyboardLabels, KeyboardRange, Pitch } from '@harmonia/notation';
import {
  MIDDLE_PIANO_RANGE,
  PIANO_RANGE,
  PRACTICE_RANGE,
  keyboardHit,
  keyboardLabel,
  keyboardLayout,
  keyboardMidi,
  keyboardPitch,
  keyboardSpokenNames,
} from '@harmonia/notation';
import { SPACE, TOUCH } from '@harmonia/ui';
import { AppText, BottomSheet, Button, Card, IconButton, useUiTheme } from '@harmonia/ui/native';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { GestureResponderEvent, ViewInstance, ScrollViewInstance } from 'react-native';
import { Platform, ScrollView, StyleSheet, View } from 'react-native';

import { usePianoStatus } from '@/audio';
import { useLocale } from '@/i18n';
import { useMidiInput } from '@/midi/use-midi-input';
import { usePageRoot } from './action-dock';
import { OptionSheet } from './option-sheet';
import type { KeyStatus } from './piano-key';
import { KeyboardKey, PIANO_COLORS, PianoFrame } from './piano-key';
import { useFinePointer } from './use-fine-pointer';
import { usePianoInput } from './use-piano-input';
import { useWebPianoInput } from './use-web-piano-input';

export interface PianoKeyboardProps {
  /** Tonhöhe an die Übung weitergeben; Mehrfachberührung klingt gleichzeitig. */
  readonly onPitch: (pitch: Pitch) => void;
  readonly selected?: Pitch;
  readonly highlights?: readonly { readonly pitch: Pitch; readonly kind: KeyStatus }[];
  /** Die Übung bestimmt die Schreibweise, nicht die Beschriftung der Klaviatur. */
  readonly spellPitch?: (midi: number) => Pitch;
  readonly enabled?: boolean;
  readonly initialRange?: KeyboardRange;
  /** Fester Lern-Ausschnitt, ohne Wechsel auf weitere Oktaven. */
  readonly fixedRange?: KeyboardRange;
  /** Am Rechner spielen die Buchstaben auf der ganzen Seite mit, ab der tiefsten Taste des Ausschnitts. */
  readonly pageKeys?: boolean;
}

type RangeName = 'practice' | 'middle' | 'full';
const RANGES: Readonly<Record<RangeName, KeyboardRange>> = {
  practice: PRACTICE_RANGE,
  middle: MIDDLE_PIANO_RANGE,
  full: PIANO_RANGE,
};
/** Schmalste weiße Taste beim Einpassen (pt): mit dem Finger wie eine kleine Klavier-App, mit der Maus schmaler. */
const FINGER_KEY = 44;
const MOUSE_KEY = 32;
/** Schmalste schwarze Taste (pt), Mindestgröße für Ziele nach WCAG 2.5.8 */
const BLACK_KEY = 24;
/** Feste Größen unter „Anpassen“; ab 80 pt ist auch die schwarze Taste mindestens 48 pt breit. */
const LARGE_KEYS = [80, 96, 112] as const;

/**
 * Spielbare Klaviatur: getrennte Quellen für Finger und Web-Tastatur, damit nichts hängen bleibt. Sie passt
 * sich der Breite an; nur wenn der Ausschnitt trotzdem nicht passt, lässt er sich verschieben.
 */
export function PianoKeyboard({
  onPitch,
  selected,
  highlights = [],
  spellPitch,
  enabled = true,
  initialRange = PRACTICE_RANGE,
  fixedRange,
  pageKeys = false,
}: PianoKeyboardProps) {
  const { t } = useTranslation();
  const locale = useLocale();
  const { colors, reduceMotion } = useUiTheme();
  const finePointer = useFinePointer();
  const pianoStatus = usePianoStatus((state) => state.status);
  const [labels, setLabels] = useState<KeyboardLabels>(locale === 'de' ? 'de' : 'intl');
  const [rangeName, setRangeName] = useState<RangeName>(
    () =>
      (Object.keys(RANGES) as RangeName[]).find(
        (name) =>
          RANGES[name].first === initialRange.first && RANGES[name].last === initialRange.last,
      ) ?? 'practice',
  );
  const [zoom, setZoom] = useState(0);
  const [moving, setMoving] = useState(false);
  const [sheet, setSheet] = useState<'settings' | 'labels' | 'range' | 'midi' | null>(null);
  const canvas = useRef<ViewInstance>(null);
  const scroller = useRef<ScrollViewInstance>(null);
  const scrollX = useRef(0);
  const [viewport, setViewport] = useState(0);
  useLayoutEffect(() => {
    // Im Web steht die Breite schon vor dem ersten Bild fest; nativ meldet sie onLayout.
    if (Platform.OS === 'web')
      setViewport((scroller.current as unknown as HTMLElement | null)?.clientWidth ?? 0);
  }, []);
  const range = fixedRange ?? RANGES[rangeName];
  const whites = useMemo(
    () => keyboardLayout(range).keys.filter((key) => !key.black).length,
    [range],
  );
  const fitting = Math.max(finePointer ? MOUSE_KEY : FINGER_KEY, viewport / whites);
  const widths = viewport
    ? [Math.min(fitting, LARGE_KEYS[0]), ...LARGE_KEYS.filter((width) => width > fitting)]
    : LARGE_KEYS;
  const whiteWidth = widths[Math.min(zoom, widths.length - 1)] ?? LARGE_KEYS[0];
  const layout = useMemo(() => keyboardLayout(range, whiteWidth, BLACK_KEY), [range, whiteWidth]);
  const fits = viewport > 0 && layout.width <= viewport + 1;
  const scrollMode = moving && !fits;
  const selectedMidi = selected ? keyboardMidi(selected) : undefined;
  // react-native-web unterstützt touchAction; die nativen ViewStyle-Typen kennen es nicht.
  const webTouchStyle: object =
    Platform.OS === 'web' ? { touchAction: scrollMode ? 'pan-x' : 'none' } : {};

  const { held, sources, stop, changeSource, pulse } = usePianoInput({
    onPitch,
    enabled: enabled && !scrollMode,
    ...(spellPitch ? { spellPitch } : {}),
  });
  const [midiOutOfRange, setMidiOutOfRange] = useState(false);
  const midiEnabled = enabledInRelease('midi');
  const midi = useMidiInput(
    (number) => {
      // Der feste Ausschnitt ist Teil des Aufgabenvertrags: MIDI darf ihn nicht umgehen.
      if (fixedRange && (number < fixedRange.first || number > fixedRange.last)) {
        setMidiOutOfRange(true);
        return;
      }
      setMidiOutOfRange(false);
      onPitch(keyboardPitch(number, spellPitch?.(number)));
    },
    enabled,
    midiEnabled,
  );
  const root = usePageRoot();
  useWebPianoInput(canvas, {
    changeSource,
    stop,
    enabled,
    scrollMode,
    layout,
    ...(pageKeys ? { page: root, transpose: range.first - PRACTICE_RANGE.first } : {}),
  });
  const press = useRef(pulse);
  press.current = pulse;
  const onKeyPress = useCallback((number: number) => {
    press.current(number);
  }, []);

  /** Rückt den Ausschnitt so weit, dass eine Taste ganz zu sehen ist; steht sie schon da, bleibt er. */
  const show = useCallback(
    (number: number | undefined, animated: boolean) => {
      const key = layout.keys.find((item) => item.midi === number) ?? layout.keys[0];
      if (!key || !viewport) return;
      const left = Math.min(key.left, Math.max(scrollX.current, key.left + key.width - viewport));
      const next = Math.max(0, Math.min(left, layout.width - viewport));
      if (next === scrollX.current) return;
      scrollX.current = next;
      scroller.current?.scrollTo({ x: next, animated });
    },
    [layout, viewport],
  );
  const mark = highlights.find((item) => item.kind === 'correct') ?? highlights[0];
  const markMidi = mark && keyboardMidi(mark.pitch);
  const anchor = useRef(60);
  anchor.current = markMidi ?? selectedMidi ?? 60;
  useEffect(() => {
    stop();
    show(anchor.current, false);
    // Ein neuer Ausschnitt oder Zoom beendet gehaltene Töne; Auswahl einer Note scrollt nicht ständig.
  }, [show, stop]);
  useEffect(() => {
    // Die Lösung oder die Ausgangstaste rückt von selbst ins Bild. Eine gedrückte Taste bleibt stehen:
    // Unter dem Finger läge sonst plötzlich ihre Nachbarin.
    if (markMidi !== undefined && ![...sources.current.values()].includes(markMidi))
      show(markMidi, !reduceMotion);
  }, [markMidi, reduceMotion, show, sources]);
  const nativeTouches = (event: GestureResponderEvent) => {
    if (scrollMode || !enabled) return;
    const ids = new Set<string>();
    for (const touch of event.nativeEvent.touches) {
      const id = `touch:${String(touch.identifier)}`;
      ids.add(id);
      changeSource(id, keyboardHit(layout, touch.locationX, touch.locationY)?.midi);
    }
    for (const id of sources.current.keys()) {
      if (id.startsWith('touch:') && !ids.has(id)) changeSource(id, undefined);
    }
  };
  const page = (direction: 1 | -1) => {
    stop();
    const octave = whiteWidth * 7;
    // Schmale Ansichten dürfen beim Blättern keine dazwischenliegenden Tasten überspringen.
    const step = Math.min(octave, viewport || octave);
    scrollX.current = Math.max(
      0,
      Math.min(layout.width - viewport, scrollX.current + direction * step),
    );
    scroller.current?.scrollTo({ x: scrollX.current, animated: !reduceMotion });
  };

  return (
    <Card padding={SPACE.s} style={styles.panel}>
      <PianoFrame>
        <ScrollView
          ref={scroller}
          horizontal
          scrollEnabled={scrollMode}
          showsHorizontalScrollIndicator={!fits}
          onLayout={(event) => {
            setViewport(event.nativeEvent.layout.width);
          }}
          onScroll={(event) => {
            scrollX.current = event.nativeEvent.contentOffset.x;
          }}
          scrollEventThrottle={16}
          // Vor der ersten Messung wäre die Klaviatur einen Augenblick lang zu groß.
          style={viewport || Platform.OS === 'web' ? null : styles.unmeasured}
          contentContainerStyle={fits ? styles.centered : null}
        >
          <View
            ref={canvas}
            testID="piano-canvas"
            aria-label={t('piano.title')}
            {...(Platform.OS === 'web' ? { tabIndex: 0, dataSet: { focus: 'piano' } } : {})}
            style={[styles.canvas, { width: layout.width, height: layout.height }, webTouchStyle]}
          >
            {layout.keys.map((key) => {
              const status = highlights.find((item) => keyboardMidi(item.pitch) === key.midi)?.kind;
              const pitch = keyboardPitch(key.midi, spellPitch?.(key.midi));
              const names = keyboardSpokenNames(key.midi, locale === 'de' ? 'de' : 'en', pitch);
              const name = names.reduce(
                (combined, name, index) =>
                  index === 0 ? name : t('piano.eitherName', { sharp: combined, flat: name }),
                '',
              );
              return (
                <KeyboardKey
                  key={key.midi}
                  pianoKey={key}
                  height={key.black ? layout.blackHeight : layout.height}
                  held={held.has(key.midi) || midi.held.has(key.midi)}
                  selected={selectedMidi === key.midi}
                  status={status}
                  label={keyboardLabel(pitch, labels)}
                  spoken={status ? `${name}, ${t(`highlight.${status}`)}` : name}
                  disabled={!enabled || scrollMode}
                  onPress={onKeyPress}
                />
              );
            })}
            {Platform.OS !== 'web' ? (
              <View
                testID="piano-touch-surface"
                accessible={false}
                style={StyleSheet.absoluteFill}
                pointerEvents={scrollMode || !enabled ? 'none' : 'auto'}
                onStartShouldSetResponder={() => !scrollMode && enabled}
                onMoveShouldSetResponder={() => !scrollMode && enabled}
                onResponderGrant={nativeTouches}
                onResponderStart={nativeTouches}
                onResponderMove={nativeTouches}
                onResponderEnd={nativeTouches}
                onResponderRelease={nativeTouches}
                onResponderTerminate={stop}
                onResponderTerminationRequest={() => false}
              />
            ) : null}
          </View>
        </ScrollView>
      </PianoFrame>
      <View style={styles.controls}>
        {fits ? null : (
          <>
            <IconButton
              icon="chevronLeft"
              color={colors.primaryText}
              label={t('piano.lower')}
              onPress={() => {
                page(-1);
              }}
            />
            <Button
              style={styles.compactButton}
              size="medium"
              variant={scrollMode ? 'primary' : 'secondary'}
              label={scrollMode ? t('piano.playMode') : t('piano.moveMode')}
              onPress={() => {
                stop();
                setMoving(!scrollMode);
              }}
            />
            <IconButton
              icon="chevronRight"
              color={colors.primaryText}
              label={t('piano.higher')}
              onPress={() => {
                page(1);
              }}
            />
          </>
        )}
        <Button
          style={[styles.compactButton, styles.settingsButton]}
          size="medium"
          variant="ghost"
          label={t('piano.settings')}
          onPress={() => {
            stop();
            setSheet('settings');
          }}
        />
      </View>
      {scrollMode ? (
        <AppText variant="footnote" tone="muted">
          {t('piano.moveHint')}
        </AppText>
      ) : null}
      {pianoStatus === 'loading' || pianoStatus === 'error' ? (
        <AppText variant="footnote" tone="muted" aria-live="polite">
          {t(`audioTest.piano_${pianoStatus}`)}
        </AppText>
      ) : null}
      {midi.status === 'ready' ? (
        <AppText variant="footnote" tone="muted" aria-live="polite" testID="midi-status">
          {midi.connected
            ? t('piano.midiConnected', {
                device: midi.devices.find((device) => device.id === midi.selected)?.name ?? '',
              })
            : t('piano.midiDisconnected')}
          {midi.velocity === null
            ? ''
            : ` · ${t('piano.midiVelocity', { velocity: midi.velocity })}`}
          {midi.sustain ? ` · ${t('piano.midiSustain')}` : ''}
        </AppText>
      ) : null}
      {midiOutOfRange ? (
        <AppText variant="footnote" tone="muted" role="status" aria-live="polite">
          {t('piano.midiOutOfRange')}
        </AppText>
      ) : null}
      <BottomSheet
        visible={sheet === 'settings'}
        onClose={() => {
          setSheet(null);
        }}
        title={t('piano.settings')}
        closeLabel={t('common.close')}
      >
        <View style={styles.settings}>
          <AppText variant="small" tone="muted">
            {fixedRange
              ? t('piano.range_fixed', {
                  from: keyboardLabel(
                    keyboardPitch(fixedRange.first),
                    locale === 'de' ? 'de' : 'intl',
                  ),
                  to: keyboardLabel(
                    keyboardPitch(fixedRange.last),
                    locale === 'de' ? 'de' : 'intl',
                  ),
                })
              : t(`piano.range_${rangeName}`)}
          </AppText>
          <View style={styles.controls}>
            {midiEnabled ? (
              <Button
                style={styles.compactButton}
                size="medium"
                variant="secondary"
                label={t('piano.midiDevice')}
                onPress={() => {
                  setSheet('midi');
                }}
              />
            ) : null}
            <Button
              style={styles.compactButton}
              size="medium"
              variant="secondary"
              label={t('piano.labels')}
              onPress={() => {
                setSheet('labels');
              }}
            />
            {!fixedRange ? (
              <Button
                style={styles.compactButton}
                size="medium"
                variant="secondary"
                label={t('piano.range')}
                onPress={() => {
                  setSheet('range');
                }}
              />
            ) : null}
            <Button
              style={styles.compactButton}
              size="medium"
              variant="ghost"
              label={t('piano.smaller')}
              accessibilityHint={t('piano.smallerHint')}
              disabled={zoom === 0}
              onPress={() => {
                setZoom(zoom - 1);
              }}
            />
            <Button
              style={styles.compactButton}
              size="medium"
              variant="ghost"
              label={t('piano.larger')}
              accessibilityHint={t('piano.largerHint')}
              disabled={zoom >= widths.length - 1}
              onPress={() => {
                setZoom(zoom + 1);
              }}
            />
          </View>
          <AppText variant="footnote" tone="muted">
            {t('piano.playHint')}
          </AppText>
          {Platform.OS === 'web' ? (
            <AppText variant="footnote" tone="muted">
              {t(
                pageKeys
                  ? 'piano.shortcutPageHint'
                  : fixedRange
                    ? 'piano.shortcutFixedHint'
                    : 'piano.shortcutHint',
              )}
            </AppText>
          ) : null}
        </View>
      </BottomSheet>
      <OptionSheet
        visible={sheet === 'midi' && midi.status === 'ready' && midi.devices.length > 0}
        onClose={() => {
          setSheet(null);
        }}
        title={t('piano.midiDevice')}
        selected={midi.selected ?? ''}
        options={midi.devices.map((device) => ({ value: device.id, label: device.name }))}
        onSelect={midi.select}
      />
      <BottomSheet
        visible={sheet === 'midi' && (midi.status !== 'ready' || midi.devices.length === 0)}
        onClose={() => {
          setSheet(null);
        }}
        title={t('piano.midiDevice')}
        closeLabel={t('common.close')}
      >
        <View style={styles.settings}>
          <AppText variant="small" tone="muted" aria-live="polite">
            {midi.status === 'unavailable'
              ? t('piano.midiUnavailable')
              : midi.status === 'ready'
                ? t('piano.midiNoDevice')
                : t('piano.midiIntro')}
          </AppText>
          <Button
            size="medium"
            label={t('piano.midiConnect')}
            disabled={midi.status === 'connecting'}
            onPress={() => {
              void midi.connect();
            }}
          />
        </View>
      </BottomSheet>
      <OptionSheet
        visible={sheet === 'labels'}
        onClose={() => {
          setSheet(null);
        }}
        title={t('piano.labels')}
        selected={labels}
        options={(['none', 'de', 'intl'] as const).map((value) => ({
          value,
          label: t(`piano.labels_${value}`),
        }))}
        onSelect={setLabels}
      />
      <OptionSheet
        visible={!fixedRange && sheet === 'range'}
        onClose={() => {
          setSheet(null);
        }}
        title={t('piano.range')}
        selected={rangeName}
        options={(['practice', 'middle', 'full'] as const).map((value) => ({
          value,
          label: t(`piano.range_${value}`),
        }))}
        onSelect={setRangeName}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  settings: { gap: SPACE.l },
  panel: { gap: SPACE.s },
  // Zwischen den runden Tastenkanten ist es dunkel.
  canvas: { backgroundColor: PIANO_COLORS.borderStrong },
  centered: { flexGrow: 1, justifyContent: 'center' },
  unmeasured: { opacity: 0 },
  compactButton: { minWidth: TOUCH.min, paddingHorizontal: SPACE.s },
  settingsButton: { marginLeft: 'auto' },
  controls: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: SPACE.s },
});
