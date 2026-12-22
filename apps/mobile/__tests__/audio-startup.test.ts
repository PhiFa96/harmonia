import { SYNTH } from '@harmonia/audio';

import { ensureClockRuns, FALLBACK_INSTRUMENT, resumeWithin } from '@/audio/startup';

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

  it('räumt auch auf, wenn der Browser den Start ablehnt', async () => {
    const cleanup = jest.fn();
    await expect(
      resumeWithin(() => Promise.reject(new Error('interrupted')), cleanup),
    ).rejects.toThrow('interrupted');
    expect(cleanup).toHaveBeenCalledTimes(1);
  });

  it('startet eine eingefrorene Audio-Uhr neu', async () => {
    let time = 5;
    let frozen = true;
    const context = {
      get currentTime() {
        return frozen ? time : (time += 0.01);
      },
      suspend: jest.fn(() => Promise.resolve()),
      resume: jest.fn(() => {
        frozen = false;
        return Promise.resolve();
      }),
    };
    const result = ensureClockRuns(context);
    await jest.advanceTimersByTimeAsync(1000);
    await result;
    expect(context.suspend).toHaveBeenCalledTimes(1);
    expect(context.resume).toHaveBeenCalledTimes(1);
    const again = ensureClockRuns(context);
    await jest.advanceTimersByTimeAsync(20);
    await again;
    expect(context.suspend).toHaveBeenCalledTimes(1);
  });

  it('meldet eine Audio-Uhr, die auch nach dem Neustart steht', async () => {
    const context = {
      currentTime: 5,
      suspend: () => Promise.resolve(),
      resume: () => Promise.resolve(),
    };
    const outcome = expect(ensureClockRuns(context)).rejects.toThrow('not running');
    await jest.advanceTimersByTimeAsync(1000);
    await outcome;
  });

  it('gleicht den Ersatzklang an die leiseren Klavierproben an', () => {
    const play = jest.spyOn(SYNTH, 'play').mockReturnValue({} as ReturnType<typeof SYNTH.play>);
    const ctx = {} as Parameters<typeof SYNTH.play>[0];
    const output = {} as Parameters<typeof SYNTH.play>[1];
    FALLBACK_INSTRUMENT.play(ctx, output, 440, 1, 0.8, 0.8);
    expect(play.mock.calls[0]?.[5]).toBeCloseTo(0.32);
  });
});
