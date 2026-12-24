import { parsePitch } from '@harmonia/theory';
import { describe, expect, it } from 'vitest';

import { CHIMES } from './chime.ts';
import { createAudioEngine } from './engine.ts';
import { needsKeys } from './keys.ts';
import { connectRoom, ROOM_LEVEL, roomImpulse } from './room.ts';
import { createSampler, onsetOffset, toneCutoff } from './sampler.ts';
import {
  FakeBuffer,
  FakeContext,
  FakeGain,
  FakeParam,
  FakeTimers,
} from './testing/fake-context.ts';
import type { Instrument } from './voice.ts';

/** Attrappe mit Faltung und Filter, wie sie Browser und native Bibliothek anbieten. */
class FullContext extends FakeContext {
  readonly convolvers: (FakeGain & { normalize: boolean; buffer: unknown })[] = [];
  readonly filters: (FakeGain & { type: string; frequency: FakeParam })[] = [];
  createConvolver() {
    const node = Object.assign(new FakeGain(), { normalize: true, buffer: null });
    this.convolvers.push(node);
    return node;
  }
  createBiquadFilter() {
    const node = Object.assign(new FakeGain(), {
      type: 'lowpass' as const,
      frequency: new FakeParam(),
      Q: new FakeParam(),
    });
    this.filters.push(node);
    return node;
  }
  createBuffer(channels: number, length: number, sampleRate: number) {
    const data = Array.from({ length: channels }, () => new Float32Array(length));
    return {
      numberOfChannels: channels,
      length,
      sampleRate,
      duration: length / sampleRate,
      getChannelData: (channel: number) => data[channel] ?? new Float32Array(0),
    };
  }
}

const energy = (data: Float32Array) => data.reduce((sum, x) => sum + x * x, 0);

describe('Raum', () => {
  it('hat je Seite Energie 1, unterscheidet links und rechts und klingt sauber aus', () => {
    const left = roomImpulse(48000, -1);
    const right = roomImpulse(48000, 1);
    expect(energy(left)).toBeCloseTo(1, 4);
    expect(energy(right)).toBeCloseTo(1, 4);
    expect(left).not.toEqual(right);
    expect(roomImpulse(48000, -1)).toEqual(left);
    // Nach 0,5 s bleiben höchstens −40 dB, damit Pausen Pausen bleiben
    expect(energy(left.slice(24000))).toBeLessThan(1e-4);
    expect(Math.abs(left[left.length - 1] ?? 1)).toBeLessThan(1e-4);
  });

  it('lässt den direkten Klang unverändert und mischt den Raum leise dazu', () => {
    const ctx = new FullContext();
    const output = new FakeGain();
    connectRoom(ctx, output);
    const input = ctx.gains[0];
    expect(input?.connections).toContain(output);
    const send = ctx.gains.find((node) => node !== input);
    expect(send?.gain.value).toBe(ROOM_LEVEL);
    expect(ctx.convolvers[0]?.normalize).toBe(false);
    expect(ctx.convolvers[0]?.connections).toEqual([output]);
  });

  it('entfällt ohne Faltung', () => {
    const output = new FakeGain();
    expect(connectRoom(new FakeContext(), output)).toBe(output);
  });
});

