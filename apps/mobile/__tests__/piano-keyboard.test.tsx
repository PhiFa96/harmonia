import type { Pitch } from '@harmonia/notation';
import { UiProvider } from '@harmonia/ui/native';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import type { AppStateStatus } from 'react-native';
import { AppState } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { PianoKeyboard } from '@/components/piano-keyboard';
import { MINIMUM_KEY_MS } from '@/exercises/play-piano-key';
import { i18n } from '@/i18n';

jest.mock('expo-localization', () => ({
  getLocales: () => [{ languageCode: 'de', regionCode: 'DE' }],
}));

const mockVoices: { pitch: Pitch; stop: jest.Mock }[] = [];
const mockContext = { state: 'running', currentTime: 0 };
const mockResume = jest.fn(() => {
  mockContext.state = 'running';
  return Promise.resolve();
});
jest.mock('@/audio', () => ({
  getAudioEngine: () => ({
    context: mockContext,
    resume: mockResume,
    playPitch: (pitch: Pitch) => {
      const voice = { pitch, stop: jest.fn() };
      mockVoices.push(voice);
      return voice;
    },
  }),
  usePianoStatus: () => 'ready',
}));

const C4 = { letter: 'C', alter: 0, octave: 4 } as const;
const E4 = { letter: 'E', alter: 0, octave: 4 } as const;
const G4 = { letter: 'G', alter: 0, octave: 4 } as const;
const METRICS = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

function ui(props: Partial<Parameters<typeof PianoKeyboard>[0]> = {}) {
  return (
    <SafeAreaProvider initialMetrics={METRICS}>
      <UiProvider scheme="light" reduceMotion haptics={false}>
        <PianoKeyboard onPitch={() => undefined} {...props} />
      </UiProvider>
    </SafeAreaProvider>
  );
}

/** Native Mehrfachberührung: alle Koordinaten beziehen sich auf die leere Trefferfläche. */
async function touches(event: string, points: readonly { id: string; x: number; y: number }[]) {
  await fireEvent(screen.getByTestId('piano-touch-surface'), event, {
    nativeEvent: {
      touches: points.map(({ id, x, y }) => ({ identifier: id, locationX: x, locationY: y })),
    },
  });
}

/** Mindestdauer eines kurzen Anschlags abwarten. */
async function ringOut() {
  await act(() => {
    jest.advanceTimersByTime(MINIMUM_KEY_MS);
  });
}

beforeEach(() => {
  jest.useFakeTimers();
  mockVoices.length = 0;
  mockContext.state = 'running';
  mockResume.mockClear();
  void i18n.changeLanguage('de');
});
afterEach(() => {
  jest.useRealTimers();
});

