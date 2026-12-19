// M5 Nacharbeit nach dem Erstdurchgang der Stufen 3–4: neue Anwendungsquellen gegen tonal und
// eigene Tabellen (ADR 0004: tonal nur im Test).
import { Chord, Key, Note } from 'tonal';
import { describe, expect, it } from 'vitest';
import { createRng } from '@harmonia/theory';
import type { Pitch } from '@harmonia/theory';
import { eventPitches } from '@harmonia/notation';
import type { VoiceEvent } from '@harmonia/notation';
import { contextAnswer, generateContext } from './context.ts';
import type { ContextItem } from './context.ts';
import { evaluateExercise } from './evaluate.ts';
import {
  contextChoiceLabel,
  contextExplanation,
  contextHint,
  contextNotationDescription,
  contextPrompt,
  contextSourceText,
} from './context-text.ts';
import { REWORK_CONTEXT_TOPICS } from './rework-context.ts';
import type { ReworkContextTopic } from './rework-context.ts';

const SEEDS = 64;
const LOCALES = ['de', 'en-US', 'en-GB'] as const;
const tonalName = (p: Pick<Pitch, 'letter' | 'alter'> & { octave?: number }, octave = true) =>
  `${p.letter}${p.alter > 0 ? '#'.repeat(p.alter) : 'b'.repeat(-p.alter)}${octave && p.octave !== undefined ? String(p.octave) : ''}`;
const samePc = (a: string, b: string) =>
  Note.get(a).letter === Note.get(b).letter && Note.chroma(a) === Note.chroma(b);

function items(topic: ReworkContextTopic) {
  return Array.from({ length: SEEDS }, (_, seed) =>
    generateContext({ topics: [topic] }, createRng(seed * 31 + 7)),
  );
}
function score(item: ContextItem) {
  if (item.source.kind !== 'score') throw new Error('Notenbild fehlt');
  return item.source.score;
}
function progression(item: ContextItem) {
  if (item.source.kind !== 'progression') throw new Error('Akkordfolge fehlt');
  return item.source;
}
/** Eigene Tabelle der Notenwerte in Vierteln, unabhängig von der Engine. */
const QUARTERS: Readonly<Record<string, number>> = { whole: 4, half: 2, quarter: 1, eighth: 0.5 };
const duration = (e: VoiceEvent) =>
  (QUARTERS[e.duration.value] ?? Number.NaN) * (e.duration.dots ? 1.5 : 1);
/** Einsätze einer Zeile mit zusammengefassten Haltebögen. */
function tones(item: ContextItem, staff = 0) {
  const out: { at: number; length: number; pitch: Pitch; tie: boolean }[] = [];
  let at = 0;
  for (const measure of score(item).staves[staff]?.measures ?? [])
    for (const e of measure.voices[0]?.events ?? []) {
      const d = duration(e);
      if (e.kind === 'note') {
        const last = out.at(-1);
        if (last?.tie) {
          last.length += d;
          last.tie = e.tie;
        } else out.push({ at, length: d, pitch: e.pitch, tie: e.tie });
      }
      at += d;
    }
  return out;
}
const TONAL_TYPE: Readonly<Record<string, string>> = {
  m7: 'minor7',
  '7': 'dominant7',
  maj7: 'major7',
};
const symbolOf = (tonalChord: string) => {
  const c = Chord.get(tonalChord);
  return `symbol:${c.tonic ?? ''}:${TONAL_TYPE[c.aliases[0] ?? ''] ?? c.type}`;
};

