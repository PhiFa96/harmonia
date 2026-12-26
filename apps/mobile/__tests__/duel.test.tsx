import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';
import { act } from '@testing-library/react-native';
import type { DuelView } from '@harmonia/content';
import type { Session } from '@supabase/supabase-js';
import { UiProvider } from '@harmonia/ui/native';
import { i18n } from '@/i18n';
import { useAuthState } from '@/auth';
import { acceptDuel, clearDuel, useDuel } from '@/state/duel';
import DuelScreen from '@/app/duel';
import FriendsScreen from '@/app/friends';
import type * as DuelModule from '@/state/duel';
jest.mock('@/state/duel', () => ({
  ...jest.requireActual<typeof DuelModule>('@/state/duel'),
  acceptDuel: jest.fn(() => Promise.resolve()),
  refreshDuel: jest.fn(() => Promise.resolve()),
  findDuel: jest.fn(() => Promise.resolve()),
  watchDuel: jest.fn(() => () => undefined),
}));
function Fixture() {
  return (
    <UiProvider scheme="light">
      <DuelScreen />
    </UiProvider>
  );
}
beforeEach(async () => {
  await i18n.changeLanguage('de');
  useAuthState.setState({ session: { user: { id: 'duel-ui' }, access_token: 'token' } as Session });
  clearDuel();
});
const finished: Extract<DuelView, { phase: 'game' }> = {
  phase: 'game',
  id: 'c3060000-0000-4000-8000-000000000001',
  kind: 'ghost',
  state: 'finished',
  startsAt: 1,
  deadline: 181001,
  serverNow: 181001,
  own: { index: 1, correct: 1, mistakes: 0, score: 10 },
  rival: { index: 1, score: 20 },
  ghostScore: 20,
  outcome: 'loss',
  ratingBefore: null,
  ratingAfter: null,
  question: null,
  last: null,
};
const active: DuelView = {
  ...finished,
  state: 'active',
  ghostScore: null,
  outcome: null,
  serverNow: 60001,
  question: { spec: { type: 'NOTE_NAME', params: {} }, difficulty: 1, seed: 'duel-ui' },
};
it('labels a recording explicitly and keeps an old account game hidden', async () => {
  useDuel.setState({ view: finished });
  await renderRouter({ index: Fixture });
  expect(screen.getByText('Ghost-Duell')).toBeTruthy();
  expect(screen.getByText(/Aufzeichnung eines echten Rush-Laufs/)).toBeTruthy();
  expect(screen.getByText('Dieses Duell zählt nicht für das Rating.')).toBeTruthy();
  await act(() => {
    useDuel.setState({ owner: 'another-account' });
  });
  expect(screen.queryByText('Ghost-Duell')).toBeNull();
});
it('offers an account instead of a fictional duel to a guest', async () => {
  useAuthState.setState({ session: null });
  await renderRouter({ index: Fixture });
  expect(screen.getByRole('button', { name: 'Zum Konto' })).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Live-Duell suchen' })).toBeNull();
});

function Friends() {
  return (
    <UiProvider scheme="light">
      <FriendsScreen />
    </UiProvider>
  );
}

it('füllt einen Einladungslink vor und nimmt ihn nur auf ausdrückliche Aktion an', async () => {
  const token = 'c3060000-0000-4000-8000-000000000002';
  await renderRouter(
    { duel: Fixture, friends: Friends },
    { initialUrl: '/friends?kind=duel&invite=' + token },
  );
  expect(await screen.findByDisplayValue(token)).toBeTruthy();
  expect(acceptDuel).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByRole('button', { name: 'Einladung annehmen' }));
  expect(acceptDuel).toHaveBeenCalledWith(token);
});

it('zeigt nach drei eigenen Fehlern den Stand statt weiterer Aufgaben', async () => {
  useDuel.setState({ view: active });
  await renderRouter({ index: Fixture });
  expect(screen.getByTestId('exercise-question')).toBeTruthy();
  await act(() => {
    useDuel.setState({
      view: { ...active, own: { index: 4, correct: 1, mistakes: 3, score: 10 } },
    });
  });
  expect(screen.getByText('Drei Fehler. Deine Punkte stehen fest.')).toBeTruthy();
  expect(screen.getByTestId('duel-clock')).toBeTruthy();
  expect(screen.queryByTestId('exercise-question')).toBeNull();
  expect(screen.queryByRole('alert')).toBeNull();
});

it('zählt vor dem Start herunter und zeigt noch keine Aufgabe', async () => {
  useDuel.setState({ view: { ...active, startsAt: 65001, deadline: 245001 } });
  await renderRouter({ index: Fixture });
  expect(screen.getByText(/^Start in [45] Sekunden$/)).toBeTruthy();
  expect(screen.queryByTestId('exercise-question')).toBeNull();
});

it('nennt den Grund am Feld, wenn eine Einladung nicht mehr gilt', async () => {
  jest.mocked(acceptDuel).mockImplementationOnce(() => {
    useDuel.setState({ error: 'missing' });
    return Promise.resolve();
  });
  await renderRouter({ index: Fixture });
  await fireEvent.changeText(
    screen.getByLabelText('Einladungscode oder Link'),
    'Harmonia-Duell: https://example.org/duel?invite=c3060000-0000-4000-8000-000000000002',
  );
  await fireEvent.press(screen.getByRole('button', { name: 'Einladung annehmen' }));
  expect(acceptDuel).toHaveBeenCalledWith('c3060000-0000-4000-8000-000000000002');
  expect(
    await screen.findByText(
      'Diese Einladung ist abgelaufen oder ungültig. Lass dir einen neuen Link schicken.',
    ),
  ).toBeTruthy();
  expect(screen.getAllByRole('alert')).toHaveLength(1);
});
