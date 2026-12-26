import type * as MotivationModule from '@/state/motivation';
import { act, fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';
import type { ViewStyle } from 'react-native';
import { StyleSheet } from 'react-native';
import type { create } from 'zustand';
import type { Session } from '@supabase/supabase-js';
import { expectedAnswer } from '@harmonia/exercises';
import { newOnboarding, miniSession } from '@/onboarding/model';
import type { DeviceSnapshot } from '@/onboarding/model';
import { useDeviceState } from '@/state/device';
import { useSettings } from '@/state/settings';
import { i18n } from '@/i18n';
import { sendEmailCode, verifyEmailCode, useAuthState } from '@/auth';
import { completedDeviceFixture } from '../jest/device-fixture.ts';
import { initializePrivacy, usePrivacy } from '@/privacy/state';
const mockSave = jest.fn<Promise<void>, [DeviceSnapshot]>(() => Promise.resolve());
const mockSession: Session = {
  access_token: 'test-access',
  refresh_token: 'test-refresh',
  expires_in: 3600,
  token_type: 'bearer',
  user: {
    id: '00000000-0000-4000-8000-000000000002',
    email: 'learner@example.invalid',
    aud: 'authenticated',
    app_metadata: {},
    user_metadata: {},
    created_at: '2026-10-13T12:00:00Z',
  },
};
jest.mock('@/storage/device', () => ({
  getDeviceRepository: () => Promise.resolve({ load: () => Promise.resolve(null), save: mockSave }),
}));
jest.mock('@/auth', () => ({
  useAuthState: jest
    .requireActual<{ create: typeof create }>('zustand')
    .create(() => ({ ready: true, error: false, session: null })),
  initializeAuth: () => Promise.resolve(),
  getAuthClient: () => ({
    auth: { getUser: () => Promise.resolve({ data: { user: mockSession.user }, error: null }) },
  }),
  validEmail: (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email),
  sendEmailCode: jest.fn(() => Promise.resolve()),
  verifyEmailCode: jest.fn(() => Promise.resolve(mockSession)),
  signOutDevice: () => Promise.resolve(),
}));
const mockClock = { currentTime: 10 };
const mockResume = jest.fn(() => Promise.resolve()),
  mockStop = jest.fn(),
  mockPlay = jest.fn();
jest.mock('@/audio', () => ({
  usePianoStatus: () => 'ready',
  getAudioEngine: () => ({
    context: mockClock,
    latency: () => ({}),
    resume: mockResume,
    playPitch: (pitch: unknown, options: { when: number; duration: number }) => {
      mockPlay(pitch, options);
      return { startTime: options.when, endTime: options.when + options.duration, stop: mockStop };
    },
  }),
}));
beforeEach(() => {
  mockClock.currentTime = 10;
  useDeviceState.setState({
    phase: 'ready',
    completed: false,
    data: newOnboarding(20909),
    storage: 'saved',
    completing: false,
  });
  useSettings.setState({ locale: 'de', appearance: 'system', haptics: true, reduceMotion: false });
  void i18n.changeLanguage('de');
  useAuthState.setState({ ready: true, error: false, session: null });
  mockSave.mockReset().mockResolvedValue(undefined);
  mockResume.mockReset().mockResolvedValue(undefined);
  mockPlay.mockClear();
  mockStop.mockClear();
  jest.mocked(sendEmailCode).mockReset().mockResolvedValue(undefined);
  jest.mocked(verifyEmailCode).mockReset().mockResolvedValue(mockSession);
});
async function next() {
  await fireEvent.press(screen.getByTestId('setup-next'));
}
async function toMini() {
  await next();
  await fireEvent.press(screen.getByTestId('setup-choice-ensemble'));
  await next();
  await fireEvent.press(screen.getByTestId('setup-choice-new'));
  await next();
  await fireEvent.press(screen.getByTestId('setup-choice-requested'));
  await next();
  await fireEvent.press(screen.getByTestId('setup-choice-30'));
  await next();
  await next();
}
async function solve(wrong = false) {
  const data = useDeviceState.getState().data;
  if (!data) throw new Error('Daten fehlen');
  const item = miniSession(data).items[0];
  if (!item) throw new Error('Aufgabe fehlt');
  const answer = wrong
    ? item.choices.find((v) => v !== expectedAnswer(item))
    : expectedAnswer(item);
  await fireEvent.press(screen.getByTestId('answer-' + String(answer)));
  await fireEvent.press(screen.getByRole('button', { name: 'Prüfen' }));
  await fireEvent.press(screen.getByTestId('exercise-next'));
}

describe('Onboarding auf echten App-Routen', () => {
  it('schützt den ersten Start und direkte Lektionslinks; führt vor jedem Konto zur Mini-Aufgabe und speichert einen Gaststart', async () => {
    const router = await renderRouter('./src/app', {
      initialUrl: '/lesson?id=notation.l1.staff.lines',
    });
    await screen.findByText('Musik beginnt mit dir.');
    expect(router.getPathname()).toBe('/onboarding');
    await toMini();
    expect(screen.getByText('Deine erste kleine Aufgabe')).toBeTruthy();
    expect(screen.queryByTestId('email-address')).toBeNull();
    expect(mockResume).not.toHaveBeenCalled();
    await solve(true);
    expect(screen.getByText('Dein Lernen bleibt deins.')).toBeTruthy();
    expect(screen.getByTestId('setup-next')).toBeDisabled();
    await fireEvent.press(screen.getByRole('switch', { name: 'Ich bin mindestens 16 Jahre alt' }));
    await next();
    await waitFor(() => {
      expect(useDeviceState.getState().completed).toBe(true);
    });
    expect(mockSave.mock.calls[0]?.[0].onboarding).toMatchObject({
      step: 'complete',
      dailyGoal: 30,
      reminderConsent: false,
      account: 'guest',
    });
    expect(jest.mocked(sendEmailCode)).not.toHaveBeenCalled();
  });
  it('Sprache wechselt sofort, Zurück erhält Angaben und verweigerte Einwilligung setzt keine Erinnerung', async () => {
    await renderRouter('./src/app', { initialUrl: '/onboarding' });
    await fireEvent.press(screen.getByTestId('setup-choice-en-GB'));
    expect(screen.getByText('Music starts with you.')).toBeTruthy();
    await next();
    await fireEvent.press(screen.getByTestId('setup-choice-hobby'));
    await next();
    await fireEvent.press(screen.getByRole('button', { name: 'Back' }));
    expect(screen.getByRole('radio', { name: 'Music as a hobby', checked: true })).toBeTruthy();
    expect(useDeviceState.getState().data?.reminderConsent).toBe(false);
  });
  it('Audio braucht eine ausdrückliche Aktion, spielt dieselben zwei Quelltöne und stoppt beim Weitergehen', async () => {
    await renderRouter('./src/app', { initialUrl: '/onboarding' });
    await toMini();
    await fireEvent.press(screen.getByRole('button', { name: 'Töne anhören' }));
    await waitFor(() => {
      expect(mockPlay).toHaveBeenCalledTimes(2);
    });
    expect(mockResume).toHaveBeenCalledTimes(1);
    await solve();
    expect(mockStop).toHaveBeenCalled();
  });
  it('die klingende Note leuchtet, und eine Antwort unterbricht den Klang nicht', async () => {
    const markers = () => screen.queryAllByTestId('piece-marker', { includeHiddenElements: true });
    const left = () =>
      Number(StyleSheet.flatten(markers()[0]?.props['style'] as ViewStyle | undefined)?.left);
    await renderRouter('./src/app', { initialUrl: '/onboarding' });
    await toMini();
    expect(markers()).toHaveLength(0);
    await fireEvent.press(screen.getByRole('button', { name: 'Töne anhören' }));
    mockClock.currentTime = 10.2;
    await waitFor(() => {
      expect(markers()).toHaveLength(1);
    });
    const first = left();
    await fireEvent.press(screen.getByTestId('answer-interval-direction:same'));
    expect(mockStop).not.toHaveBeenCalled();
    // Bei Viertel = 90 beginnt die zweite Halbe nach 1,33 s.
    mockClock.currentTime = 11.6;
    await waitFor(() => {
      expect(left()).toBeGreaterThan(first);
    });
  });
  it('Audiofehler lässt die visuelle erste Aufgabe lösbar', async () => {
    mockResume.mockRejectedValueOnce(new Error('blocked'));
    await renderRouter('./src/app', { initialUrl: '/onboarding' });
    await toMini();
    await fireEvent.press(screen.getByRole('button', { name: 'Töne anhören' }));
    await screen.findByText(/Der Klang konnte nicht gestartet werden/);
    await solve();
    expect(screen.getByText('Dein Lernen bleibt deins.')).toBeTruthy();
  });
  it('ein verspätetes Audio-resume startet nach dem Verlassen keine Töne', async () => {
    let release: (() => void) | undefined;
    const pending = new Promise<void>((resolve) => {
      release = resolve;
    });
    mockResume.mockReturnValueOnce(pending);
    await renderRouter('./src/app', { initialUrl: '/onboarding' });
    await toMini();
    await fireEvent.press(screen.getByRole('button', { name: 'Töne anhören' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Zurück' }));
    await act(async () => {
      if (!release) throw new Error('Resume fehlt');
      release();
      await pending;
    });
    expect(mockPlay).not.toHaveBeenCalled();
  });
  it('ein fehlgeschlagener Abschluss bleibt auf der Seite und ist ohne verlorene Antwort wiederholbar', async () => {
    mockSave.mockRejectedValueOnce(new Error('full'));
    await renderRouter('./src/app', { initialUrl: '/onboarding' });
    await toMini();
    await solve();
    await fireEvent.press(screen.getByRole('switch', { name: 'Ich bin mindestens 16 Jahre alt' }));
    await next();
    await waitFor(() => {
      expect(useDeviceState.getState().storage).toBe('error');
    });
    expect(useDeviceState.getState().completed).toBe(false);
    await next();
    await waitFor(() => {
      expect(useDeviceState.getState().completed).toBe(true);
    });
    expect(mockSave).toHaveBeenCalledTimes(2);
  });
  it('E-Mail erst nach Altersbestätigung; falscher Code bleibt korrigierbar, bestätigte ID wird gespeichert', async () => {
    await renderRouter('./src/app', { initialUrl: '/onboarding' });
    await toMini();
    await solve();
    await fireEvent.press(screen.getByTestId('setup-choice-email'));
    await fireEvent.changeText(screen.getByTestId('email-address'), 'learner@example.invalid');
    expect(screen.getByRole('button', { name: 'Code senden' })).toBeDisabled();
    await fireEvent.press(screen.getByRole('switch', { name: 'Ich bin mindestens 16 Jahre alt' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Code senden' }));
    await screen.findByTestId('email-code');
    expect(sendEmailCode).toHaveBeenCalledWith('learner@example.invalid', 'de');
    expect(useDeviceState.getState().completed).toBe(false);
    jest.mocked(verifyEmailCode).mockRejectedValueOnce(new Error('wrong'));
    await fireEvent.changeText(screen.getByTestId('email-code'), '111111');
    await fireEvent.press(screen.getByRole('button', { name: 'Adresse bestätigen' }));
    await screen.findByText(/Der Code ist ungültig/);
    expect(useDeviceState.getState().data?.accountId).toBeNull();
    await fireEvent.changeText(screen.getByTestId('email-code'), '123456');
    await fireEvent.press(screen.getByRole('button', { name: 'Adresse bestätigen' }));
    await waitFor(() => {
      expect(useDeviceState.getState().data?.accountId).toBe(mockSession.user.id);
    });
    await next();
    await waitFor(() => {
      expect(useDeviceState.getState().completed).toBe(true);
    });
  });
  it('bereits eingerichtete Geräte öffnen das Profil und können Erinnerungen widerrufen und Tagesziele ändern', async () => {
    await initializePrivacy();
    usePrivacy.setState({
      owner: 'guest',
      phase: 'ready',
      choices: { analytics: false, marketing: false, push: true },
    });
    useDeviceState.setState({
      completed: true,
      data: { ...completedDeviceFixture(), reminderConsent: true },
    });
    const { useMotivation } = jest.requireActual<typeof MotivationModule>('@/state/motivation');
    useMotivation.setState((state) => ({
      data: state.data
        ? { ...state.data, preferences: { ...state.data.preferences, reminderConsent: true } }
        : null,
    }));
    const router = await renderRouter('./src/app', { initialUrl: '/profile' });
    await fireEvent.press(screen.getByRole('button', { name: 'Lernziele anpassen' }));
    expect(router.getPathname()).toBe('/preferences');
    await fireEvent.press(screen.getByTestId('setup-choice-50'));
    await fireEvent.press(screen.getByRole('switch', { name: 'Lernerinnerungen aktivieren' }));
    expect(useDeviceState.getState().data).toMatchObject({
      dailyGoal: 50,
      reminderConsent: false,
      step: 'complete',
    });
    await act(async () => {
      await Promise.resolve();
    });
  });
  it('ein Ladefehler hat einen ausdrücklichen Sitzungsmodus statt einer stillen erfolgreichen Speicherung', async () => {
    useDeviceState.setState({ phase: 'error' });
    await renderRouter('./src/app', { initialUrl: '/' });
    await fireEvent.press(screen.getByRole('button', { name: 'Nur für diese Sitzung starten' }));
    expect(useDeviceState.getState().storage).toBe('memory');
    expect(screen.getByText(/Nach dem Schließen sind sie nicht gespeichert/)).toBeTruthy();
  });
});
