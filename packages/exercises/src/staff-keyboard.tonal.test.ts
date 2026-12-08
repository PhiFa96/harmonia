import { Interval, Note } from 'tonal';
import { expect, it } from 'vitest';
import { formatPitch } from '@harmonia/theory';
import { createRng, expectedAnswer, generateKeyFind, generateNote } from './index.ts';

it('liest die Lösung der Auflösungsfrage unabhängig als MIDI-Ton der zweiten Note', () => {
  for (let seed = 1; seed <= 64; seed++) {
    const item = generateNote({ presentation: 'natural' }, createRng(seed));
    const event = item.score.staves[0]?.measures[0]?.voices[0]?.events[1];
    if (event?.kind !== 'note') throw new Error('Zweite Note fehlt');
    const [letter, alter] = expectedAnswer(item).split(':');
    if (!letter) throw new Error('Stammton der Lösung fehlt');
    expect(alter).toBe('0');
    expect(Note.midi(formatPitch(event.pitch))).toBe(
      Note.midi(`${letter}${String(event.pitch.octave)}`),
    );
  }
});

it('Tastenschritte: Ganztöne sind große Sekunden, Halbtöne kleine Sekunden oder chromatische Halbtöne, H–C liegt im Ausschnitt', () => {
  const seen = new Set<string>();
  for (let seed = 1; seed <= 400; seed++) {
    const item = generateKeyFind(
      { presentation: 'step', range: { minMidi: 60, maxMidi: 72 }, maxAccidentals: 0 },
      createRng(seed),
    );
    const [start, target] = (item.score.staves[0]?.measures[0]?.voices[0]?.events ?? []).map(
      (event) => {
        if (event.kind !== 'note') throw new Error('Note fehlt');
        return formatPitch(event.pitch);
      },
    );
    if (!start || !target) throw new Error('Tonpaar fehlt');
    const interval = Interval.distance(start, target);
    const semitones = Math.abs(Interval.semitones(interval));
    const kind = `${String(Math.abs(Interval.num(interval)))}${Interval.quality(interval)}`;
    if (semitones === 2) expect(kind).toBe('2M');
    else expect(['2m', '1A']).toContain(kind);
    expect(expectedAnswer(item)).toBe(`key:${String(Note.midi(target))}`);
    seen.add(`${start}-${target}`);
  }
  for (const pair of ['E4-F4', 'B4-C5', 'C5-B4', 'F4-Eb4', 'C5-Bb4', 'E4-F#4'])
    expect(seen, pair).toContain(pair);
});
