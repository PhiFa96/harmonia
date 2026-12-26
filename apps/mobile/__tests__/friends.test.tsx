import { act } from '@testing-library/react-native';
import { fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';
import { Share } from 'react-native';
import type { Session } from '@supabase/supabase-js';
import { UiProvider } from '@harmonia/ui/native';
import { i18n } from '@/i18n';
import { useAuthState } from '@/auth';
import { changeFriends, useFriends } from '@/state/friends';
import FriendsScreen from '@/app/friends';
import { motifOf } from '@/components/friend-motif';
import type * as FriendsModule from '@/state/friends';
jest.mock('@/state/friends', () => ({
  ...jest.requireActual<typeof FriendsModule>('@/state/friends'),
  refreshFriends: jest.fn(() => Promise.resolve()),
  changeFriends: jest.fn(() => Promise.resolve()),
}));
function Fixture() {
  return (
    <UiProvider scheme="light">
      <FriendsScreen />
    </UiProvider>
  );
}
const ids = [1, 2, 3, 4].map((n) => `a3080000-0000-4000-8000-00000000000${String(n)}`);
beforeEach(async () => {
  jest.clearAllMocks();
  await i18n.changeLanguage('de');
  useAuthState.setState({
    session: { user: { id: 'friends-ui' }, access_token: 'token' } as Session,
  });
  useFriends.setState({
    owner: 'friends-ui',
    loading: false,
    error: null,
    view: {
      invite: { token: 'b3080000-0000-4000-8000-000000000001', expiresAt: Date.now() + 86400000 },
      friends: [
        { id: ids[0] ?? '', streak: 1, leagueTier: 0 },
        { id: ids[1] ?? '', streak: 5, leagueTier: 2 },
      ],
      blocked: [ids[2] ?? '', ids[3] ?? ''],
      badges: 0,
      questUsed: false,
      quest: null,
    },
  });
});
it('benennt Aktionen je Person, damit Screenreader sie unterscheiden können', async () => {
  await renderRouter({ index: Fixture });
  for (const count of ['1', '2']) {
    await fireEvent.press(screen.getByRole('button', { name: new RegExp(`^Freund ${count}, `) }));
    for (const name of [`Freund ${count} entfernen`, `Freund ${count} blockieren`])
      expect(screen.getAllByRole('button', { name })).toHaveLength(1);
    expect(
      screen.getByRole('button', {
        name: `Blockierung aufheben für blockierte Person ${count}`,
      }),
    ).toBeTruthy();
  }
  await fireEvent.press(screen.getByRole('button', { name: 'Person auswählen' }));
  await fireEvent.press(
    screen.getByRole('button', { name: /^Wochenquest zusammen starten mit Freund 2, / }),
  );
  expect(changeFriends).toHaveBeenCalledWith({ action: 'quest', friendId: ids[1] });
});
it('entfernt eine Person erst nach Bestätigung', async () => {
  await renderRouter({ index: Fixture });
  await fireEvent.press(screen.getByRole('button', { name: /^Freund 1, / }));
  await fireEvent.press(screen.getByRole('button', { name: 'Freund 1 entfernen' }));
  expect(changeFriends).not.toHaveBeenCalled();
  expect(
    screen.getByText('Diese Freundschaft und eine gemeinsame laufende Quest entfernen?'),
  ).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Entfernen' }));
  expect(changeFriends).toHaveBeenCalledWith({ action: 'remove', friendId: ids[0] });
});
it('gibt jeder Kennung ein festes Motiv ohne Tonwiederholung', () => {
  const motifs = Array.from({ length: 200 }, (_, index) => motifOf(`person-${String(index)}`));
  for (const motif of motifs) {
    expect(motif).toHaveLength(4);
    for (const [index, position] of motif.entries()) {
      expect(position).toBeGreaterThanOrEqual(0);
      expect(position).toBeLessThanOrEqual(8);
      expect(position).not.toBe(motif[index + 1]);
    }
  }
  expect(motifOf('person-0')).toEqual(motifs[0]);
  expect(new Set(motifs.map(String)).size).toBeGreaterThan(180);
});
it('zeigt ohne Freunde den Weg zur Einladung und mit Quest den gemeinsamen Stand', async () => {
  const { view } = useFriends.getState();
  if (!view) throw new Error('missing view');
  useFriends.setState({ view: { ...view, friends: [], blocked: [], invite: null } });
  await renderRouter({ index: Fixture });
  expect(screen.getByText('Dir fehlt noch die zweite Stimme')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Einladungslink erstellen' }));
  expect(changeFriends).toHaveBeenCalledWith({
    action: 'invite',
    token: expect.any(String) as string,
  });
  await act(() => {
    useFriends.setState({
      view: {
        ...view,
        questUsed: true,
        quest: {
          id: ids[3] ?? '',
          week: '2026-12-21',
          friendId: ids[1] ?? '',
          ownXp: 40,
          friendXp: 110,
          target: 300,
          completed: false,
        },
      },
    });
  });
  expect(screen.getByText('Zusammen 150 von 300 XP')).toBeTruthy();
  expect(screen.getByText('Mit Freund 2')).toBeTruthy();
  expect(screen.getByRole('progressbar', { name: 'Wochenquest' })).toBeTruthy();
});
it('nennt den Grund am Feld, wenn eine Einladung nicht mehr gilt', async () => {
  jest.mocked(changeFriends).mockImplementationOnce(() => {
    useFriends.setState({ error: 'missing' });
    return Promise.resolve();
  });
  const token = 'b3080000-0000-4000-8000-000000000002';
  await renderRouter({ friends: Fixture }, { initialUrl: '/friends?invite=' + token });
  expect(screen.getByText('Du wurdest eingeladen')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Einladung annehmen' }));
  expect(await screen.findAllByRole('alert')).toHaveLength(1);
  expect(
    screen.getByText('Diese Einladung oder Freundschaft ist nicht mehr verfügbar.'),
  ).toBeTruthy();
});
it('meldet Erfolg und Misserfolg des Teilens als Status', async () => {
  const share = jest.spyOn(Share, 'share');
  try {
    share.mockResolvedValueOnce({ action: 'sharedAction', activityType: undefined });
    await renderRouter({ index: Fixture });
    expect(screen.queryByText('Einladung wurde geteilt oder kopiert.')).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'Link teilen oder kopieren' }));
    await waitFor(() => {
      expect(screen.getByText('Einladung wurde geteilt oder kopiert.')).toBeTruthy();
    });
    share.mockRejectedValueOnce(new Error('denied'));
    await fireEvent.press(screen.getByRole('button', { name: 'Link teilen oder kopieren' }));
    await waitFor(() => {
      expect(screen.getByText('Teilen oder Kopieren hat nicht geklappt.')).toBeTruthy();
    });
    expect(screen.queryByText('Einladung wurde geteilt oder kopiert.')).toBeNull();
  } finally {
    share.mockRestore();
  }
});

