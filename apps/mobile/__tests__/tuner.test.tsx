import type { PitchReading } from '@harmonia/audio/pitch-detection';
import { UiProvider } from '@harmonia/ui/native';
import { act, fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';

import TunerScreen from '@/app/tuner';
import { i18n } from '@/i18n';
import { startMicrophone } from '@/microphone/input';
import type { OnPcmFrame } from '@/microphone/types';
import { MicrophoneError } from '@/microphone/types';
import { useSettings } from '@/state/settings';

jest.mock('@/microphone/input', () => ({ startMicrophone: jest.fn() }));
let mockReading: PitchReading;
jest.mock('@harmonia/audio/pitch-detection', () => ({
  PitchTracker: class {
    analyze() {
      return mockReading;
    }
  },
}));

function Fixture() {
  return (
    <UiProvider scheme="light">
      <TunerScreen />
    </UiProvider>
  );
}

const button = (name: string) => screen.getByRole('button', { name });

/** Startet das Mikrofon und liefert eine Funktion, die einen gehörten Ton meldet. */
async function listen() {
  let frame: OnPcmFrame | undefined;
  let clock = 0;
  const stop = jest.fn(() => Promise.resolve());
  jest.mocked(startMicrophone).mockImplementation((onFrame) => {
    frame = onFrame;
    return Promise.resolve({ stop });
  });
  await renderRouter({ index: Fixture });
  await fireEvent.press(button('Mikrofon starten'));
  await waitFor(() => {
    expect(button('Mikrofon stoppen')).toBeTruthy();
  });
  const hear = async (reading: PitchReading) => {
    mockReading = reading;
    clock += 200;
    await act(() => {
      frame?.(new Float32Array(2048), 48_000, clock);
    });
  };
  return { hear, stop };
}

const tone = (midi: number, hz: number, cents: number): PitchReading => ({
  state: 'stable',
  rms: 0.1,
  clarity: 0.95,
  midi,
  hz,
  cents,
});

beforeEach(async () => {
  mockReading = { state: 'silent', rms: 0 };
  jest.mocked(startMicrophone).mockReset();
  useSettings.setState({ locale: 'de' });
  await i18n.changeLanguage('de');
});

it('asks for the microphone only after pressing Start and explains a denial', async () => {
  jest.mocked(startMicrophone).mockRejectedValue(new MicrophoneError('permission'));
  await renderRouter({ index: Fixture });
  expect(startMicrophone).not.toHaveBeenCalled();
  expect(screen.getByText(/weder gespeichert noch hochgeladen/)).toBeTruthy();
  await fireEvent.press(button('Mikrofon starten'));
  await waitFor(() => {
    expect(screen.getByRole('alert')).toHaveTextContent(/Mikrofonzugriff verweigert/);
  });
  expect(startMicrophone).toHaveBeenCalledTimes(1);
});

it('names the note, how far off it is and its other spelling', async () => {
  const { hear } = await listen();
  expect(screen.getAllByText('Warte auf einen Ton …').length).toBeGreaterThan(0);
  await hear(tone(69, 432, -31.8));
  expect(screen.getByText('432,0 Hz')).toBeTruthy();
  expect(screen.getByRole('progressbar')).toHaveProp('aria-valuetext', '−32 Cent, Zu tief');
  expect(screen.getByLabelText('Klaviaturbeispiel; markierte Tasten: a¹.')).toBeTruthy();
  await hear(tone(73, 555, 2));
  expect(screen.getByText('555,0 Hz · klingt wie des²')).toBeTruthy();
  expect(screen.getByRole('progressbar')).toHaveProp('aria-valuetext', '+2 Cent, Gestimmt');
  expect(screen.getByLabelText('Klaviaturbeispiel; markierte Tasten: cis².')).toBeTruthy();
});

it('keeps the last note in view when it fades away', async () => {
  const { hear } = await listen();
  await hear(tone(40, 82.4, 0.2));
  await hear({ state: 'silent', rms: 0 });
  expect(screen.getByText('82,4 Hz')).toBeTruthy();
  expect(screen.queryByRole('progressbar')).toBeNull();
  expect(screen.getAllByText('Warte auf einen Ton …').length).toBeGreaterThan(0);
});

it('stops an active session on request', async () => {
  const { hear, stop } = await listen();
  await hear(tone(69, 440, 0));
  await fireEvent.press(button('Mikrofon stoppen'));
  await waitFor(() => {
    expect(stop).toHaveBeenCalledTimes(1);
  });
  expect(button('Mikrofon starten')).toBeTruthy();
  expect(screen.getByText('Sing oder spiel einen Ton')).toBeTruthy();
});

it('does not measure its own reference tone', async () => {
  const { stop } = await listen();
  await fireEvent.press(button('Kammerton anhören'));
  await waitFor(() => {
    expect(stop).toHaveBeenCalledTimes(1);
  });
  expect(button('Mikrofon starten')).toBeTruthy();
});

it('waits for recorder shutdown before starting again', async () => {
  let releaseStop: (() => void) | undefined;
  const stop = jest.fn(
    () =>
      new Promise<void>((resolve) => {
        releaseStop = resolve;
      }),
  );
  jest.mocked(startMicrophone).mockResolvedValue({ stop });
  await renderRouter({ index: Fixture });
  await fireEvent.press(button('Mikrofon starten'));
  await waitFor(() => {
    expect(button('Mikrofon stoppen')).toBeTruthy();
  });
  await fireEvent.press(button('Mikrofon stoppen'));
  await waitFor(() => {
    expect(stop).toHaveBeenCalledTimes(1);
  });
  await fireEvent.press(button('Mikrofon starten'));
  expect(startMicrophone).toHaveBeenCalledTimes(1);
  await act(() => {
    releaseStop?.();
  });
  await waitFor(() => {
    expect(startMicrophone).toHaveBeenCalledTimes(2);
  });
});
