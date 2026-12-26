// Renderer für iOS, Android und Web (react-native-svg). Zeichnet dieselbe Elementliste wie die SVG-Textausgabe.
// Jede Note bekommt eine unsichtbare Fläche mit ihrem Screenreader-Text; das SVG selbst ist für Screenreader ausgeblendet.
//
// Eingabe (optional): Antippen bzw. Klicken meldet einen Treffer (Position → Tonhöhe), bearbeitbare Noten
// lassen sich senkrecht ziehen (relativ zum Startpunkt, damit der Finger die Note nicht verdeckt), mit dem
// Screenreader als „anpassbares“ Element und im Web mit den Pfeiltasten höher und tiefer stellen.
// Was daraus wird, entscheidet der Aufrufer. Mit der Maus zeigt eine blasse Note, wo ein Klick sie setzt.

import { useMemo, useRef, useState } from 'react';
import type {
  AccessibilityActionEvent,
  ColorValue,
  GestureResponderEvent,
  PointerEvent,
  ViewInstance,
} from 'react-native';
import { Platform, StyleSheet, View } from 'react-native';
import Svg, { G, Line, Path, Polygon, Text as SvgText } from 'react-native-svg';

import type { DescribeOptions } from '../describe.ts';
import { describeScore } from '../describe.ts';
import type { Highlight, HighlightKind } from '../highlight.ts';
import { DEFAULT_HIGHLIGHT_COLORS, MARK_BAND, highlightFor } from '../highlight.ts';
import type { Pitch, StaffHit, StaffStep } from '../input.ts';
import { MAX_STEP, MIN_STEP, eventAt, hitTest, placePitch, stepY } from '../input.ts';
import type { EventRef, LayoutOptions } from '../layout.ts';
import { eventBounds, layoutScore } from '../layout.ts';
import { editableSlot, previewNote, sameEvent } from '../preview.ts';
import type { Score } from '../score.ts';
import type { SvgElement } from '../svg.ts';
import { svgScene } from '../svg.ts';

const PADDING = 1;
/** Ab dieser Bewegung (Pixel) ist es Ziehen statt Tippen. */
const DRAG_THRESHOLD = 6;
/** Höchste und tiefste Stelle, an die sich eine Note setzen lässt */
export interface InputSteps {
  readonly highest: StaffStep;
  readonly lowest: StaffStep;
}

/**
 * Fester Ausschnitt bei der Eingabe: alle erlaubten Stellen, Platz für Notenköpfe und darüber für die
 * Symbole der Hervorhebung. So springt das Bild nicht, während man eine Note zieht.
 */
export function inputExtent({ highest, lowest }: InputSteps) {
  return { top: stepY(highest) - 1 - MARK_BAND, bottom: stepY(lowest) + 1 };
}

/** Ohne eigene Grenzen: vier Hilfslinien über und unter dem System */
export const INPUT_EXTENT = inputExtent({ highest: MIN_STEP, lowest: MAX_STEP });

export interface ScoreViewProps {
  readonly score: Score;
  /** Pixel pro Notenlinienabstand (Zoom). Standard: 10. */
  readonly staffSpace?: number;
  /** Farbe aller Zeichen, z. B. passend zum Hell- oder Dunkelmodus. Standard: Schwarz. */
  readonly color?: ColorValue;
  /** Schriftfamilie des geladenen Notenfonts. Standard: Bravura. */
  readonly fontFamily?: string;
  readonly layoutOptions?: LayoutOptions;
  /** Sprache der Screenreader-Texte. */
  readonly describeOptions?: DescribeOptions;

  /** Hervorhebungen; angegeben (auch leer) bleibt Platz für die Symbole über dem System. */
  readonly highlights?: readonly Highlight[];
  readonly highlightColors?: Readonly<Partial<Record<HighlightKind, ColorValue>>>;
  /** Screenreader-Zusatz je Hervorhebung, z. B. „richtig“ (übersetzt vom Aufrufer). */
  readonly highlightLabels?: Readonly<Partial<Record<HighlightKind, string>>>;

  /** Antippen oder Klicken ins System (nicht beim Ziehen). Macht das Notenbild bedienbar. */
  readonly onTap?: (hit: StaffHit) => void;
  /**
   * Noten, die gezogen oder per Screenreader/Tastatur verstellt werden dürfen. Ohne `note`: der erste Ton.
   * Auch Pausen sind möglich (Platz für eine Note): Ziehen greift sie nicht, Verstellen meldet sie an `onAdjustNote`.
   */
  readonly editable?: readonly EventRef[];
  /** Ziehen einer bearbeitbaren Note: Schritte seit Beginn (+ = höher); `done` beim Loslassen. */
  readonly onDragNote?: (ref: EventRef, steps: number, done: boolean) => void;
  /** Screenreader oder Pfeiltasten (Web): Note einen Schritt höher (+1) oder tiefer (−1). */
  readonly onAdjustNote?: (ref: EventRef, steps: 1 | -1) => void;
  /** Engere Grenzen beim Antippen; das Bild wird entsprechend niedriger. */
  readonly inputSteps?: InputSteps;
  /** Screenreader-Text für freie Plätze (Pausen, die eine Note aufnehmen) */
  readonly freeLabel?: string;
  /** Farbe der blassen Note unter dem Mauszeiger. Standard: wie eine gewählte */
  readonly previewColor?: ColorValue;
}

