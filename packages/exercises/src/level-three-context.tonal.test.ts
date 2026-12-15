// M5 N-D3: Stufe-3-Anwendungsquellen gegen tonal und eigene Tabellen (ADR 0004: tonal nur im Test).
import { Chord, Interval, Key, Note, Scale } from 'tonal';
import { describe, expect, it } from 'vitest';
import { createRng } from '@harmonia/theory';
import type { Pitch } from '@harmonia/theory';
import { eventPitches } from '@harmonia/notation';
import { contextAnswer, generateContext } from './context.ts';
import type { ContextItem, ContextParams } from './context.ts';
import { evaluateExercise } from './evaluate.ts';
import {
  contextChoiceLabel,
  contextExplanation,
  contextHint,
  contextNotationDescription,
  contextPrompt,
  contextSourceText,
} from './context-text.ts';
import { LEVEL_THREE_CONTEXT_TOPICS } from './level-three-context.ts';

const SEEDS = 64;
const LOCALES = ['de', 'en-US', 'en-GB'] as const;
/** tonal-Schreibweise eines Engine-Tons (Kreuz #, B b). */
const tonalName = (p: Pitch, octave = true) =>
  `${p.letter}${p.alter > 0 ? '#'.repeat(p.alter) : 'b'.repeat(-p.alter)}${octave ? String(p.octave) : ''}`;
function scoreBars(item: ContextItem): Pitch[][] {
  if (item.source.kind !== 'score') throw new Error('Notenbild fehlt');
  return (
    item.source.score.staves[0]?.measures.map(
      (m) => m.voices[0]?.events.flatMap(eventPitches) ?? [],
    ) ?? []
  );
}
function items(
  topic: (typeof LEVEL_THREE_CONTEXT_TOPICS)[number],
  params: Partial<ContextParams> = {},
) {
  return Array.from({ length: SEEDS }, (_, seed) =>
    generateContext({ topics: [topic], ...params }, createRng(seed * 31 + 7)),
  );
}

