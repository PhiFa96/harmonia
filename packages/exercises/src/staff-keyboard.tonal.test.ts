import { Note } from 'tonal';
import { expect, it } from 'vitest';
import { formatPitch } from '@harmonia/theory';
import { createRng, expectedAnswer, generateNote } from './index.ts';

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