/** Wohin ein Klick eine Note setzen würde */
interface Placement {
  readonly ref: EventRef;
  readonly step: StaffStep;
  readonly pitch: Pitch;
}

interface Gesture {
  readonly startX: number;
  readonly startY: number;
  readonly startPageY: number;
  readonly drag?: EventRef;
  moved: boolean;
  steps: number;
}

export function ScoreView({
  score,
  staffSpace = 10,
  color = '#000',
  fontFamily = 'Bravura',
  layoutOptions,
  describeOptions,
  highlights,
  highlightColors,
  highlightLabels,
  onTap,
  editable,
  onDragNote,
  onAdjustNote,
  inputSteps,
  freeLabel,
  previewColor,
}: ScoreViewProps) {
  const interactive = onTap !== undefined || onDragNote !== undefined;
  const extent = useMemo(() => (inputSteps ? inputExtent(inputSteps) : INPUT_EXTENT), [inputSteps]);
  const layout = useMemo(() => layoutScore(score, layoutOptions), [score, layoutOptions]);
  const scene = useMemo(
    () =>
      svgScene(layout, {
        scale: staffSpace,
        padding: PADDING,
        ...(highlights ? { highlights } : {}),
        ...(interactive ? { extent } : {}),
      }),
    [extent, layout, staffSpace, highlights, interactive],
  );
  const regions = useMemo(() => {
    const texts = new Map(describeScore(score, describeOptions).map((d) => [regionKey(d), d.text]));
    return eventBounds(layout).map((b) => {
      const ref = {
        measure: b.measure,
        event: b.event,
        ...(b.staff !== undefined ? { staff: b.staff } : {}),
        ...(b.voice !== undefined ? { voice: b.voice } : {}),
      };
      const kind = highlights ? highlightFor(highlights, ref) : undefined;
      const status = kind ? highlightLabels?.[kind] : undefined;
      const slot = findEditable(editable, ref);
      const free = slot !== undefined && eventAt(score, slot)?.kind === 'rest';
      const text = (free ? freeLabel : undefined) ?? texts.get(regionKey(b)) ?? '';
      return {
        key: regionKey(b),
        text: status ? `${text}, ${status}` : text,
        editable: slot,
        left: (b.x1 + PADDING) * staffSpace,
        width: (b.x2 - b.x1) * staffSpace,
      };
    });
  }, [
    score,
    layout,
    describeOptions,
    staffSpace,
    highlights,
    highlightLabels,
    editable,
    freeLabel,
  ]);

  const colors = { ...DEFAULT_HIGHLIGHT_COLORS, ...highlightColors };
  const slotMargin = staffSpace * 0.4;
  const gesture = useRef<Gesture | null>(null);
  const slots = useRef(new Map<string, ViewInstance>());
  const [hover, setHover] = useState<Placement | null>(null);
  const ghost = useMemo(
    () =>
      hover && eventAt(score, hover.ref) && !isPlaced(score, hover)
        ? previewNote(
            score,
            hover.ref,
            hover.pitch,
            { scale: staffSpace, padding: PADDING, extent },
            layoutOptions,
          )
        : [],
    [extent, hover, score, staffSpace, layoutOptions],
  );

  const hitAt = (px: number, py: number): StaffHit => {
    const { x, y } = scene.toLayout(px, py);
    return hitTest(
      layout,
      score,
      x,
      inputSteps ? Math.min(stepY(inputSteps.lowest), Math.max(stepY(inputSteps.highest), y)) : y,
    );
  };

  const onGrant = (e: GestureResponderEvent) => {
    const { locationX, locationY, pageY } = e.nativeEvent;
    const hit = hitAt(locationX, locationY);
    const drag = onDragNote ? draggableAt(hit, editable, score) : undefined;
    gesture.current = {
      startX: locationX,
      startY: locationY,
      startPageY: pageY,
      ...(drag ? { drag } : {}),
      moved: false,
      steps: 0,
    };
  };

  const onMove = (e: GestureResponderEvent) => {
    const g = gesture.current;
    if (!g) {
      return;
    }
    const dy = e.nativeEvent.pageY - g.startPageY;
    if (!g.moved && Math.abs(dy) < DRAG_THRESHOLD) {
      return;
    }
    g.moved = true;
    if (g.drag && onDragNote) {
      // Ein Schritt = halber Linienabstand; nach oben ziehen = höher
      const steps = -Math.round(dy / (staffSpace / 2));
      if (steps !== g.steps) {
        g.steps = steps;
        onDragNote(g.drag, steps, false);
      }
    }
  };

  const onRelease = () => {
    const g = gesture.current;
    gesture.current = null;
    if (!g) {
      return;
    }
    const hit = hitAt(g.startX, g.startY);
    if (g.drag && g.moved && onDragNote) {
      onDragNote(g.drag, g.steps, true);
    } else if (!g.moved && onTap) {
      onTap(hit);
    }
    // Danach stellen die Pfeiltasten die Note fein, ohne Umweg über die Tabulatortaste.
    if (Platform.OS !== 'web') return;
    const slot = g.moved ? g.drag : editableSlot(hit, editable);
    if (slot) focusQuietly(slots.current.get(regionKey(slot)));
  };

  const onTerminate = () => {
    const g = gesture.current;
    gesture.current = null;
    // Abgebrochen (z. B. vom System): Ziehen zurücknehmen
    if (g?.drag && g.moved && onDragNote) {
      onDragNote(g.drag, 0, true);
    }
  };

  const onPointer = (e: PointerEvent) => {
    const { offsetX, offsetY, pointerType, buttons } = e.nativeEvent;
    const hit = pointerType === 'touch' || buttons !== 0 ? undefined : hitAt(offsetX, offsetY);
    const ref = hit && editableSlot(hit, editable);
    setHover((old) =>
      !hit || !ref
        ? null
        : old && sameEvent(old.ref, ref) && old.step === hit.step
          ? old
          : { ref, step: hit.step, pitch: hit.pitch },
    );
  };

  return (
    <View style={{ width: scene.width, height: scene.height }}>
      {/* Ausblenden über eine View: Am Svg selbst landen die Props im Web als ungültige DOM-Attribute */}
      <View aria-hidden>
        <Svg
          width={scene.width}
          height={scene.height}
          viewBox={`0 0 ${String(scene.width)} ${String(scene.height)}`}
        >
          {scene.elements.map((element, index) =>
            draw(element, index, element.highlight ? colors[element.highlight] : color, fontFamily),
          )}
          {ghost.length ? (
            <G opacity={0.5}>
              {ghost.map((element, index) =>
                draw(element, index, previewColor ?? colors.active, fontFamily),
              )}
            </G>
          ) : null}
        </Svg>
      </View>
      {regions.map((region) => {
        const adjustable = region.editable && onAdjustNote ? region.editable : undefined;
        return (
          <View
            key={region.key}
            ref={(node) => {
              if (node) slots.current.set(region.key, node);
              else slots.current.delete(region.key);
            }}
            accessible
            {...(adjustable
              ? {
                  accessibilityRole: 'adjustable' as const,
                  accessibilityActions: [{ name: 'increment' }, { name: 'decrement' }],
                  'aria-valuetext': region.text,
                  onAccessibilityAction: (event: AccessibilityActionEvent) => {
                    const name = event.nativeEvent.actionName;
                    if (name === 'increment' || name === 'decrement') {
                      onAdjustNote?.(adjustable, name === 'increment' ? 1 : -1);
                    }
                  },
                  // Web: mit Tab erreichbar, Pfeil hoch/runter wie bei einem Schieberegler (ARIA „slider“)
                  focusable: true,
                  ...webArrowKeys((steps) => {
                    setHover(null);
                    onAdjustNote?.(adjustable, steps);
                  }),
                }
              : { role: 'img' as const })}
            aria-label={region.text}
            style={[
              styles.region,
              adjustable
                ? [
                    styles.slot,
                    { left: region.left - slotMargin, width: region.width + 2 * slotMargin },
                  ]
                : { left: region.left, width: region.width },
            ]}
          />
        );
      })}
      {interactive ? (
        // Eigene Fläche ohne Kinder über allem: Tipp-Koordinaten beziehen sich immer auf sie.
        <View
          testID="score-input"
          // Leere Fläche nicht wegoptimieren lassen (View Flattening), sonst fehlt das Ziel der Berührung
          collapsable={false}
          style={[StyleSheet.absoluteFill, styles.input]}
          onStartShouldSetResponder={() => true}
          onResponderTerminationRequest={() => gesture.current?.drag === undefined}
          onResponderGrant={onGrant}
          onResponderMove={onMove}
          onResponderRelease={onRelease}
          onResponderTerminate={onTerminate}
          {...(Platform.OS === 'web' && onTap
            ? {
                onPointerMove: onPointer,
                onPointerLeave: () => {
                  setHover(null);
                },
              }
            : {})}
        />
      ) : null}
    </View>
  );
}