describe('Stufe-3-Anwendungsquellen gegen ein unabhängiges Orakel', () => {
  it('mode-identify: tonal bestimmt denselben Modus aus den gedruckten Tönen', () => {
    const seen = new Set<string>();
    for (const item of items('mode-identify')) {
      const pitches = scoreBars(item).flat();
      const tonic = tonalName(pitches[0] ?? { letter: 'C', alter: 0, octave: 4 }, false);
      const printed = pitches.slice(0, 7).map((p) => tonalName(p, false));
      const matches = ['ionian', 'dorian', 'mixolydian', 'aeolian'].filter(
        (mode) => Scale.get(`${tonic} ${mode}`).notes.join(' ') === printed.join(' '),
      );
      expect(matches).toHaveLength(1);
      expect(contextAnswer(item)).toBe(`mode:${matches[0] ?? ''}`);
      seen.add(contextAnswer(item));
    }
    expect(seen.size).toBe(4);
  });

  it('mode-identify: Lektion 1 fragt nur Ionisch/Äolisch und bietet nur eingeführte Modi an', () => {
    for (const item of items('mode-identify', { scaleModes: ['ionian', 'aeolian'] })) {
      expect(['mode:ionian', 'mode:aeolian']).toContain(contextAnswer(item));
      expect([...item.choices].sort()).toEqual(['mode:aeolian', 'mode:ionian']);
    }
    for (const item of items('mode-identify', { scaleModes: ['dorian', 'mixolydian'] })) {
      expect(['mode:dorian', 'mode:mixolydian']).toContain(contextAnswer(item));
      expect(item.choices).toHaveLength(4);
    }
  });

  it('common-chord: genau eine Option ist in beiden Tonarten leitereigen (tonal)', () => {
    for (const item of items('common-chord')) {
      if (item.source.kind !== 'key' || !item.source.direction) throw new Error('Tonarten fehlen');
      const first = Note.pitchClass(tonalName({ ...item.source.key.tonic, octave: 4 }, false));
      const second = Note.transpose(first, item.source.direction === 1 ? '5P' : '-5P');
      const triads = (tonic: string) =>
        new Set(Key.majorKey(tonic).triads.map((t) => Chord.get(t).notes.join(' ')));
      const a = triads(first),
        b = triads(Note.pitchClass(second));
      const inBoth = item.choices.filter((id) => {
        const [, root = '', type = ''] = id.split(':');
        const symbol = `${root}${type === 'minor' ? 'm' : type === 'diminished' ? 'dim' : ''}`;
        const notes = Chord.get(symbol).notes.join(' ');
        return a.has(notes) && b.has(notes);
      });
      expect(inBoth).toEqual([contextAnswer(item)]);
    }
  });

  it('leading-tone-target: der einzige leiterfremde Ton steigt eine kleine Sekunde zum Antwortton', () => {
    const cMajor = new Set(Scale.get('C major').notes);
    for (const item of items('leading-tone-target')) {
      const pitches = scoreBars(item).flat();
      const foreign = pitches.filter((p) => !cMajor.has(tonalName(p, false)));
      expect(foreign).toHaveLength(1);
      const index = pitches.findIndex((p) => !cMajor.has(tonalName(p, false)));
      const altered = pitches[index],
        target = pitches[index + 1];
      if (!altered || !target) throw new Error('Auflösung fehlt');
      expect(Interval.distance(tonalName(altered), tonalName(target))).toBe('2m');
      expect(contextAnswer(item)).toBe(`note:${tonalName(target, false)}`);
    }
  });

  it('motif-relation: Wiederholung, Verschiebung und Veränderung nach eigener Stammtontabelle', () => {
    const letters = 'CDEFGAB';
    const step = (p: Pitch) => p.octave * 7 + letters.indexOf(p.letter);
    const seen = new Set<string>();
    for (const item of items('motif-relation')) {
      const [first = [], second = []] = scoreBars(item);
      const same = first.every((p, i) => tonalName(p) === tonalName(second[i] ?? p) && second[i]);
      const contour = (bar: Pitch[]) => bar.slice(1).map((p, i) => step(p) - step(bar[i] ?? p));
      const expected = same
        ? 'motif:repetition'
        : contour(first).join() === contour(second).join()
          ? 'motif:shift'
          : 'motif:variation';
      expect(contextAnswer(item)).toBe(expected);
      seen.add(expected);
    }
    expect(seen.size).toBe(3);
  });

  it('period-ending: Schluss auf C gilt als geschlossen, sonst offen', () => {
    const seen = new Set<string>();
    for (const item of items('period-ending')) {
      const endings = scoreBars(item).map((bar) => bar.at(-1));
      expect(endings).toHaveLength(2);
      const state = (p: Pitch | undefined) =>
        p && tonalName(p, false) === 'C' ? 'closed' : 'open';
      const expected = `period:${state(endings[0])}-${state(endings[1])}`;
      expect(contextAnswer(item)).toBe(expected);
      seen.add(expected);
    }
    expect(seen.size).toBe(4);
  });

  it('edition-evidence: jede Dossierart führt zu ihrer festen Einordnung', () => {
    const table = {
      bracketed: 'edition:editorial',
      reported: 'edition:source-reading',
      unreported: 'edition:unresolved',
      corrected: 'edition:later-layer',
    } as const;
    for (const item of items('edition-evidence')) {
      if (item.source.kind !== 'edition') throw new Error('Dossier fehlt');
      expect(contextAnswer(item)).toBe(table[item.source.finding]);
    }
  });

  it('lead-sheet-symbol: tonal erkennt denselben Vierklang', () => {
    const suffix = { major7: 'maj7', dominant7: '7', minor7: 'm7', halfDiminished7: 'm7b5' };
    for (const item of items('lead-sheet-symbol')) {
      const notes = scoreBars(item)
        .flat()
        .map((p) => tonalName(p, false));
      const [, root = '', type = ''] = contextAnswer(item).split(':');
      expect(Chord.detect(notes)).toContain(`${root}${suffix[type as keyof typeof suffix]}`);
    }
  });

  it.each(LEVEL_THREE_CONTEXT_TOPICS)(
    '%s: genau eine Option ist richtig, Texte rendern in drei Sprachen',
    (topic) => {
      for (const item of items(topic)) {
        const answer = contextAnswer(item);
        expect(item.choices).toContain(answer);
        expect(new Set(item.choices).size).toBe(item.choices.length);
        // Gegenprobe: jede andere Option wird als falsch gewertet.
        for (const choice of item.choices)
          expect(evaluateExercise(item, choice).correct).toBe(choice === answer);
        for (const locale of LOCALES) {
          const labels = item.choices.map((c) => contextChoiceLabel(item, c, locale));
          expect(new Set(labels).size).toBe(labels.length);
          for (const text of [
            contextPrompt(item, locale),
            contextSourceText(item, locale),
            contextHint(item, 1, locale),
            contextHint(item, 2, locale),
            contextExplanation(item, locale),
            contextNotationDescription(item, locale),
            ...labels,
          ]) {
            expect(text.length).toBeGreaterThan(0);
            expect(text).not.toMatch(/\{\{|\$t\(|undefined|NaN|exercise\.|unknown|Unbekannt/i);
          }
        }
      }
    },
  );
});