describe('Anwendungsquellen der Nacharbeit gegen ein unabhängiges Orakel', () => {
  it('diatonic-seventh: Stufe des Vierklangs nach tonals Akkordliste der Durtonart', () => {
    const seen = new Set<string>();
    for (const item of items('diatonic-seventh')) {
      if (item.source.kind !== 'score' || !item.source.key) throw new Error('Tonart fehlt');
      const names = score(item).staves[0]?.measures[0]?.voices[0]?.events.flatMap((e) =>
        eventPitches(e).map((p) => tonalName(p, false)),
      );
      const chords = Key.majorKey(tonalName(item.source.key.tonic, false)).chords;
      const detected = Chord.detect(names ?? []);
      const index = chords.findIndex(
        (c) => detected.includes(c) || detected.includes(c.replace('m7b5', 'm7b5')),
      );
      expect(index).toBeGreaterThanOrEqual(0);
      expect(contextAnswer(item)).toBe(`roman:${String(index + 1)}`);
      seen.add(contextAnswer(item));
    }
    expect(seen.size).toBe(7);
  });

  it('instrument-family: eigene Tabelle der Klangerzeugung', () => {
    const table: Record<string, string> = {
      'metal-flute': 'woodwinds',
      saxophone: 'woodwinds',
      horn: 'brass',
      xylophone: 'percussion',
      'double-bass-pizzicato': 'strings',
      timpani: 'percussion',
    };
    for (const item of items('instrument-family')) {
      if (item.source.kind !== 'instrument') throw new Error('Instrument fehlt');
      expect(contextAnswer(item)).toBe(`family:${table[item.source.instrument] ?? ''}`);
    }
  });

  it('two-five-one: fehlender Akkord aus tonals Stufen II, V und I', () => {
    for (const item of items('two-five-one')) {
      const p = progression(item);
      const chords = Key.majorKey(tonalName(p.key.tonic, false)).chords;
      const expected = [chords[1], chords[4], chords[0]].map((c) => symbolOf(c ?? ''));
      expect(contextAnswer(item)).toBe(expected[p.missing ?? -1]);
    }
  });

  it('guide-tone: Terz von II bleibt als Septime von V, Septime von II fällt zur Terz von V', () => {
    for (const item of items('guide-tone')) {
      const p = progression(item);
      const chords = Key.majorKey(tonalName(p.key.tonic, false)).chords;
      const ii = Chord.get(chords[1] ?? '').notes,
        v = Chord.get(chords[4] ?? '').notes;
      const answer = contextAnswer(item).slice('note:'.length);
      if (p.ask === 'held') {
        expect(samePc(ii[1] ?? '', v[3] ?? '')).toBe(true);
        expect(samePc(answer, ii[1] ?? '')).toBe(true);
      } else {
        const resolved = Note.transpose(ii[3] ?? '', '-2m');
        expect(samePc(resolved, v[1] ?? '')).toBe(true);
        expect(samePc(answer, resolved)).toBe(true);
      }
    }
  });

  it('system-note: Ton im oberen System mit derselben Einsatzzeit (eigene Wertetabelle)', () => {
    for (const item of items('system-note')) {
      if (item.source.kind !== 'score') throw new Error('Notenbild fehlt');
      const lower = tones(item, 1),
        upper = tones(item, 0);
      const target = lower[item.source.target ?? -1];
      if (!target) throw new Error('Zielton fehlt');
      const partner = upper.filter((t) => t.at === target.at);
      expect(partner).toHaveLength(1);
      expect(contextAnswer(item)).toBe(`pitch:${tonalName(partner[0]?.pitch ?? target.pitch)}`);
    }
  });

  it('syncopation-stress: gehaltener Ton nach dem Schlag über Zählzeit 3 oder den Taktstrich', () => {
    const seen = new Set<string>();
    for (const item of items('syncopation-stress')) {
      const held = tones(item).filter((t) => t.at % 1 !== 0 && t.length > 0.5);
      const expected = held[0]
        ? held[0].at % 4 < 2 && held[0].at + held[0].length > Math.floor(held[0].at / 4) * 4 + 2
          ? 'beat3'
          : 'barline'
        : 'none';
      expect(contextAnswer(item)).toBe(`stress:${expected}`);
      seen.add(expected);
    }
    expect(seen.size).toBe(3);
  });

  it('hemiola: drei Halbe über zwei 3/4-Takte sind 2+2+2, sonst 3+3', () => {
    for (const item of items('hemiola')) {
      const t = tones(item);
      const hemiola = t.length === 3 && t.every((x, i) => x.at === 2 * i && x.length === 2);
      expect(t.reduce((s, x) => Math.max(s, x.at + x.length), 0)).toBe(6);
      expect(contextAnswer(item)).toBe(hemiola ? 'grouping:2+2+2' : 'grouping:3+3');
    }
  });

  it('chord-doubling: tonal bestimmt den Dreiklang, gezählt wird der doppelte Ton', () => {
    const roles = ['root', 'third', 'fifth'];
    const seen = new Set<string>();
    for (const item of items('chord-doubling')) {
      seen.add(contextAnswer(item));
      const pitches = score(item).staves.flatMap((s) =>
        s.measures.flatMap((m) => m.voices.flatMap((v) => v.events.flatMap(eventPitches))),
      );
      expect(pitches).toHaveLength(4);
      // tonal liest den ersten Ton als Bass: deshalb nach Tonhöhe sortieren.
      const names = [...pitches]
        .sort((a, b) => (Note.midi(tonalName(a)) ?? 0) - (Note.midi(tonalName(b)) ?? 0))
        .map((p) => tonalName(p, false));
      const triad = Chord.detect(names).find(
        (c) => !c.includes('/') && ['M', 'm'].includes(Chord.get(c).aliases[0] ?? ''),
      );
      expect(triad).toBeDefined();
      const notes = Chord.get(triad ?? '').notes;
      const counts = notes.map((n) => names.filter((x) => samePc(x, n)).length);
      expect(counts.filter((c) => c === 2)).toHaveLength(1);
      expect(contextAnswer(item)).toBe(`role:${roles[counts.indexOf(2)] ?? ''}`);
    }
    expect(seen.size).toBe(3);
  });

  it('voice-range: genau eine Stimme außerhalb der eigenen Umfangstabelle', () => {
    const table: Record<string, [string, string]> = {
      soprano: ['C4', 'G5'],
      alto: ['G3', 'D5'],
      tenor: ['C3', 'G4'],
      bass: ['E2', 'C4'],
    };
    const seen = new Set<string>();
    for (const item of items('voice-range')) {
      seen.add(contextAnswer(item));
      const s = score(item);
      const chord = (staff: number) =>
        (s.staves[staff]?.measures[0]?.voices[0]?.events.flatMap(eventPitches) ?? [])
          .map((p) => Note.midi(tonalName(p)) ?? 0)
          .sort((a, b) => a - b);
      const [alto, soprano] = chord(0),
        [bass, tenor] = chord(1);
      const voices: Record<string, number | undefined> = { soprano, alto, tenor, bass };
      const outside = Object.entries(table).filter(([voice, [low, high]]) => {
        const m = voices[voice] ?? 0;
        return m < (Note.midi(low) ?? 0) || m > (Note.midi(high) ?? 0);
      });
      expect(outside).toHaveLength(1);
      expect(contextAnswer(item)).toBe(`voice:${outside[0]?.[0] ?? ''}`);
    }
    expect(seen.size).toBe(4);
  });

  it('modulation-confirm: Schlussakkord nach V⁷ ist die Ausgangstonika (Ausweichung) oder nicht', () => {
    for (const item of items('modulation-confirm')) {
      const p = progression(item);
      const last = p.chords.at(-1),
        before = p.chords.at(-2);
      if (!last || !before) throw new Error('Schluss fehlt');
      expect(Note.transpose(tonalName(before.root, false), '4P')).toSatisfy((n: string) =>
        samePc(n, tonalName(last.root, false)),
      );
      const home = samePc(tonalName(last.root, false), tonalName(p.key.tonic, false));
      expect(contextAnswer(item)).toBe(home ? 'tonal:tonicization' : 'tonal:modulation');
    }
  });

  it.each(REWORK_CONTEXT_TOPICS)(
    '%s: genau eine Option ist richtig, Texte rendern in drei Sprachen',
    (topic) => {
      for (const item of items(topic)) {
        const answer = contextAnswer(item);
        expect(item.choices).toContain(answer);
        expect(new Set(item.choices).size).toBe(item.choices.length);
        expect(item.choices.length).toBeGreaterThanOrEqual(2);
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
              [
                contextPrompt(item, locale),
                contextHint(item, 2, locale),
                contextExplanation(item, locale),
              ].join(' '),
            ).not.toMatch(/half step|leading tone|\bmeasures?\b/u);
        }
      }
    },
  );
});