/**
 * Pfeiltasten im Web. react-native-web reicht `onKeyDown` an das DOM weiter; in den Typen von
 * React Native fehlt die Eigenschaft, deshalb als ungetyptes Objekt. Auf iOS/Android leer.
 */
function webArrowKeys(adjust: (steps: 1 | -1) => void): object {
  if (Platform.OS !== 'web') {
    return {};
  }
  return {
    onKeyDown: (event: { key: string; preventDefault: () => void }) => {
      if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
        // Seite nicht scrollen
        event.preventDefault();
        adjust(event.key === 'ArrowUp' ? 1 : -1);
      }
    },
  };
}

function regionKey({ staff = 0, measure, voice = 0, event }: EventRef): string {
  return [staff, measure, voice, event].join(':');
}

/** Dort steht schon eine Note; eine zweite darunter wäre nur ein Schatten. */
function isPlaced(score: Score, { ref, pitch }: Placement): boolean {
  return placePitch(score, ref, pitch) === score;
}

/** Fokus nach Klick oder Ziehen (Web): ohne Scrollen und ohne Rahmen, der ist nur für die Tastatur da. */
function focusQuietly(node: ViewInstance | undefined): void {
  (node as unknown as { focus: (options: object) => void } | undefined)?.focus({
    preventScroll: true,
    focusVisible: false,
  });
}

