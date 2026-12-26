import { COLORS, DURATION } from '@harmonia/ui';
import { render } from '@testing-library/react-native';
import { act, renderRouter, screen } from 'expo-router/testing-library';
import * as SplashScreen from 'expo-splash-screen';
import { ErrorBoundary } from '@/app/_layout';
import { i18n } from '@/i18n';
import { useDeviceState } from '@/state/device';
import { useLearningState } from '@/state/learning';
import { useMotivation } from '@/state/motivation';
import { revealApp as revealWebApp } from '@/start-screen.web';

const hide = jest.mocked(SplashScreen.hide);

beforeEach(async () => {
  hide.mockClear();
  await i18n.changeLanguage('de');
});
afterEach(() => {
  jest.useRealTimers();
});

it('hält das Startbild, bis die Gerätedaten geladen sind', async () => {
  useDeviceState.setState({ phase: 'loading' });
  await renderRouter('./src/app', { initialUrl: '/' });
  expect(hide).not.toHaveBeenCalled();
  await act(() => {
    useDeviceState.setState({ phase: 'ready' });
  });
  expect(hide).toHaveBeenCalled();
});

it('gibt die Startseite erst frei, wenn Lernstand und Tagesziel da sind', async () => {
  useLearningState.setState({ phase: 'loading', expanded: [] });
  useMotivation.setState({ phase: 'loading' });
  await renderRouter('./src/app', { initialUrl: '/' });
  await act(() => {
    useMotivation.setState({ phase: 'ready' });
  });
  expect(hide).not.toHaveBeenCalled();
  expect(screen.queryByText(i18n.t('path.title'))).toBeNull();
  await act(() => {
    useLearningState.setState({ phase: 'ready' });
  });
  expect(hide).toHaveBeenCalled();
  expect(screen.getByText(i18n.t('path.title'))).toBeTruthy();
});

it('wartet höchstens zwei Sekunden auf den Lernstand und sagt dann, dass er noch lädt', async () => {
  jest.useFakeTimers();
  useLearningState.setState({ phase: 'loading' });
  await renderRouter('./src/app', { initialUrl: '/' });
  await act(() => {
    jest.advanceTimersByTime(1900);
  });
  expect(hide).not.toHaveBeenCalled();
  await act(() => {
    jest.advanceTimersByTime(100);
  });
  expect(hide).toHaveBeenCalled();
  expect(screen.getByText(i18n.t('path.loading'))).toBeTruthy();
});

it('hält die Einrichtung nicht mit dem Lernstand auf', async () => {
  useDeviceState.setState({ completed: false });
  useLearningState.setState({ phase: 'loading' });
  await renderRouter('./src/app', { initialUrl: '/' });
  expect(hide).toHaveBeenCalled();
});

it('zeigt auch einen Ladefehler statt des Startbilds', async () => {
  useDeviceState.setState({ phase: 'error' });
  await renderRouter('./src/app', { initialUrl: '/' });
  expect(screen.getByRole('button', { name: 'Erneut versuchen' })).toBeTruthy();
  expect(hide).toHaveBeenCalled();
});

it('gibt Rechtliches ohne Gerätedaten frei', async () => {
  useDeviceState.setState({ phase: 'loading' });
  await renderRouter('./src/app', { initialUrl: '/legal' });
  expect(hide).toHaveBeenCalled();
});

it('verdeckt keine Fehleransicht', async () => {
  await render(<ErrorBoundary error={new Error('intern')} retry={() => Promise.resolve()} />);
  expect(hide).toHaveBeenCalled();
});

describe('im Web', () => {
  const original = globalThis.document;
  afterEach(() => {
    globalThis.document = original;
  });

  it('blendet das Startbild einmal aus und folgt dem Farbschema', () => {
    jest.useFakeTimers();
    const start = { className: '', remove: jest.fn() };
    const theme = { setAttribute: jest.fn() };
    const style = { colorScheme: '', setProperty: jest.fn() };
    const body = { style: { backgroundColor: '' } };
    globalThis.document = {
      documentElement: { style },
      body,
      querySelector: () => theme,
      getElementById: () => start,
    } as unknown as Document;

    revealWebApp('light');
    expect(start.className).toBe('done');
    expect(theme.setAttribute).toHaveBeenLastCalledWith('content', COLORS.light.background);
    revealWebApp('dark');
    expect(style.colorScheme).toBe('dark');
    expect(body.style.backgroundColor).toBe(COLORS.dark.background);
    expect(theme.setAttribute).toHaveBeenLastCalledWith('content', COLORS.dark.background);
    jest.advanceTimersByTime(DURATION.fade);
    expect(start.remove).toHaveBeenCalledTimes(1);
  });
});
