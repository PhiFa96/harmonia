// M5 N-D4: Stufe-4-Anwendungsquellen gegen tonal und eigene Tabellen (ADR 0004: tonal nur im Test).
import { Chord, Interval, Key, Note } from 'tonal';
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
import { LEVEL_FOUR_CONTEXT_TOPICS } from './level-four-context.ts';

const SEEDS = 64;
const LOCALES = ['de', 'en-US', 'en-GB'] as const;
/** tonal-Schreibweise eines Engine-Tons (Kreuz #, B b). */
const tonalName = (p: Pick<Pitch, 'letter' | 'alter'> & { octave?: number }, octave = true) =>
  `${p.letter}${p.alter > 0 ? '#'.repeat(p.alter) : 'b'.repeat(-p.alter)}${octave && p.octave !== undefined ? String(p.octave) : ''}`;
function events(item: ContextItem) {
  if (item.source.kind !== 'score') throw new Error('Notenbild fehlt');
  return item.source.score.staves[0]?.measures.flatMap((m) => m.voices) ?? [];
}
function chordsOf(item: ContextItem): Pitch[][] {
  return events(item).flatMap((voice) => voice.events.map((e) => eventPitches(e)));
}
function items(
  topic: (typeof LEVEL_FOUR_CONTEXT_TOPICS)[number],
  params: Partial<ContextParams> = {},
) {
  return Array.from({ length: SEEDS }, (_, seed) =>
    generateContext({ topics: [topic], ...params }, createRng(seed * 31 + 7)),
  );
}
/** Eigene Tabelle der Notenwerte in Vierteln, unabhängig von der Engine. */
const QUARTERS: Readonly<Record<string, number>> = { half: 2, quarter: 1, eighth: 0.5 };
function starts(voiceIndex: number, item: ContextItem): { at: number; pitch: Pitch }[] {
  const voice = events(item)[voiceIndex];
  let at = 0;
  return (voice?.events ?? []).map((e) => {
    const value = (QUARTERS[e.duration.value] ?? 0) * (e.duration.dots ? 1.5 : 1);
    const entry = { at, pitch: eventPitches(e)[0] ?? { letter: 'C', alter: 0, octave: 0 } };
    at += value;
    return entry;
  });
}