describe('Instrumente der Engine', () => {
  const recorder = () => {
    const calls: { hz: number; output: unknown }[] = [];
    const instrument: Instrument = {
      play: (ctx, output, hz, when, duration) => {
        calls.push({ hz, output });
        return {
          source: ctx.createOscillator(),
          envelope: ctx.createGain(),
          end: when + duration,
        };
      },
    };
    return { calls, instrument };
  };

  it('spielt `keys` auf der Klaviatur, alles andere auf dem gewählten Instrument', () => {
    const piano = recorder();
    const strings = recorder();
    const engine = createAudioEngine(new FakeContext(), {
      timers: new FakeTimers(),
      instrument: strings.instrument,
    });
    engine.playPitch(parsePitch('A4'), { keys: true });
    expect(strings.calls).toHaveLength(1);
    engine.setKeys(piano.instrument);
    engine.playPitch(parsePitch('A4'), { keys: true });
    engine.playPitch(parsePitch('A4'));
    expect(piano.calls).toHaveLength(1);
    expect(strings.calls).toHaveLength(2);
  });

  it('hält das Metronom trocken und unterscheidet die Eins', () => {
    const click = recorder();
    const notes = recorder();
    const engine = createAudioEngine(new FullContext(), {
      timers: new FakeTimers(),
      instrument: notes.instrument,
      click: click.instrument,
      room: true,
    });
    engine.playClick(true);
    engine.playClick(false);
    engine.playPitch(parsePitch('A4'));
    expect(click.calls[0]?.hz).toBeGreaterThan(click.calls[1]?.hz ?? Infinity);
    expect(click.calls[0]?.output).not.toBe(notes.calls[0]?.output);
  });

  it('stimmt Klangzeichen auf den Kammerton und stoppt sie einzeln', () => {
    const ctx = new FakeContext();
    const engine = createAudioEngine(ctx, { timers: new FakeTimers(), referenceHz: 442 });
    const playback = engine.playChime('correct');
    expect(ctx.oscillators).toHaveLength(CHIMES.correct.length * 2);
    expect(ctx.oscillators[0]?.frequency.events[0]?.value).toBeCloseTo(442 * 2 ** (10 / 12), 6);
    playback.stop();
    expect(ctx.oscillators.every((osc) => osc.stopTimes.length > 1)).toBe(true);
  });
});

describe('Klangfarbe und Einsatz', () => {
  it('gleicht die Lautheit eines Instruments über den Faktor an', () => {
    const ctx = new FakeContext();
    const buffer = new FakeBuffer(new Float32Array(96000).fill(0.5));
    createSampler([{ midi: 69, cents: 0, buffer }], { gain: 1.5 }).play(
      ctx,
      ctx.destination,
      440,
      0,
      1,
      0.4,
    );
    expect(Math.max(...(ctx.gains[0]?.gain.events ?? []).map((event) => event.value))).toBeCloseTo(
      0.6,
    );
  });

  it('spielt leise Töne dunkler, volle Töne ungefiltert', () => {
    const ctx = new FullContext();
    const sampler = createSampler(
      [{ midi: 69, cents: 0, buffer: new FakeBuffer(new Float32Array(96000).fill(0.5)) }],
      { velocityTone: true },
    );
    sampler.play(ctx, ctx.destination, 440, 0, 1, 0.5, 0.8);
    expect(ctx.filters).toHaveLength(0);
    sampler.play(ctx, ctx.destination, 440, 0, 1, 0.5, 0.5);
    expect(ctx.filters[0]?.frequency.events[0]?.value).toBeCloseTo(toneCutoff(0.5, 440));
    expect(toneCutoff(0.4, 440)).toBeLessThan(toneCutoff(0.6, 440));
    expect(toneCutoff(0.1, 3000)).toBe(12000);
  });

  it('richtet den Beginn einer Stereoprobe nach der früheren Seite aus', () => {
    const channel = (from: number) => new Float32Array(48000).fill(0.5, from);
    const sides = [channel(4800), channel(2400)];
    expect(
      onsetOffset({
        numberOfChannels: 2,
        sampleRate: 48000,
        length: 48000,
        duration: 1,
        getChannelData: (index) => sides[index] ?? new Float32Array(0),
      }),
    ).toBeCloseTo(0.049, 6);
  });
});

describe('Klaviatur statt Streicher', () => {
  const tones = (names: string, durationSeconds = 0.6) =>
    names.split(' ').map((name) => ({ pitch: parsePitch(name), durationSeconds }));
  it.each([
    ['Melodie', tones('C4 D4 E4'), false],
    ['Tonwiederholung aus zwei Tönen', tones('C4 C4'), false],
    ['Rhythmus auf einem Ton', tones('G4 G4 G4'), true],
    ['schnelle Folge', tones('C4 D4 E4', 0.2), true],
    ['zu tief', tones('B1 C3'), true],
    ['zu hoch', tones('F#6 C5'), true],
    ['Grenzen', tones('C2 F6'), false],
  ])('%s', (_, plan, expected) => {
    expect(needsKeys(plan)).toBe(expected);
  });
});
