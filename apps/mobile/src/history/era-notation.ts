// Dieselben Töne in der Schreibweise ihrer Zeit: Quadratnoten auf vier Linien, weiße Mensuralnotation in zwei
// Stimmbüchern, bezifferter Bass und zuletzt unsere heutige Notenschrift. Reine Zeichendaten ohne React.
// Die Zeichen stammen aus der Notenschrift Bravura (SMuFL); Maße in Notenlinienabständen, y nach unten.

import type { HistoryEraId } from '@harmonia/content';
import type {
  EventRef,
  LayoutOptions,
  Note,
  Pitch,
  Score,
  SvgElement,
  SvgOptions,
  VoiceEvent,
} from '@harmonia/notation';
import {
  followPlan,
  glyphMetrics,
  layoutScore,
  singleVoice,
  staffY,
  svgScene,
} from '@harmonia/notation';

/** Ein Notenkopf und wann er klingt, gezählt in Vierteln ab dem Anfang */
export interface EraNote {
  readonly ref: EventRef;
  /** Mitte des Notenkopfs (pt) */
  readonly x: number;
  readonly y: number;
  readonly from: number;
  /** Ab hier klingt er nicht mehr. */
  readonly to: number;
}

/** Ein Notenblatt, fertig zum Zeichnen; alle Maße in pt */
export interface EraPage {
  readonly width: number;
  readonly height: number;
  /** Höhen der Linien, die quer über das ganze Blatt laufen; leer, wenn `elements` sie schon enthält */
  readonly lines: readonly number[];
  readonly elements: readonly SvgElement[];
  readonly notes: readonly EraNote[];
}

/** Zeichnet ein Klangmodell so, wie seine Epoche es aufgeschrieben hätte. `scale`: Linienabstand in pt */
export function eraPages(era: HistoryEraId, score: Score, scale: number): readonly EraPage[] {
  switch (era) {
    case 'medieval':
      return [oldPage(SQUARE, score, 0, scale)];
    case 'renaissance':
      return [oldPage(UPPER_BOOK, score, 0, scale), oldPage(LOWER_BOOK, score, 1, scale)];
    case 'baroque':
      return [figuredBass(score, scale)];
    case 'classical':
      return [engraved(score, scale)];
  }
}

interface TimedEvent {
  readonly ref: EventRef;
  readonly event: VoiceEvent;
  readonly from: number;
  readonly to: number;
}

/** Eine Stimme mit den Zeiten ihrer Noten und Pausen */
function timed(score: Score, voice: number): readonly TimedEvent[] {
  // Bei 60 Schlägen in der Minute dauert eine Viertel genau eine Sekunde.
  const { steps, measureSeconds } = followPlan(singleVoice(score, 0, voice), 60);
  const end = measureSeconds.at(-1) ?? 0;
  return (score.staves[0]?.measures ?? [])
    .flatMap(({ voices }, measure) =>
      (voices[voice]?.events ?? []).map((event, index) => ({
        ref: { measure, event: index },
        event,
      })),
    )
    .map((entry, index) => ({
      ...entry,
      from: steps[index]?.atSeconds ?? end,
      to: steps[index + 1]?.atSeconds ?? end,
    }));
}

/** Tonschritte über dem c¹; im Altschlüssel liegt es auf der mittleren Linie. */
const stepsAboveC = (pitch: Pitch) => 2 * (2 - staffY(pitch, 'alto'));

// ---------------------------------------------------------------------------
// Mittelalter und Renaissance: eigene Zeichnung

interface OldHand {
  readonly lines: 4 | 5;
  /** Schlüssel mit seiner Linie, von unten ab 0 gezählt */
  readonly clef: { readonly glyph: string; readonly line: number };
  /** Lage des c¹ in Tonschritten über der untersten Linie */
  readonly middleC: number;
  /** Mensurzeichen auf der mittleren Linie, Vorläufer unserer Taktangabe */
  readonly sign?: { readonly glyph: string; readonly x: number };
  readonly note: (beats: number) => { readonly glyph: string; readonly width: number };
  readonly rest: (beats: number) => { readonly glyph: string; readonly width: number };
  /** Stelle der ersten Note und Abstand je Viertel unseres Klangmodells */
  readonly first: number;
  readonly step: number;
  readonly width: number;
  /** Ausdehnung über und unter der obersten Linie, mit Hälsen und Schlüssel */
  readonly top: number;
  readonly bottom: number;
}

