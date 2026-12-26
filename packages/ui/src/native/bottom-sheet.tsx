// Blatt von unten über einer Abdunkelung, auf breiten Bildschirmen ein Dialog in der Mitte.
// Reduziert: nur der Hintergrund blendet über. Schließen über den Knopf, Tippen auf die Abdunkelung
// oder die Zurück-Taste (Android).

import type { ReactNode } from 'react';
import { useEffect, useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import Animated, {
  FadeIn,
  FadeOut,
  ReduceMotion,
  SlideInDown,
  SlideOutDown,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DURATION, LAYOUT, RADIUS, SPACE, SPRING } from '../tokens.ts';
import { IconButton } from './icon-button.tsx';
import { moveTo } from './motion.ts';
import { AppText } from './text.tsx';
import { useUiTheme } from './theme.tsx';

const DIALOG_PADDING = SPACE.xl;

export interface BottomSheetProps {
  readonly visible: boolean;
  readonly onClose: () => void;
  readonly title: string;
  /** Beschriftung des Schließen-Knopfs (übersetzt) */
  readonly closeLabel: string;
  readonly children: ReactNode;
}

export function BottomSheet({ visible, onClose, title, closeLabel, children }: BottomSheetProps) {
  const { scrim, reduceMotion } = useUiTheme();
  const dialog = useWindowDimensions().width >= LAYOUT.wide;
  // Das Modal bleibt nach dem Schließen kurz stehen, damit das Blatt hinausgleiten kann
  const [mounted, setMounted] = useState(visible);
  useEffect(() => {
    if (visible) {
      setMounted(true);
      return undefined;
    }
    const timer = setTimeout(
      () => {
        setMounted(false);
      },
      reduceMotion ? DURATION.reduced : DURATION.fade,
    );
    return () => {
      clearTimeout(timer);
    };
  }, [visible, reduceMotion]);

  const fade = reduceMotion ? DURATION.reduced : DURATION.fade;
  const Panel = dialog ? DialogPanel : SheetPanel;
  // Der Rand gehört zum gescrollten Inhalt, sonst wären Fokusrahmen an den Seiten abgeschnitten.
  const inset = dialog ? DIALOG_PADDING : LAYOUT.screenPadding;

  return (
    <Modal
      transparent
      visible={mounted}
      onRequestClose={onClose}
      animationType="none"
      statusBarTranslucent
      {...(Platform.OS === 'web' ? { 'aria-label': title } : {})}
    >
      <View style={[styles.fill, dialog ? styles.fillDialog : null]}>
        {visible ? (
          <Animated.View
            entering={FadeIn.duration(fade).reduceMotion(ReduceMotion.Never)}
            exiting={FadeOut.duration(fade).reduceMotion(ReduceMotion.Never)}
            style={[StyleSheet.absoluteFill, { backgroundColor: scrim }]}
          >
            {/* Nur für Finger und Maus; Screenreader schließen über den Knopf */}
            <Pressable
              style={StyleSheet.absoluteFill}
              onPress={onClose}
              aria-hidden
              {...(Platform.OS === 'web' ? { tabIndex: -1 } : {})}
            />
          </Animated.View>
        ) : null}
        {visible ? (
          <Panel>
            <View style={styles.header}>
              <AppText variant="title2" style={styles.title}>
                {title}
              </AppText>
              <IconButton icon="close" label={closeLabel} onPress={onClose} style={styles.close} />
            </View>
            <ScrollView
              style={[styles.scroll, { marginHorizontal: -inset }]}
              contentContainerStyle={[styles.body, { paddingHorizontal: inset }]}
              keyboardShouldPersistTaps="handled"
            >
              {children}
            </ScrollView>
          </Panel>
        ) : null}
      </View>
    </Modal>
  );
}

const PANEL = {
  testID: 'bottom-sheet-panel',
  ...(Platform.OS === 'web' ? {} : { accessibilityViewIsModal: true }),
};

// Das ganze Blatt einzublenden ließe den Text kurz zu blass werden. Deshalb bewegt es sich nur, und
// allein die Abdunkelung dahinter blendet über.

/** Blatt am unteren Rand mit Griff */
function SheetPanel({ children }: { readonly children: ReactNode }) {
  const { colors, reduceMotion } = useUiTheme();
  const insets = useSafeAreaInsets();
  const motion = reduceMotion
    ? {}
    : {
        entering: SlideInDown.springify()
          .damping(SPRING.gentle.damping)
          .stiffness(SPRING.gentle.stiffness),
        exiting: SlideOutDown.duration(DURATION.fade),
      };
  return (
    <Animated.View
      {...PANEL}
      {...motion}
      style={[
        styles.sheet,
        {
          backgroundColor: colors.surface,
          paddingBottom: Math.max(insets.bottom, SPACE.l) + SPACE.s,
        },
      ]}
    >
      <View style={[styles.handle, { backgroundColor: colors.border }]} />
      {children}
    </Animated.View>
  );
}

/** Dialog in der Mitte: federt aus kurzer Entfernung an seinen Platz. */
function DialogPanel({ children }: { readonly children: ReactNode }) {
  const { colors, reduceMotion } = useUiTheme();
  const away = useSharedValue(reduceMotion ? 0 : 1);
  useEffect(() => {
    away.value = moveTo(0, 'gentle', reduceMotion);
  }, [away, reduceMotion]);
  const arriving = useAnimatedStyle(() => ({
    transform: [{ translateY: away.value * SPACE.xxl }, { scale: 1 - away.value * 0.04 }],
  }));
  return (
    <Animated.View
      {...PANEL}
      {...(reduceMotion ? {} : { exiting: FadeOut.duration(DURATION.state) })}
      style={[
        styles.dialog,
        { backgroundColor: colors.surface, borderColor: colors.border },
        arriving,
      ]}
    >
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, justifyContent: 'flex-end', alignItems: 'center' },
  fillDialog: { justifyContent: 'center', padding: SPACE.xxl },
  scroll: { flexShrink: 1 },
  body: { gap: SPACE.m, paddingBottom: SPACE.s },
  sheet: {
    width: '100%',
    maxWidth: LAYOUT.maxContentWidth + 2 * LAYOUT.screenPadding,
    maxHeight: '90%',
    borderTopLeftRadius: RADIUS.sheet,
    borderTopRightRadius: RADIUS.sheet,
    paddingHorizontal: LAYOUT.screenPadding,
    paddingTop: SPACE.s,
    gap: SPACE.m,
  },
  dialog: {
    width: '100%',
    maxWidth: LAYOUT.maxContentWidth,
    maxHeight: '100%',
    borderRadius: RADIUS.sheet,
    borderWidth: 1,
    padding: DIALOG_PADDING,
    gap: SPACE.m,
  },
  handle: { alignSelf: 'center', width: 36, height: 5, borderRadius: RADIUS.full },
  header: { flexDirection: 'row', alignItems: 'center', gap: SPACE.s },
  title: { flex: 1 },
  close: { marginRight: -SPACE.m },
});
