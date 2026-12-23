import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import WithdrawalScreen from '@/app/withdraw';
import { UiProvider } from '@harmonia/ui/native';
import { i18n } from '@/i18n';

jest.mock('expo-router', () => ({ Stack: { Screen: () => null } }));
jest.mock('@/auth/config', () => ({
  configuredAuth: () => ({ url: 'https://abc.supabase.co', key: 'sb_publishable_test' }),
}));

beforeEach(async () => {
  await i18n.changeLanguage('de');
});
afterEach(() => {
  jest.restoreAllMocks();
});

it('offers „Widerruf bestätigen“ only after review and shows a receipt with time (§ 356a BGB)', async () => {
  const fetchMock = jest.spyOn(globalThis, 'fetch').mockResolvedValue(
    new Response(
      JSON.stringify({
        id: '7b0c2f0e-8f2a-4a43-9c35-0d5f2ad3b0a1',
        receivedAt: '2026-12-23T12:00:00.000Z',
        status: 'received',
      }),
      { status: 200 },
    ),
  );
  await render(
    <UiProvider scheme="light">
      <WithdrawalScreen />
    </UiProvider>,
  );
  expect(screen.queryByRole('button', { name: 'Widerruf bestätigen' })).toBeNull();
  await fireEvent.changeText(screen.getByLabelText('Vollständiger Name'), 'Erika Muster');
  await fireEvent.changeText(
    screen.getByLabelText('E-Mail-Adresse für die Eingangsbestätigung'),
    'erika@example.org',
  );
  await fireEvent.press(screen.getByRole('button', { name: 'Weiter' }));
  // Ohne Vertragsangabe keine Bestätigung.
  expect(screen.getByRole('alert')).toBeTruthy();
  await fireEvent.changeText(
    screen.getByLabelText('Welchen Vertrag widerrufst du?'),
    'Bestellung 4711',
  );
  await fireEvent.press(screen.getByRole('button', { name: 'Weiter' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Widerruf bestätigen' }));
  await waitFor(() => {
    expect(screen.getByText(/eingegangen am/)).toBeTruthy();
  });
  const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
  expect(url).toBe('https://abc.supabase.co/functions/v1/cancellation');
  const sent = JSON.parse(init.body as string) as { body: Record<string, string> };
  expect(sent.body).toMatchObject({
    kind: 'withdrawal',
    contract: 'Bestellung 4711',
    reason: '',
    date: 'earliest',
  });
});
