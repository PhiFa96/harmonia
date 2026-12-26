// Kontoseite und Firmendaten: Beide zeigen je nach Anmeldung etwas anderes.
import { UiProvider } from '@harmonia/ui/native';
import type { Session } from '@supabase/supabase-js';
import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';

import type { OperatorState } from '@/admin/operator';
import Account from '@/app/account';
import AdminOperator from '@/app/admin-operator';
import { useAuthState } from '@/auth';
import { i18n } from '@/i18n';
import { useSettings } from '@/state/settings';

const session = {
  user: { id: '70000000-0000-4000-8000-000000000001', email: 'own@example.test' },
} as Session;
let mockOperator: OperatorState;
jest.mock('@/auth', () => ({
  ...jest.requireActual<object>('@/auth'),
  getAuthClient: () => ({}),
}));
jest.mock('@/admin/operator', () => ({
  ...jest.requireActual<object>('@/admin/operator'),
  fetchOperator: () => Promise.resolve(mockOperator),
}));

function view(path: string) {
  return renderRouter(
    { account: Account, 'admin-operator': AdminOperator, profile: () => null },
    {
      initialUrl: path,
      wrapper: ({ children }) => <UiProvider scheme="light">{children}</UiProvider>,
    },
  );
}

beforeEach(async () => {
  mockOperator = { config: null, revision: 0, missing: null, admin: true };
  useAuthState.setState({ ready: true, session, error: false });
  useSettings.setState({ locale: 'de' });
  await i18n.changeLanguage('de');
});

it('Konto: Gäste lesen, was ein Konto bringt, und kommen zum Profil zurück', async () => {
  useAuthState.setState({ session: null });
  const app = await view('/account');
  expect(screen.getByText(/Als Gast bleibt dein Lernfortschritt auf diesem Gerät/)).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Zurück zum Profil' }));
  expect(app.getPathname()).toBe('/profile');
});

it('Konto: Angemeldet gibt es nur einen Weg weiter und keinen Text für Gäste', async () => {
  await view('/account');
  expect(screen.getByText('Du bist mit own@example.test angemeldet.')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Weiter' })).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Zurück zum Profil' })).toBeNull();
  expect(screen.queryByText(/Als Gast/)).toBeNull();
});

it('Firmendaten: Vor dem ersten Speichern fehlen die Pflichtangaben', async () => {
  await view('/admin-operator');
  const status = await screen.findByText(/^Für die Veröffentlichung fehlen noch:/);
  expect(status).toHaveTextContent(/Firmenname/);
  expect(status).toHaveTextContent(/Web-Adresse/);
  expect(screen.queryByText('Alle Pflichtangaben sind vorhanden.')).toBeNull();
});

it('Firmendaten: Den gespeicherten Stand beurteilt der Server', async () => {
  mockOperator = { ...mockOperator, revision: 3, missing: [] };
  await view('/admin-operator');
  expect(await screen.findByText('Alle Pflichtangaben sind vorhanden.')).toBeTruthy();
});

it('Firmendaten: Eine ungültige Eingabe nennt das Feld, nicht seinen Schlüssel', async () => {
  await view('/admin-operator');
  await fireEvent.changeText(
    await screen.findByLabelText('E-Mail für Impressum und Verträge'),
    'keine-mail',
  );
  await fireEvent.press(screen.getByRole('button', { name: 'Speichern' }));
  expect(screen.getByText(/^Bitte prüfe die Eingaben:/)).toHaveTextContent(
    /E-Mail für Impressum und Verträge$/,
  );
});