const char = String.fromCodePoint;
const CLEF_X = 1;

const missing = (): never => {
  throw new RangeError('Diesen Notenwert kennt die alte Schreibweise hier nicht');
};

/** Quadratnotation des 13. Jahrhunderts: Der C-Schlüssel steht auf der zweiten Linie von unten. */
const SQUARE: OldHand = {
  lines: 4,
  clef: { glyph: char(0xe906), line: 1 },
  middleC: 2,
  // Das Punctum zeigt die Tonhöhe; einen festen Notenwert wie unsere Viertel hat es nicht.
  note: () => ({ glyph: char(0xe990), width: 0.64 }),
  rest: missing,
  first: 3.6,
  step: 2.6,
  width: 14,
  top: -1.6,
  bottom: 4.6,
};

/**
 * Weiße Mensuralnotation des 15. und 16. Jahrhunderts. Ein Viertel unseres Modells steht als Minima (Raute mit
 * Hals); zwei Minimae füllen unter dem Zeichen C eine Semibrevis, daher die Semibrevispause.
 */
const MENSURAL = {
  lines: 5,
  sign: { glyph: char(0xe915), x: 3.1 },
  note: (beats: number) =>
    beats === 1
      ? { glyph: char(0xe95f), width: 1.28 }
      : beats === 2
        ? { glyph: char(0xe962), width: 1.28 }
        : missing(),
  rest: (beats: number) => (beats === 2 ? { glyph: char(0xe9f4), width: 0.19 } : missing()),
  first: 6.6,
  step: 3.2,
  width: 19,
} as const;

/** Oberstimme im Violinschlüssel auf der zweiten Linie */
const UPPER_BOOK: OldHand = {
  ...MENSURAL,
  clef: { glyph: char(0xe901), line: 1 },
  middleC: -2,
  top: -4.6,
  bottom: 5,
};
/** Unterstimme im C-Schlüssel auf der zweiten Linie */
const LOWER_BOOK: OldHand = {
  ...MENSURAL,
  clef: { glyph: char(0xe908), line: 1 },
  middleC: 2,
  top: -2.8,
  bottom: 6,
};

function oldPage(hand: OldHand, score: Score, voice: number, scale: number): EraPage {
  const x = (value: number) => value * scale;
  const y = (value: number) => (value - hand.top) * scale;
  const onStaff = (steps: number) => hand.lines - 1 - steps / 2;
  const symbol = (glyph: string, left: number, base: number, ref?: EventRef): SvgElement => ({
    kind: 'text',
    text: glyph,
    x: x(left),
    y: y(base),
    // Bei SMuFL-Schriften ist ein Geviert vier Linienabstände hoch.
    fontSize: 4 * scale,
    ...(ref ? { ref } : {}),
  });
  const elements: SvgElement[] = [
    symbol(hand.clef.glyph, CLEF_X, hand.lines - 1 - hand.clef.line),
    ...(hand.sign ? [symbol(hand.sign.glyph, hand.sign.x, (hand.lines - 1) / 2)] : []),
  ];
  const notes: EraNote[] = [];
  for (const { ref, event, from, to } of timed(score, voice)) {
    const left = hand.first + from * hand.step;
    if (event.kind === 'rest') {
      elements.push(symbol(hand.rest(to - from).glyph, left, (hand.lines - 1) / 2, ref));
      continue;
    }
    if (event.kind === 'chord') throw new RangeError('Je Blatt steht nur eine Stimme');
    const { glyph, width } = hand.note(to - from);
    const base = onStaff(hand.middleC + stepsAboveC(event.pitch));
    elements.push(symbol(glyph, left, base, ref));
    notes.push({ ref, x: x(left + width / 2), y: y(base), from, to });
  }
  return {
    width: x(hand.width),
    height: x(hand.bottom - hand.top),
    lines: Array.from({ length: hand.lines }, (_, line) => y(line)),
    elements,
    notes,
  };
}