describe('Bildschirm-Klaviatur', () => {
  it('zwei Finger klingen gleichzeitig; Loslassen eines Fingers stoppt nur dessen Stimme', async () => {
    const onPitch = jest.fn();
    await render(ui({ onPitch }));
    await touches('responderGrant', [{ id: '1', x: 200, y: 170 }]);
    await touches('responderStart', [
      { id: '1', x: 200, y: 170 },
      { id: '2', x: 360, y: 170 },
    ]);
    expect(onPitch.mock.calls.map(([pitch]) => pitch as Pitch)).toEqual([E4, G4]);
    expect(mockVoices[0]?.stop).not.toHaveBeenCalled();
    await touches('responderEnd', [{ id: '2', x: 360, y: 170 }]);
    await ringOut();
    expect(mockVoices[0]?.stop).toHaveBeenCalledTimes(1);
    expect(mockVoices[1]?.stop).not.toHaveBeenCalled();
    await touches('responderRelease', []);
    await ringOut();
    expect(mockVoices[1]?.stop).toHaveBeenCalledTimes(1);
  });

  it('ein kurzer Klick klingt mindestens 400 ms, auch beim allerersten Ton', async () => {
    await render(ui());
    await touches('responderGrant', [{ id: '1', x: 20, y: 170 }]);
    await touches('responderRelease', []);
    await act(() => {
      jest.advanceTimersByTime(MINIMUM_KEY_MS - 1);
    });
    expect(mockVoices[0]?.stop).not.toHaveBeenCalled();
    await act(() => {
      jest.advanceTimersByTime(1);
    });
    expect(mockVoices[0]?.stop).toHaveBeenCalledTimes(1);
  });

  it('steht die Audio-Uhr noch, beginnt der Ton nach dem Start statt verloren zu gehen', async () => {
    mockContext.state = 'suspended';
    let started: () => void = () => undefined;
    mockResume.mockImplementationOnce(
      () =>
        new Promise<void>((resolve) => {
          started = resolve;
        }),
    );
    await render(ui());
    await touches('responderGrant', [{ id: '1', x: 20, y: 170 }]);
    await touches('responderRelease', []);
    await ringOut();
    expect(mockVoices).toHaveLength(0);
    await act(async () => {
      started();
      await Promise.resolve();
    });
    expect(mockVoices).toHaveLength(1);
    expect(mockVoices[0]?.stop).not.toHaveBeenCalled();
    await ringOut();
    expect(mockVoices[0]?.stop).toHaveBeenCalledTimes(1);
  });

  it('verlässt man die Aufgabe vor dem Start der Audio-Uhr, klingt nichts nach', async () => {
    mockContext.state = 'suspended';
    let started: () => void = () => undefined;
    mockResume.mockImplementationOnce(
      () =>
        new Promise<void>((resolve) => {
          started = resolve;
        }),
    );
    const view = await render(ui());
    await touches('responderGrant', [{ id: '1', x: 20, y: 170 }]);
    await view.unmount();
    await act(async () => {
      started();
      await Promise.resolve();
    });
    expect(mockVoices).toHaveLength(0);
  });

  it('erneuter Anschlag beendet den Nachklang derselben Taste', async () => {
    await render(ui());
    await touches('responderGrant', [{ id: '1', x: 20, y: 170 }]);
    await touches('responderRelease', []);
    await touches('responderGrant', [{ id: '1', x: 20, y: 170 }]);
    expect(mockVoices).toHaveLength(2);
    expect(mockVoices[0]?.stop).toHaveBeenCalledTimes(1);
    expect(mockVoices[1]?.stop).not.toHaveBeenCalled();
  });

  it('zwei Finger auf derselben Taste teilen eine Stimme bis der letzte loslässt', async () => {
    await render(ui());
    await touches('responderGrant', [
      { id: '1', x: 20, y: 170 },
      { id: '2', x: 30, y: 170 },
    ]);
    expect(mockVoices).toHaveLength(1);
    await touches('responderEnd', [{ id: '2', x: 30, y: 170 }]);
    expect(mockVoices[0]?.stop).not.toHaveBeenCalled();
    await touches('responderRelease', []);
    await ringOut();
    expect(mockVoices[0]?.stop).toHaveBeenCalledTimes(1);
  });

  it('Glissando wechselt Töne, Verlassen und Abbruch hinterlassen keinen gehaltenen Ton', async () => {
    await render(ui());
    await touches('responderGrant', [{ id: '1', x: 20, y: 170 }]);
    await touches('responderMove', [{ id: '1', x: 200, y: 170 }]);
    await ringOut();
    expect(mockVoices.map((voice) => voice.pitch)).toEqual([C4, E4]);
    expect(mockVoices[0]?.stop).toHaveBeenCalledTimes(1);
    await touches('responderMove', [{ id: '1', x: -10, y: 170 }]);
    await ringOut();
    expect(mockVoices[1]?.stop).toHaveBeenCalledTimes(1);
    await touches('responderMove', [{ id: '1', x: 200, y: 170 }]);
    await fireEvent(screen.getByTestId('piano-touch-surface'), 'responderTerminate');
    expect(mockVoices[2]?.stop).toHaveBeenCalledTimes(1);
  });

  it('schwarze Taste spielt Cis und sagt beide Namen; Beschriftung ändert keine Tonhöhen', async () => {
    const onPitch = jest.fn();
    await render(ui({ onPitch }));
    expect(screen.getByLabelText('eingestrichenes cis oder eingestrichenes des')).toBeTruthy();
    await touches('responderGrant', [{ id: '1', x: 70, y: 30 }]);
    expect(onPitch).toHaveBeenLastCalledWith({ letter: 'C', alter: 1, octave: 4 });
    await touches('responderRelease', []);
    await fireEvent.press(screen.getByText('Anpassen'));
    await fireEvent.press(screen.getByText('Tonnamen'));
    await fireEvent.press(screen.getByText('International (B/B♭)'));
    expect(screen.getByText('B4', { includeHiddenElements: true })).toBeTruthy();
    await touches('responderGrant', [{ id: '1', x: 70, y: 30 }]);
    expect(onPitch).toHaveBeenLastCalledWith({ letter: 'C', alter: 1, octave: 4 });
    await fireEvent.press(screen.getByText('Anpassen'));
    await fireEvent.press(screen.getByText('Tonnamen'));
    await fireEvent.press(screen.getByText('Keine Beschriftung'));
    expect(screen.queryByText('B4', { includeHiddenElements: true })).toBeNull();
    expect(screen.getByLabelText('eingestrichenes cis oder eingestrichenes des')).toBeTruthy();
  });

  it('Übung kann Des vorgeben; Lösung und Fehler sind auch als Ansage unterscheidbar', async () => {
    const des = { letter: 'D', alter: -1, octave: 4 } as const;
    const onPitch = jest.fn();
    await render(
      ui({
        onPitch,
        spellPitch: () => des,
        highlights: [
          { pitch: des, kind: 'wrong' },
          { pitch: E4, kind: 'correct' },
        ],
      }),
    );
    expect(screen.getByText('des¹', { includeHiddenElements: true })).toBeTruthy();
    expect(
      screen.getByLabelText('eingestrichenes cis oder eingestrichenes des, falsch'),
    ).toBeTruthy();
    expect(screen.getByLabelText('eingestrichenes e, richtig')).toBeTruthy();
    await touches('responderGrant', [{ id: '1', x: 70, y: 30 }]);
    expect(onPitch).toHaveBeenLastCalledWith(des);
  });

  it('passt der Ausschnitt ganz in die Breite, entfallen die Knöpfe zum Verschieben', async () => {
    const onPitch = jest.fn();
    await render(ui({ onPitch, fixedRange: { first: 60, last: 71 } }));
    expect(screen.getByText('Verschieben')).toBeTruthy();
    let scroller = screen.getByTestId('piano-canvas').parent;
    while (scroller && !scroller.props['onLayout']) scroller = scroller.parent;
    if (!scroller) throw new Error('Scrollbereich der Klaviatur fehlt');
    await fireEvent(scroller, 'layout', {
      nativeEvent: { layout: { x: 0, y: 0, width: 350, height: 200 } },
    });
    expect(screen.queryByText('Verschieben')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Tiefer' })).toBeNull();
    expect(screen.getByText('Anpassen')).toBeTruthy();
    // Sieben weiße Tasten auf 350 Punkten: Jede ist 50 breit, die dritte beginnt bei 100.
    await touches('responderGrant', [{ id: '1', x: 105, y: 150 }]);
    expect(onPitch).toHaveBeenLastCalledWith(E4);
  });

  it('Verschieben beendet Töne und überlässt die Geste dem ScrollView', async () => {
    await render(ui());
    await touches('responderGrant', [{ id: '1', x: 20, y: 170 }]);
    await fireEvent.press(screen.getByText('Verschieben'));
    expect(mockVoices[0]?.stop).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('piano-touch-surface').props['pointerEvents']).toBe('none');
    expect(screen.getByText('Spielen')).toBeTruthy();
    await fireEvent.press(screen.getByText('Spielen'));
    expect(screen.getByTestId('piano-touch-surface').props['pointerEvents']).toBe('auto');
  });

  it('Zoom und neuer Tonumfang stoppen gehaltene Töne, alle 88 Tasten sind erreichbar', async () => {
    await render(ui());
    await touches('responderGrant', [{ id: '1', x: 20, y: 170 }]);
    await fireEvent.press(screen.getByText('Anpassen'));
    await fireEvent.press(screen.getByText('+'));
    expect(mockVoices[0]?.stop).toHaveBeenCalledTimes(1);
    await fireEvent.press(screen.getByText('Tonumfang'));
    await fireEvent.press(screen.getByText('Ganzes Klavier (A₂–c⁵)'));
    expect(screen.getByTestId('piano-key-21')).toBeTruthy();
    expect(screen.getByTestId('piano-key-108')).toBeTruthy();
  });

  it('Screenreader-Aktivierung spielt kurz; deaktivierte oder unmontierte Klaviatur stoppt sofort', async () => {
    const view = await render(ui());
    await fireEvent.press(screen.getByLabelText('eingestrichenes c'));
    expect(mockVoices[0]?.pitch).toEqual(C4);
    await act(() => {
      jest.advanceTimersByTime(400);
    });
    expect(mockVoices[0]?.stop).toHaveBeenCalledTimes(1);
    await touches('responderGrant', [{ id: '1', x: 200, y: 170 }]);
    await view.rerender(ui({ enabled: false }));
    expect(mockVoices[1]?.stop).toHaveBeenCalledTimes(1);
    await view.rerender(ui());
    await touches('responderGrant', [{ id: '1', x: 200, y: 170 }]);
    await view.unmount();
    expect(mockVoices[2]?.stop).toHaveBeenCalledTimes(1);
  });

  it('Wechsel in den Hintergrund beendet gehaltene Töne', async () => {
    let onState: ((state: AppStateStatus) => void) | undefined;
    const subscribe = jest
      .spyOn(AppState, 'addEventListener')
      .mockImplementation((_event, callback) => {
        onState = callback;
        return { remove: jest.fn() };
      });
    await render(ui());
    await touches('responderGrant', [{ id: '1', x: 20, y: 170 }]);
    await act(() => {
      onState?.('background');
    });
    expect(mockVoices[0]?.stop).toHaveBeenCalledTimes(1);
    subscribe.mockRestore();
  });
});
