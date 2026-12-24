// Leiste am unteren Rand einer Seite: „Prüfen“ und danach die Rückmeldung bleiben sichtbar, auch wenn
// die Aufgabe länger als der Bildschirm ist. Eine Aufgabe legt den Inhalt mit <Docked> hinein, die Seite
// zeigt ihn unter dem Scrollbereich. Auf niedrigen Fenstern (Handy quer, starke Vergrößerung) bleibt er
// an seiner Stelle im Text, damit die Aufgabe genug Platz behält.

import { LAYOUT, SPACE } from '@harmonia/ui';
import { useUiTheme } from '@harmonia/ui/native';
import type { ReactNode, RefObject } from 'react';
import {
  createContext,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import type { ViewInstance } from 'react-native';
import { StyleSheet, View, useWindowDimensions } from 'react-native';

/** Unter dieser Fensterhöhe (pt bei normaler Schriftgröße) steht der Inhalt im Text statt in der Leiste. */
const MIN_HEIGHT = 520;

interface Dock {
  readonly subscribe: (listener: () => void) => () => void;
  readonly read: () => ReactNode;
  readonly show: (content: ReactNode) => void;
}

function createDock(): Dock {
  let content: ReactNode = null;
  const listeners = new Set<() => void>();
  return {
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    read: () => content,
    show: (next) => {
      content = next;
      for (const listener of listeners) listener();
    },
  };
}

interface Frame {
  readonly dock: Dock | null;
  readonly root: RefObject<ViewInstance | null>;
}

const FrameContext = createContext<Frame | null>(null);
/** Gesetzt, wenn der Inhalt gerade in der Leiste steht. */
const PlaceContext = createContext<{ readonly inset: number } | null>(null);

/** Legt Inhalt in die Leiste der umgebenden Seite; ohne Leiste steht er an Ort und Stelle. */
export function Docked({ children }: { readonly children: ReactNode }) {
  const dock = useContext(FrameContext)?.dock;
  useLayoutEffect(() => {
    dock?.show(children);
  }, [children, dock]);
  useLayoutEffect(
    () => () => {
      dock?.show(null);
    },
    [dock],
  );
  return dock ? null : children;
}

/** Abstand zum unteren Bildschirmrand, wenn der Inhalt in der Leiste steht, sonst `null`. */
export function useDockPlace(): { readonly inset: number } | null {
  return useContext(PlaceContext);
}

/** Fläche der Seite samt Leiste, z. B. für Tastenkürzel, die nur hier gelten sollen */
export function usePageRoot(): RefObject<ViewInstance | null> | null {
  return useContext(FrameContext)?.root ?? null;
}

export interface DockFrameProps {
  /** Rand unten, z. B. für den Home-Balken; 0, wenn darunter schon die Tab-Leiste liegt */
  readonly inset: number;
  readonly children: ReactNode;
}

/** Rahmen einer Seite: oben der Scrollbereich, darunter die Leiste. */
export function DockFrame({ inset, children }: DockFrameProps) {
  const { height, fontScale } = useWindowDimensions();
  const roomy = height / fontScale >= MIN_HEIGHT;
  const [dock] = useState(createDock);
  const root = useRef<ViewInstance>(null);
  const frame = useMemo(() => ({ dock: roomy ? dock : null, root }), [dock, roomy]);
  const place = useMemo(() => ({ inset }), [inset]);
  return (
    <FrameContext.Provider value={frame}>
      <View ref={root} style={styles.frame}>
        {children}
        {roomy ? (
          <PlaceContext.Provider value={place}>
            <Outlet dock={dock} />
          </PlaceContext.Provider>
        ) : null}
      </View>
    </FrameContext.Provider>
  );
}

function Outlet({ dock }: { readonly dock: Dock }) {
  return useSyncExternalStore(dock.subscribe, dock.read, dock.read);
}

/** Helle Fläche der Leiste mit Trennlinie; im Text nur ein Abschnitt ohne eigenen Grund. */
export function DockBar({ children }: { readonly children: ReactNode }) {
  const place = useDockPlace();
  const { colors } = useUiTheme();
  if (!place) return <View style={styles.inner}>{children}</View>;
  return (
    <View
      style={[
        styles.bar,
        {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          paddingBottom: SPACE.m + place.inset,
        },
      ]}
    >
      <View style={[styles.inner, dockInner]}>{children}</View>
    </View>
  );
}

/** Der Inhalt der Leiste ist so breit wie die Aufgabe darüber. */
export const dockInner = {
  width: '100%',
  maxWidth: LAYOUT.maxContentWidth,
  alignSelf: 'center',
} as const;

const styles = StyleSheet.create({
  frame: { flex: 1 },
  bar: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: LAYOUT.screenPadding,
    paddingTop: SPACE.m,
  },
  inner: { gap: SPACE.m },
});
