import type { AudioEngine } from '@harmonia/audio';
import { followPlan, parseScore } from '@harmonia/notation';
import type { Pitch } from '@harmonia/notation';
import { playPiece } from '../src/exercises/play-piece';

const score = parseScore('treble | 4/4 | C4/4 D4/4 E4/2 | F4/2 G4/2~ | G4/4 C5/2.');

function engine() {
  const calls: { pitch: string; when: number; duration: number }[] = [];
  const stop = jest.fn();
  const fake = {
    context: { currentTime: 10 },
    playPitch: (pitch: Pitch, options: { when: number; duration: number }) => {
      calls.push({
        pitch: `${pitch.letter}${String(pitch.octave)}`,
        when: options.when,
        duration: options.duration,
      });
      return { startTime: options.when, endTime: options.when + options.duration, stop };
    },
  } as unknown as AudioEngine;
  return { fake, calls, stop };
}

test('spielt nur die gewählten Takte und kürzt übergebundene Töne am Ende', () => {
  const { fake, calls, stop } = engine();
  const plan = followPlan(score, 60);
  const playback = playPiece(fake, score, plan, 60, { from: 1, to: 1 });
  expect(calls.map(({ pitch }) => pitch)).toEqual(['F4', 'G4']);
  expect(calls[0]?.when).toBeCloseTo(10.1);
  expect(calls[1]?.duration).toBeCloseTo(2);
  expect(playback.offset).toBe(4);
  expect(playback.endTime).toBeCloseTo(14.1);
  playback.stop();
  expect(stop).toHaveBeenCalledTimes(2);
});

test('das ganze Stück beginnt ohne Versatz und behält alle Töne', () => {
  const { fake, calls } = engine();
  const plan = followPlan(score, 120);
  expect(playPiece(fake, score, plan, 120, { from: 0, to: 2 }).offset).toBe(0);
  expect(calls.map(({ pitch }) => pitch)).toEqual(['C4', 'D4', 'E4', 'F4', 'G4', 'C5']);
});