it('öffnet eine Einladung mit vorausgefülltem Code und wartet auf die Bestätigung', async () => {
  const token = 'b3080000-0000-4000-8000-000000000002';
  await renderRouter({ friends: Fixture }, { initialUrl: '/friends?invite=' + token });
  expect(screen.getByDisplayValue(token)).toBeTruthy();
  expect(changeFriends).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByRole('button', { name: 'Einladung annehmen' }));
  expect(changeFriends).toHaveBeenCalledWith({ action: 'accept', token });
  expect(await screen.findByText('Ihr seid jetzt befreundet.')).toBeTruthy();
  expect(screen.queryByDisplayValue(token)).toBeNull();
});

it('widerruft erst nach Bestätigung und zeigt die mögliche Rotation an', async () => {
  jest.mocked(changeFriends).mockImplementationOnce(() => {
    const { view } = useFriends.getState();
    if (view) useFriends.setState({ view: { ...view, invite: null } });
    return Promise.resolve();
  });
  await renderRouter({ index: Fixture });
  await fireEvent.press(screen.getByRole('button', { name: 'Einladung zurückziehen' }));
  expect(changeFriends).not.toHaveBeenCalled();
  expect(screen.getByText('Diese Einladung zurückziehen?')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: i18n.t('friends.confirm') }));
  expect(changeFriends).toHaveBeenCalledWith({ action: 'revoke' });
  expect(await screen.findByText('Einladung zurückgezogen.')).toBeTruthy();
  expect(screen.getByRole('button', { name: i18n.t('friends.createInvite') })).toBeEnabled();
});

it.each([
  ['de', 'Lernserie: 1 Tag · Liga pp', 'Lernserie: 5 Tage · Liga mp'],
  ['en-US', 'Learning streak: 1 day · League pp', 'Learning streak: 5 days · League mp'],
])('rendert Singular und Plural in %s', async (locale, one, many) => {
  await i18n.changeLanguage(locale);
  await renderRouter({ index: Fixture });
  expect(screen.getByText(one)).toBeTruthy();
  expect(screen.getByText(many)).toBeTruthy();
});
