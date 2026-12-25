import { router } from 'expo-router';
import { act, fireEvent, renderRouter, screen } from 'expo-router/testing-library';
import { AccessibilityInfo, AppState } from 'react-native';
import type { AppStateStatus } from 'react-native';
import type * as Content from '@harmonia/content';
import type * as Exercises from '@harmonia/exercises';
import { i18n } from '@/i18n';
import { useSettings } from '@/state/settings';

let mockStartAtHearing = false;
const mockStopSound = jest.fn();
jest.mock('@harmonia/content', () => {
  const original = jest.requireActual<typeof Content>('@harmonia/content');
  const { isAuralExercise } = jest.requireActual<typeof Exercises>('@harmonia/exercises');
  return {
    ...original,
    createExamRun: (...args: Parameters<typeof original.createExamRun>) => {
      const run = original.createExamRun(...args);
      if (!mockStartAtHearing) return run;
      const firstHearing = run.session.items.findIndex(isAuralExercise);
      if (firstHearing < 0) throw new Error('Hörfrage fehlt in der Prüfung');
      return { ...run, session: { ...run.session, index: firstHearing } };
    },
  };
});

jest.mock('expo-localization', () => ({
  getLocales: () => [{ languageCode: 'de', regionCode: 'DE' }],
}));
jest.mock('@/audio', () => ({
  usePianoStatus: () => 'ready',
  getAudioEngine: () => ({
    context: { currentTime: 0, state: 'running' },
    resume: () => Promise.resolve(),
    stopAll: jest.fn(),
    latency: () => ({ sampleRate: 48000, base: 0.02, output: 0.03 }),
    playPitch: () => ({ startTime: 0, endTime: 10, stop: mockStopSound }),
    playChord: () => ({ startTime: 0, endTime: 10, stop: mockStopSound }),
    playInterval: () => ({ startTime: 0, endTime: 10, stop: mockStopSound }),
  }),
}));

jest.setTimeout(60_000);

const START = 1_000_000;
let announce: jest.SpyInstance;
beforeEach(() => {
  mockStartAtHearing = false;
  mockStopSound.mockClear();
  jest.useFakeTimers();
  jest.setSystemTime(START);
  announce = jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation();
  useSettings.setState({ locale: 'de', sound: true });
  void i18n.changeLanguage('de');
});
afterEach(() => {
  announce.mockRestore();
  jest.useRealTimers();
});

async function open() {
  await renderRouter('./src/app', { initialUrl: '/profile' });
  await act(() => {
    router.push('/exam');
  });
  expect(screen.getByText('Vertiefte Studienvorbereitung')).toBeTruthy();
}
async function startFirst() {
  await fireEvent.press(screen.getAllByText('Prüfung starten')[0] as never);
  expect(screen.getByTestId('exercise-question')).toBeTruthy();
}
async function tick(ms: number) {
  jest.setSystemTime(Date.now() + ms);
  await act(() => {
    jest.advanceTimersByTime(1000);
  });
}

