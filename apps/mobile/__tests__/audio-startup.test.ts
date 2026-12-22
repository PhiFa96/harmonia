import { SYNTH } from '@harmonia/audio';

import { FALLBACK_INSTRUMENT, resumeWithin } from '@/audio/startup';

beforeEach(() => {
  jest.useFakeTimers();
});
afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

describe('Start der Klangausgabe', () => {
  it('meldet einen hängenden Audio-Kontext als Fehler und räumt einmal auf', async () => {
    const cleanup = jest.fn();
    const result = resumeWithin(() => new Promise<void>(() => undefined), cleanup, 4000);
    const outcome = expect(result).rejects.toThrow('did not start');
    jest.advanceTimersByTime(3999);
    expect(cleanup).not.toHaveBeenCalled();
    jest.advanceTimersByTime(1);
    await outcome;
    expect(cleanup).toHaveBeenCalledTimes(1);
  });

  it('ein erfolgreicher Start löst später kein Aufräumen aus', async () => {
    const cleanup = jest.fn();
    await resumeWithin(() => Promise.resolve(), cleanup, 4000);
    jest.advanceTimersByTime(10_000);
    expect(cleanup).not.toHaveBeenCalled();
  });

  it('gleicht den Ersatzklang an die leiseren Klavierproben an', () => {
    const play = jest.spyOn(SYNTH, 'play').mockReturnValue({} as ReturnType<typeof SYNTH.play>);
    const ctx = {} as Parameters<typeof SYNTH.play>[0];
    const output = {} as Parameters<typeof SYNTH.play>[1];
    FALLBACK_INSTRUMENT.play(ctx, output, 440, 1, 0.8, 0.8);
    expect(play.mock.calls[0]?.[5]).toBeCloseTo(0.32);
  });
});