/** Bearbeitbarer Ton eines Ereignisses (ohne Tonangabe: der erste). */
function findEditable(
  editable: readonly EventRef[] | undefined,
  ref: EventRef,
): EventRef | undefined {
  const found = editable?.find((e) => sameEvent(e, ref));
  return found ? { ...found, note: found.note ?? 0 } : undefined;
}

/**
 * Welche Note ein Druck greift: der getroffene Notenkopf; sonst – fingerfreundlich – der bearbeitbare Ton
 * des getroffenen Ereignisses oder, wenn der Takt genau eine bearbeitbare Note hat, diese (eine gesetzte
 * ganze Note steht am Taktanfang, die Pause davor stand in der Mitte).
 */
function draggableAt(
  hit: StaffHit,
  editable: readonly EventRef[] | undefined,
  score: Score,
): EventRef | undefined {
  const isNote = (ref: EventRef): boolean => {
    const event =
      score.staves[ref.staff ?? 0]?.measures[ref.measure]?.voices[ref.voice ?? 0]?.events[
        ref.event
      ];
    return event !== undefined && event.kind !== 'rest';
  };
  const head = hit.head;
  if (head) {
    const match = editable?.find(
      (e) => sameEvent(e, head) && (e.note === undefined || e.note === head.note),
    );
    if (match) {
      return head;
    }
  }
  const inEvent = hit.event ? findEditable(editable, hit.event) : undefined;
  if (inEvent) {
    // Auf einem noch leeren Platz soll ein Zug nicht die Nachbarnote bewegen.
    return isNote(inEvent) ? inEvent : undefined;
  }
  const inMeasure = (editable ?? []).filter((e) => e.measure === hit.measure && isNote(e));
  const [only] = inMeasure;
  return inMeasure.length === 1 && only ? { ...only, note: only.note ?? 0 } : undefined;
}

export function draw(element: SvgElement, index: number, color: ColorValue, fontFamily: string) {
  switch (element.kind) {
    case 'text':
      return (
        <SvgText
          key={index}
          // x/y sind bei <Text> die SVG-Position. react-native-svg erbt dieselben Namen zusätzlich aus den
          // veralteten Transform-Angaben; daher meldet die Typprüfung fälschlich „veraltet“.
          // eslint-disable-next-line @typescript-eslint/no-deprecated
          x={element.x}
          // eslint-disable-next-line @typescript-eslint/no-deprecated
          y={element.y}
          fontFamily={element.literal ? 'sans-serif' : fontFamily}
          fontSize={element.fontSize}
          fill={color}
        >
          {element.text}
        </SvgText>
      );
    case 'line':
      return (
        <Line
          key={index}
          x1={element.x1}
          y1={element.y1}
          x2={element.x2}
          y2={element.y2}
          stroke={color}
          strokeWidth={element.strokeWidth}
          {...(element.lineCap ? { strokeLinecap: element.lineCap } : {})}
        />
      );
    case 'polygon':
      return <Polygon key={index} points={element.points} fill={color} />;
    case 'path':
      return <Path key={index} d={element.d} fill={color} />;
  }
}

const styles = StyleSheet.create({
  region: { position: 'absolute', top: 0, bottom: 0 },
  // Fokusrahmen nach innen: Außen schneidet ihn der schiebbare Ausschnitt ab.
  slot: { borderRadius: 8, outlineOffset: -3 },
  input: { cursor: 'pointer' },
});