describe('Prüfungsmodus in der App', () => {
  it('fragt vor dem Verlassen eines laufenden Durchgangs nach und setzt ihn fort', async () => {
    await open();
    await startFirst();
    await act(() => {
      router.back();
    });
    expect(screen.getByText('Prüfung abbrechen?')).toBeTruthy();
    expect(screen.queryByTestId('exercise-question')).toBeNull();
    await fireEvent.press(screen.getByText('Hier weiter bearbeiten'));
    expect(screen.getByTestId('exercise-question')).toBeTruthy();
    expect(screen.queryByText('Prüfung abbrechen?')).toBeNull();
  });

  it('verlässt den Durchgang erst nach ausdrücklicher Bestätigung', async () => {
    await open();
    await startFirst();
    await act(() => {
      router.back();
    });
    await fireEvent.press(screen.getByText('Prüfung abbrechen und verlassen'));
    expect(screen.queryByText('Prüfung abbrechen?')).toBeNull();
    expect(screen.queryByTestId('exercise-question')).toBeNull();
    expect(screen.queryByText('Vertiefte Studienvorbereitung')).toBeNull();
  });

  it('lässt nach der Abgabe ohne Rückfrage zurückgehen und kündigt das Ergebnis an', async () => {
    await open();
    await startFirst();
    await fireEvent.press(screen.getByText('Prüfung vorzeitig abgeben'));
    await fireEvent.press(screen.getByText('Jetzt abgeben'));
    expect(screen.getByText('Prüfungsauswertung')).toBeTruthy();
    expect(screen.getByText(/Du hast vorzeitig abgegeben\./)).toBeTruthy();
    expect(screen.getByText(/Aufgaben blieben unbeantwortet und zählen null Punkte/)).toBeTruthy();
    expect(announce).toHaveBeenCalledWith(expect.stringMatching(/Prüfung beendet.*Punkten/));
    await act(() => {
      router.back();
    });
    expect(screen.queryByText('Prüfung abbrechen?')).toBeNull();
  });

  it('warnt hörbar bei fünf und einer Minute Restzeit und kündigt den Fristablauf an', async () => {
    await open();
    await startFirst();
    const total = 20 * 60_000;
    await tick(total - 5 * 60_000 + 500);
    expect(screen.getByText('Noch fünf Minuten.')).toBeTruthy();
    // Danach gilt wieder nur die Uhr, sonst widersprächen sich beide.
    await tick(30_000);
    expect(screen.queryByText('Noch fünf Minuten.')).toBeNull();
    await tick(3.5 * 60_000);
    expect(screen.getByText('Noch eine Minute.')).toBeTruthy();
    await tick(2 * 60_000);
    expect(screen.getByText('Prüfungsauswertung')).toBeTruthy();
    expect(screen.getByText(/Die Zeit ist abgelaufen\./)).toBeTruthy();
    expect(announce).toHaveBeenCalledWith(expect.stringMatching(/Zeit ist abgelaufen/));
  });

  it('fragt nach, bevor alle Hörfragen übersprungen werden und null Punkte zählen', async () => {
    mockStartAtHearing = true;
    await open();
    await startFirst();
    await fireEvent.press(screen.getByText('Gerade nicht hören'));
    expect(screen.getByText(/Alle Hörfragen dieser Prüfung zählen dann null Punkte/)).toBeTruthy();
    expect(screen.queryByText('Prüfungsauswertung')).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'Hörfragen überspringen' }));
    expect(screen.getByText('Prüfungsauswertung')).toBeTruthy();
    expect(screen.getByText(/Übersprungene Hörfragen zählen null Punkte/)).toBeTruthy();
  });

  it('beendet eine aktive Hörfrage bei Zeitablauf und sagt das Ergebnis einmal an', async () => {
    mockStartAtHearing = true;
    await open();
    await startFirst();
    await act(async () => {
      await fireEvent.press(screen.getByRole('button', { name: 'Töne anhören' }));
      await Promise.resolve();
    });
    expect(screen.getByRole('button', { name: 'Wiedergabe stoppen' })).toBeTruthy();
    await tick(20 * 60_000 + 1000);
    expect(screen.queryByTestId('exercise-question')).toBeNull();
    expect(screen.getByText('Prüfungsauswertung')).toBeTruthy();
    expect(mockStopSound).toHaveBeenCalledTimes(1);
    expect(
      announce.mock.calls.filter(
        ([message]) => typeof message === 'string' && message.includes('Zeit ist abgelaufen'),
      ),
    ).toHaveLength(1);
  });

  it('behält die Frage nach dem Hintergrundwechsel und berechnet die Restzeit anhand der Uhr', async () => {
    mockStartAtHearing = true;
    const listeners = new Set<(state: AppStateStatus) => void>();
    const subscription = jest
      .spyOn(AppState, 'addEventListener')
      .mockImplementation((_, callback) => {
        listeners.add(callback);
        return {
          remove: () => {
            listeners.delete(callback);
          },
        };
      });
    try {
      await open();
      await startFirst();
      const question = screen.getByTestId('exercise-question');
      await act(async () => {
        await fireEvent.press(screen.getByRole('button', { name: 'Töne anhören' }));
        await Promise.resolve();
      });
      await act(() => {
        for (const listener of listeners) listener('background');
      });
      const stopped = mockStopSound.mock.calls.length;
      expect(stopped).toBe(1);
      jest.setSystemTime(START + 6 * 60_000);
      await act(() => {
        for (const listener of listeners) listener('active');
      });
      await tick(0);
      expect(screen.getByTestId('exercise-question')).toBe(question);
      expect(screen.getByText(/13:59|14:00/)).toBeTruthy();
      expect(screen.getByRole('button', { name: 'Noch einmal hören' })).toBeTruthy();
    } finally {
      subscription.mockRestore();
    }
  });
});