// ---------------------------------------------------------------------------
// Barock und Klassik: mit dem Notensatz der App

const LAYOUT: LayoutOptions = { endBarline: 'final' };

function engraved(
  score: Score,
  scale: number,
  options: Pick<SvgOptions, 'extent'> = {},
  signs: (note: { readonly ref: EventRef; readonly x: number }) => readonly SvgElement[] = () => [],
): EraPage {
  const layout = layoutScore(score, LAYOUT);
  const scene = svgScene(layout, { ...options, scale });
  const times = timed(score, 0);
  const notes = layout.items.flatMap((item): EraNote[] => {
    if (item.kind !== 'glyph' || item.role !== 'notehead' || !item.ref) return [];
    const { ref } = item;
    const time = times.find((entry) => sameEntry(entry.ref, ref));
    if (!time) return [];
    const { x, y } = scene.toPixels(item.x + glyphMetrics(item.glyph).bBoxNE[0] / 2, item.y);
    return [{ ref, x, y, from: time.from, to: time.to }];
  });
  return {
    width: scene.width,
    height: scene.height,
    lines: [],
    elements: [...scene.elements, ...notes.flatMap(signs)],
    notes,
  };
}

const sameEntry = (a: EventRef, b: EventRef) => a.measure === b.measure && a.event === b.event;

/** Ziffern des Generalbasses; bisher braucht unser Modell nur die Sexte. */
const FIGURES: Readonly<
  Partial<Record<number, { readonly glyph: string; readonly width: number }>>
> = { 6: { glyph: char(0xea5b), width: 0.94 } };
/** Höhe der Ziffern über der obersten Linie */
const FIGURE_Y = -1.9;
const FIGURE_SCALE = 1.35;

/** Bezifferter Bass: Notiert sind nur die tiefsten Töne, eine Ziffer nennt den Abstand der Töne darüber. */
function figuredBass(score: Score, scale: number): EraPage {
  const figures = new Map<string, number>();
  const bass: Score = {
    staves: score.staves.map((staff) => ({
      ...staff,
      // Diese Basslinie liegt hoch; dafür diente der Tenorschlüssel.
      clef: 'tenor' as const,
      measures: staff.measures.map((bar, measure) => ({
        ...bar,
        voices: bar.voices.map(({ events }) => ({
          events: events.map((event, index): VoiceEvent => {
            if (event.kind !== 'chord') return event;
            const pitches = event.notes
              .map(({ pitch }) => pitch)
              .sort((a, b) => stepsAboveC(a) - stepsAboveC(b));
            const [low, high] = [pitches[0], pitches.at(-1)];
            if (!low || !high) throw new RangeError('Akkord ohne Töne');
            figures.set(
              `${String(measure)}:${String(index)}`,
              stepsAboveC(high) - stepsAboveC(low) + 1,
            );
            return {
              kind: 'note',
              pitch: low,
              duration: event.duration,
              tie: false,
            } satisfies Note;
          }),
        })),
      })),
    })),
  };
  return engraved(
    bass,
    scale,
    { extent: { top: FIGURE_Y - FIGURE_SCALE, bottom: 4.4 } },
    ({ ref, x }) => {
      const number = figures.get(`${String(ref.measure)}:${String(ref.event)}`);
      if (number === undefined) return [];
      const figure = FIGURES[number];
      if (!figure) throw new RangeError(`Ziffer ${String(number)} fehlt`);
      return [
        {
          kind: 'text',
          text: figure.glyph,
          x: x - (figure.width * FIGURE_SCALE * scale) / 2,
          // svgScene lässt oben und links einen Linienabstand Rand.
          y: (FIGURE_Y + 1 - (FIGURE_Y - FIGURE_SCALE)) * scale,
          fontSize: 4 * FIGURE_SCALE * scale,
          ref,
        },
      ];
    },
  );
}
