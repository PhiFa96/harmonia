import { act, fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';
import {
  expectedAnswer,
  currentPlacementTask,
  rhythmBeatCount,
  rhythmMeasureMs,
  rhythmOnsets,
} from '@harmonia/exercises';
import type { PlacementData } from '@/placement/model';
import { restorePlacement } from '@/placement/model';
import {
  bank,
  dispatchPlacement,
  selectPlacement,
  startPlacement,
  usePlacementState,
} from '@/state/placement';
import { useDeviceState } from '@/state/device';
import { useSettings } from '@/state/settings';
import { i18n } from '@/i18n';

const mockSave = jest.fn<Promise<void>, [PlacementData]>(() => Promise.resolve());
jest.mock('@/storage/device', () => ({
  getDeviceRepository: () =>
    Promise.resolve({ loadPlacement: () => Promise.resolve(null), savePlacement: mockSave }),
}));
const mockResume = jest.fn(() => Promise.resolve()),
  mockStop = jest.fn(),
  mockPlay = jest.fn();
let mockNow = 10;
jest.mock('@/audio', () => ({
  usePianoStatus: () => 'ready',
  getAudioEngine: () => ({
    context: {
      get currentTime() {
        return mockNow;
      },
      state: 'running',
    },
    latency: () => ({}),
    resume: mockResume,
    playPitch: (pitch: unknown, options: { when: number; duration: number }) => {
      mockPlay(pitch, options);
      return { startTime: options.when, endTime: options.when + options.duration, stop: mockStop };
    },
    playClick: (accent: boolean, options: { when: number; velocity: number }) => {
      mockPlay(
        { letter: accent ? 'C' : 'G', alter: 0, octave: accent ? 6 : 5 },
        { ...options, duration: 0.05 },
      );
      return { startTime: options.when, endTime: options.when + 0.05, stop: mockStop };
    },
  }),
}));
beforeEach(() => {
  mockSave.mockClear();
  mockPlay.mockClear();
  mockNow = 10;
  useSettings.setState({ locale: 'de' });
  void i18n.changeLanguage('de');
});
function task() {
  const snapshot = usePlacementState.getState().data.active;
  if (!snapshot) throw new Error('Test fehlt');
  const current = currentPlacementTask(restorePlacement(bank, snapshot));
  if (!current) throw new Error('Aufgabe fehlt');
  return current;
}
function finishPerfect() {
  while (usePlacementState.getState().data.active) {
    const item = task().session.items[0];
    if (!item) throw new Error('Aufgabe fehlt');
    dispatchPlacement({ type: 'answer', answer: expectedAnswer(item) });
    dispatchPlacement({ type: 'next' });
  }
}
function requestPlacement(placement: 'requested' | 'later') {
  const data = useDeviceState.getState().data;
  if (!data) throw new Error('Geräteeinstellungen fehlen');
  useDeviceState.setState({ data: { ...data, placement } });
}
describe('Einstufung: echte Routen, Eingaben und Ergebnisse', () => {
  it('die Rhythmusaufnahme läuft trotz gespeicherter Eingaben weiter und bewertet einen vollständigen Take', async () => {
    startPlacement(1000000, '1000000:0.5');
    for (let i = 0; i < 5; i++) {
      const item = task().session.items[0];
      if (!item) throw new Error('Aufgabe fehlt');
      dispatchPlacement({ type: 'answer', answer: expectedAnswer(item) });
      dispatchPlacement({ type: 'next' });
    }
    const item = task().session.items[0];
    if (item?.type !== 'RHYTHM_TAP') throw new Error('Rhythmusaufgabe erwartet');
    await renderRouter('./src/app', { initialUrl: '/placement' });
    await act(async () => {
      await fireEvent.press(screen.getByRole('button', { name: 'Einzählen und aufnehmen' }));
      await Promise.resolve();
    });
    await waitFor(() => {
      expect(mockPlay).toHaveBeenCalledTimes(rhythmBeatCount(item) * 2);
    });
    const start = 10.35 + (rhythmBeatCount(item) * 60) / item.bpm;
    mockNow = start;
    await waitFor(() => {
      expect(screen.getByTestId('rhythm-tap-pad')).toBeEnabled();
    });
    for (const onset of rhythmOnsets(item)) {
      mockNow = start + onset / 1000;
      await fireEvent(screen.getByTestId('rhythm-tap-pad'), 'pressIn');
    }
    mockNow = start + rhythmMeasureMs(item) / 1000 + 0.05;
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Prüfen' })).toBeEnabled();
    });
    await fireEvent.press(screen.getByRole('button', { name: 'Prüfen' }));
    expect(task().session.result).toMatchObject({ correct: true });
  });
  it('bietet den Test nach geschafften Lektionen nur noch auf Wunsch auf der Startseite an', async () => {
    await renderRouter('./src/app', { initialUrl: '/' });
    expect(screen.getByText('Dein Lernpfad')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Einstufung ansehen' })).toBeNull();
    await act(() => {
      requestPlacement('requested');
    });
    expect(screen.getByRole('button', { name: 'Einstufung ansehen' })).toBeTruthy();
  });
  it('startet über den Lernbereich, prüft eine echte Taste, bewahrt Antwort und Sperre beim Wiederaufruf', async () => {
    requestPlacement('requested');
    const router = await renderRouter('./src/app', { initialUrl: '/' });
    await fireEvent.press(screen.getByRole('button', { name: 'Einstufung ansehen' }));
    expect(router.getPathname()).toBe('/placement');
    await act(() => {
      startPlacement(1000, 'adaptive');
    });
    const item = task().session.items[0];
    if (item?.type !== 'KEY_FIND') throw new Error('Tastenaufgabe erwartet');
    const answer = expectedAnswer(item);
    expect(screen.getByRole('button', { name: 'Prüfen' })).toBeDisabled();
    await fireEvent.press(screen.getByTestId(`piano-key-${answer.slice(4)}`));
    await fireEvent.press(screen.getByRole('button', { name: 'Prüfen' }));
    expect(task().session.result?.correct).toBe(true);
    const saved = usePlacementState.getState().data.active;
    await fireEvent.press(screen.getByRole('button', { name: 'Pausieren und zurück' }));
    expect(router.getPathname()).toBe('/');
    await fireEvent.press(screen.getByRole('button', { name: 'Test fortsetzen' }));
    expect(screen.getByTestId('exercise-next')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Prüfen' })).toBeNull();
    expect(usePlacementState.getState().data.active).toEqual(saved);
    await fireEvent.press(screen.getByTestId('exercise-next'));
    expect(task().tier).toBe(2);
    await waitFor(() => {
      expect(usePlacementState.getState().storage).toBe('saved');
    });
  });
  it('vorzeitiges Beenden zeigt vorläufige sieben Bereichsergebnisse, keine getesteten Einheiten', async () => {
    await renderRouter('./src/app', { initialUrl: '/placement' });
    await fireEvent.press(screen.getByRole('button', { name: 'Test beginnen' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Test jetzt beenden' }));
    expect(screen.getByText('Vorläufiges Ergebnis')).toBeTruthy();
    expect(screen.getAllByText('Niveau noch nicht einschätzbar')).toHaveLength(7);
    expect(screen.queryByText(/Getestet ·/)).toBeNull();
    expect(
      screen.getByText('0 beantwortet · 0 selbstständig richtig · 0 mit Hilfe · 0 ausgelassen'),
    ).toBeTruthy();
  });
  it('vollständiges Ergebnis benennt Niveau und Startpunkte und öffnet eine tatsächlich verfügbare Lektion', async () => {
    await act(() => {
      startPlacement(1000, 'advanced');
      finishPerfect();
    });
    const router = await renderRouter('./src/app', { initialUrl: '/placement' });
    expect(screen.getByText('Dein Einstieg')).toBeTruthy();
    expect(screen.getAllByText('Geschätztes Niveau: Stufe 2')).toHaveLength(7);
    expect(screen.getAllByText(/Getestet ·/).length).toBeGreaterThan(0);
    expect(screen.getByText('Empfohlener erster Schritt')).toBeTruthy();
    const start = screen.getAllByText('Hier weiterlernen')[0];
    if (!start) throw new Error('Startpunkt fehlt');
    await fireEvent.press(start);
    expect(router.getPathname()).toBe('/lesson');
    expect(screen.getByText(/Einführung 1 von/)).toBeTruthy();
  });
  it('Wiederholung startet frisch, hält das letzte Ergebnis bis zum Abschluss und erscheint im Profil', async () => {
    await act(() => {
      startPlacement(1000, 'first');
      finishPerfect();
    });
    const previous = usePlacementState.getState().data.last;
    await renderRouter('./src/app', { initialUrl: '/placement' });
    await fireEvent.press(screen.getByRole('button', { name: 'Einstufungstest wiederholen' }));
    expect(task().tier).toBe(1);
    expect(task().session.result).toBeUndefined();
    expect(usePlacementState.getState().data.last).toEqual(previous);
    await act(() => {
      dispatchPlacement({ type: 'finish' });
    });
    expect(usePlacementState.getState().data.last).not.toEqual(previous);
  });
  it('Sprachwechsel bewahrt den Test und Hinweise bleiben ausdrücklich Hilfe', async () => {
    await act(() => {
      startPlacement(1000, 'adaptive');
    });
    await renderRouter('./src/app', { initialUrl: '/placement' });
    await fireEvent.press(screen.getByRole('button', { name: 'Hinweis 1' }));
    const item = task().session.items[0];
    if (!item) throw new Error('Aufgabe fehlt');
    await act(() => {
      selectPlacement(expectedAnswer(item));
    });
    await fireEvent.press(screen.getByRole('button', { name: 'Prüfen' }));
    await act(() => {
      useSettings.setState({ locale: 'en-GB' });
    });
    expect(task().session.hintLevel).toBe(1);
    expect(screen.getByTestId('exercise-next')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Finish test now' }));
    expect(
      screen.getByText('1 answered · 0 independently correct · 1 with help · 0 skipped'),
    ).toBeTruthy();
  });
  it('fremder Katalog wird nicht erneut bewertet; Neubeginn ist ausdrücklich möglich', async () => {
    await act(() => {
      startPlacement(1000, 'changed');
    });
    const data = usePlacementState.getState().data;
    if (!data.active) throw new Error('Test fehlt');
    usePlacementState.setState({
      data: { ...data, active: { ...data.active, bankKey: 'old-bank' } },
    });
    await renderRouter('./src/app', { initialUrl: '/placement' });
    expect(screen.getByRole('alert')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Prüfen' })).toBeNull();
    await fireEvent.press(
      screen.getByRole('button', { name: 'Mit den aktuellen Aufgaben neu starten' }),
    );
    expect(task().session.result).toBeUndefined();
  });
});