describe('Stufe-4-Anwendungsquellen gegen ein unabhängiges Orakel', () => {
  it('simultaneous-note: der Oberstimmenton mit derselben Einsatzzeit (eigene Wertetabelle)', () => {
    for (const item of items('simultaneous-note')) {
      if (item.source.kind !== 'score') throw new Error('Notenbild fehlt');
      const lower = starts(1, item),
        upper = starts(0, item);
      const target = lower[item.source.target ?? -1];
      if (!target) throw new Error('Zielton fehlt');
      const partner = upper.filter((entry) => entry.at === target.at);
      expect(partner).toHaveLength(1);
      expect(contextAnswer(item)).toBe(`pitch:${tonalName(partner[0]?.pitch ?? target.pitch)}`);
      // Die beiden Stimmen kreuzen sich nicht: jeder Oberstimmenton liegt über jedem der Unterstimme.
      const lowest = Math.min(...upper.map((e) => Note.midi(tonalName(e.pitch)) ?? 0));
      const highest = Math.max(...lower.map((e) => Note.midi(tonalName(e.pitch)) ?? 0));
      expect(lowest).toBeGreaterThan(highest);
    }
  });

  it('chord-extension: tonal misst den Zusatzton vom Grundton aus', () => {
    const table: Record<string, string> = {
      '9M': 'extension:9',
      '9m': 'extension:b9',
      '9A': 'extension:#9',
      '5d': 'extension:b5',
    };
    const seen = new Set<string>();
    for (const item of items('chord-extension')) {
      const pitches = chordsOf(item)[0] ?? [];
      const [root, ...rest] = pitches.map((p) => tonalName(p));
      const distances = rest.map((n) => Interval.distance(root ?? '', n));
      const extra = distances.filter((d) => !['3M', '5P', '7m'].includes(d));
      expect(distances).toContain('3M');
      expect(distances).toContain('7m');
      expect(extra).toHaveLength(1);
      expect(contextAnswer(item)).toBe(table[extra[0] ?? '']);
      seen.add(contextAnswer(item));
    }
    expect(seen.size).toBe(4);
  });

  it('secondary-dominant: der mittlere Akkord ist tonals Zwischendominante der Antwortstufe', () => {
    const seen = new Set<string>();
    for (const item of items('secondary-dominant')) {
      const [tonic = [], middle = [], target = []] = chordsOf(item).map((c) =>
        c.map((p) => tonalName(p, false)),
      );
      // Grundstellung: der tiefste Ton des Anfangsakkords ist die Tonika; tonal bestätigt Dur.
      expect(Chord.detect(tonic)).toContain(`${tonic[0] ?? ''}M`);
      const key = Key.majorKey(tonic[0] ?? '');
      const degree = Number(contextAnswer(item).split(':')[1]);
      expect(Chord.detect(middle)).toContain(key.secondaryDominants[degree - 1]);
      expect(Chord.get(key.triads[degree - 1] ?? '').notes).toEqual(target);
      seen.add(contextAnswer(item));
    }
    expect(seen.size).toBe(5);
  });

  it('common-tone: tonal findet genau einen gemeinsamen Tonnamen', () => {
    for (const item of items('common-tone')) {
      const [first = [], second = []] = chordsOf(item).map((c) =>
        c.map((p) => Note.pitchClass(tonalName(p))),
      );
      const common = first.filter((n) => second.includes(n));
      expect(common).toHaveLength(1);
      expect(contextAnswer(item)).toBe(`note:${common[0] ?? ''}`);
    }
  });

  it('sonata-key-plan: Dur führt zur Dominante, Moll zur Durparallele (tonal)', () => {
    const seen = new Set<string>();
    for (const item of items('sonata-key-plan')) {
      if (item.source.kind !== 'key') throw new Error('Tonart fehlt');
      const tonic = tonalName(item.source.key.tonic, false);
      const expected =
        item.source.key.mode === 'major'
          ? `key:major:${Note.transpose(tonic, '5P')}`
          : `key:major:${Key.minorKey(tonic).relativeMajor}`;
      expect(contextAnswer(item)).toBe(expected);
      seen.add(item.source.key.mode);
    }
    expect(seen.size).toBe(2);
  });

  it('sonata-section: Formteil aus Material und Tonarten nach eigener Regel', () => {
    const seen = new Set<string>();
    for (const item of items('sonata-section')) {
      if (item.source.kind !== 'sonata') throw new Error('Abschnitt fehlt');
      const name = (k: { tonic: Pick<Pitch, 'letter' | 'alter'>; mode: string }) =>
        `${tonalName(k.tonic, false)} ${k.mode}`;
      const home = name(item.source.key);
      const keys = item.source.keys.map(name);
      const secondary =
        item.source.key.mode === 'major'
          ? `${Note.transpose(tonalName(item.source.key.tonic, false), '5P')} major`
          : `${Key.minorKey(tonalName(item.source.key.tonic, false)).relativeMajor} major`;
      const expected =
        item.source.material === 'motifs'
          ? 'section:development'
          : keys[1] === home
            ? 'section:recapitulation'
            : keys[1] === secondary
              ? 'section:exposition'
              : 'invalid';
      expect(keys[0] === home || item.source.material === 'motifs').toBe(true);
      expect(contextAnswer(item)).toBe(expected);
      seen.add(expected);
    }
    expect(seen.size).toBe(3);
    for (const item of items('sonata-section', { sections: ['recapitulation'] }))
      expect(contextAnswer(item)).toBe('section:recapitulation');
  });

  it('partial-interval: Teiltöne der Obertonreihe über C2, Abstand von tonal gemessen', () => {
    const series = ['', 'C2', 'C3', 'G3', 'C4'];
    for (const item of items('partial-interval')) {
      if (item.source.kind !== 'partials') throw new Error('Teiltöne fehlen');
      const distance = Interval.distance(
        series[item.source.lower] ?? '',
        series[item.source.upper] ?? '',
      );
      const name = `${distance.slice(-1)}${distance.slice(0, -1)}`;
      expect(contextAnswer(item)).toBe(`interval:${name}`);
    }
  });

  it('tuning-frequency: rein 3:2, gleichstufig über tonals Frequenzen von A4 und E5', () => {
    const equalFifth = (Note.freq('E5') ?? 0) / (Note.freq('A4') ?? 1);
    for (const item of items('tuning-frequency')) {
      if (item.source.kind !== 'frequency') throw new Error('Frequenz fehlt');
      const value =
        item.source.tuning === 'pure' ? item.source.base * 1.5 : item.source.base * equalFifth;
      expect(contextAnswer(item)).toBe(`hz:${String(Math.round(value * 10))}`);
      // Rein und gleichstufig sind auch nach dem Runden verschiedene Optionen.
      expect(new Set(item.choices).size).toBe(4);
    }
  });

  it('simultaneous-note: die Notenbeschreibung nennt Ober- und Unterstimme', () => {
    const [item] = items('simultaneous-note');
    if (!item) throw new Error('Aufgabe fehlt');
    expect(contextNotationDescription(item, 'de')).toMatch(/Oberstimme, .*Unterstimme, /u);
    expect(contextNotationDescription(item, 'en-US')).toMatch(/Upper voice, .*Lower voice, /u);
  });

  it.each(LEVEL_FOUR_CONTEXT_TOPICS)(
    '%s: genau eine Option ist richtig, Texte rendern in drei Sprachen',
    (topic) => {
      for (const item of items(topic)) {
        const answer = contextAnswer(item);
        expect(item.choices).toContain(answer);
        expect(new Set(item.choices).size).toBe(item.choices.length);
        expect(item.choices.length).toBeGreaterThanOrEqual(3);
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
            expect(text).not.toMatch(/\{\{|\$t\(|undefined|NaN|exercise\.|[Uu]nknown|Unbekannt/u);
          }
          if (locale === 'en-GB')
            expect(
              [contextHint(item, 2, locale), contextExplanation(item, locale)].join(' '),
            ).not.toMatch(/half step|leading tone|[Ii]dealized/u);
        }
      }
    },
  );
});
