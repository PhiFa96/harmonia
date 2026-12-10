import { Button as MockButton, UiProvider } from '@harmonia/ui/native';
import Constants from 'expo-constants';
import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';
import Paywall from '@/app/paywall';
import Account from '@/app/account';
import { useAccess } from '@/access/state';
import { DEFAULT_ACCESS_POLICY, guestAccessStatus } from '@harmonia/content';
import { i18n } from '@/i18n';
import { useSettings } from '@/state/settings';
import type { BillingState } from '@/billing/controller';
jest.mock('expo-constants', () => {
  const actual = jest.requireActual<{ default: object }>('expo-constants');
  return { ...actual, __esModule: true, default: { ...actual.default, expoConfig: null } };
});
let mockState: BillingState;
let mockConfirmAccount: () => void;
jest.mock('@/components/email-sign-in', () => ({
  EmailSignIn: ({ onVerified }: { onVerified: (id: string) => void }) => (
    <MockButton
      label="Testkonto bestätigen"
      onPress={() => {
        mockConfirmAccount();
        onVerified('a');
      }}
    />
  ),
}));
const mockBuy = jest.fn<Promise<void>, [string, string]>(() => Promise.resolve());
jest.mock('@/billing/state', () => ({
  useBilling: () => mockState,
  purchaseBilling: (id: string, locale: string) => mockBuy(id, locale),
  restoreBilling: () => Promise.resolve(),
  refreshBilling: () => Promise.resolve(),
}));
const vars = [
  'EXPO_PUBLIC_LEGAL_TERMS_DE',
  'EXPO_PUBLIC_LEGAL_TERMS_EN',
  'EXPO_PUBLIC_LEGAL_PRIVACY_DE',
  'EXPO_PUBLIC_LEGAL_PRIVACY_EN',
  'EXPO_PUBLIC_LEGAL_IMPRINT',
  'EXPO_PUBLIC_LEGAL_WITHDRAWAL_DE',
  'EXPO_PUBLIC_LEGAL_WITHDRAWAL_EN',
];
function view(reason = 'settings') {
  return renderRouter(
    { paywall: Paywall, index: () => null, account: Account, subscription: () => null },
    {
      initialUrl: '/paywall?reason=' + reason,
      wrapper: ({ children }) => <UiProvider scheme="light">{children}</UiProvider>,
    },
  );
}
beforeEach(async () => {
  mockBuy.mockClear();
  mockState = {
    actor: 'a',
    phase: 'ready',
    busy: false,
    customer: { active: false, managementUrl: null },
    status: { configured: true, simulation: true, entitlements: [] },
    notice: null,
    offers: [
      { id: 'p:m', tier: 'premium', period: 'monthly', price: '9,99 €' },
      { id: 'p:y', tier: 'premium', period: 'annual', price: '99,00 €' },
    ],
  };
  Reflect.set(process.env, 'EXPO_PUBLIC_LEGAL_RELEASE_APPROVED', 'true');
  for (const name of vars) process.env[name] = 'https://example.invalid/legal';
  useAccess.setState({
    owner: 'a',
    loading: false,
    error: false,
    status: guestAccessStatus(
      { ...DEFAULT_ACCESS_POLICY, checkoutEnabled: true },
      null,
      Date.now(),
    ),
  });
  useSettings.setState({ locale: 'de' });
  await i18n.changeLanguage('de');
});
afterEach(() => {
  jest.restoreAllMocks();
  Reflect.deleteProperty(process.env, 'EXPO_PUBLIC_LEGAL_RELEASE_APPROVED');
  for (const name of vars) Reflect.deleteProperty(process.env, name);
});
it('uses store prices per period and only buys after an explicit choice', async () => {
  await view();
  expect(screen.getByText('9,99 € pro Monat')).toBeTruthy();
  expect(screen.queryByText('99,00 € pro Jahr')).toBeNull();
  expect(mockBuy).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByRole('button', { name: 'Jährlich' }));
  expect(screen.getByText('99,00 € pro Jahr')).toBeTruthy();
  await fireEvent.press(screen.getByRole('button', { name: 'Premium jährlich abonnieren' }));
  expect(mockBuy).toHaveBeenCalledWith('p:y', 'de');
});
it('disables checkout with missing legal bindings or closed policy', async () => {
  Reflect.deleteProperty(process.env, 'EXPO_PUBLIC_LEGAL_TERMS_EN');
  await view();
  expect(screen.getByRole('button', { name: 'Premium monatlich abonnieren' })).toBeDisabled();
  expect(mockBuy).not.toHaveBeenCalled();
});
it('closed server policy also blocks the purchase despite valid legal links', async () => {
  useAccess.setState({ status: guestAccessStatus(DEFAULT_ACCESS_POLICY, null, Date.now()) });
  await view();
  expect(screen.getByRole('button', { name: 'Premium monatlich abonnieren' })).toBeDisabled();
});
it('onboarding can be skipped without purchase or account', async () => {
  mockState = {
    ...mockState,
    actor: null,
    phase: 'guest',
    offers: [],
    status: null,
    customer: null,
  };
  const app = await view('onboarding');
  await fireEvent.press(screen.getByRole('button', { name: 'Gratis weiterlernen' }));
  expect(app.getPathname()).toBe('/');
  expect(mockBuy).not.toHaveBeenCalled();
});
it('offers a guest with depleted energy an account and returns to a purchasable paywall', async () => {
  jest.replaceProperty(Constants, 'expoConfig', {
    name: 'Harmonia',
    slug: 'harmonia',
    extra: { releaseScope: 'kern-v1' },
  });
  const account: BillingState = {
    ...mockState,
    status: { configured: true, simulation: false, entitlements: [] },
  };
  const current = guestAccessStatus(
    { ...DEFAULT_ACCESS_POLICY, checkoutEnabled: true },
    { balance: 0, refilledAt: Date.now(), revision: 1 },
    Date.now(),
  );
  mockState = { ...account, actor: null, phase: 'guest', offers: [], status: null };
  useAccess.setState({ owner: 'guest', status: current });
  mockConfirmAccount = () => {
    mockState = account;
    useAccess.setState({ owner: 'a', status: current });
  };
  const app = await view('limit');
  expect(screen.getByText('0 von 30 Energiepunkten')).toBeTruthy();
  expect(screen.getByText(i18n.t('paywall.energyLimited'))).toBeTruthy();
  expect(screen.queryByText(i18n.t('paywall.unavailable'))).toBeNull();
  expect(screen.queryByRole('button', { name: 'Premium monatlich abonnieren' })).toBeNull();

  await fireEvent.press(screen.getByRole('button', { name: 'Zum Konto' }));
  expect(app.getPathname()).toBe('/account');
  await fireEvent.press(screen.getByRole('button', { name: 'Testkonto bestätigen' }));
  expect(app.getPathname()).toBe('/paywall');
  await fireEvent.press(screen.getByRole('button', { name: 'Premium monatlich abonnieren' }));
  expect(mockBuy).toHaveBeenCalledWith('p:m', 'de');
  expect(screen.queryByText(i18n.t('paywall.reason_limit'))).toBeNull();
});
it.each(['de', 'en-US', 'en-GB'] as const)(
  'offers localized comparison and legal links in %s',
  async (locale) => {
    useSettings.setState({ locale });
    await i18n.changeLanguage(locale);
    await view('limit');
    expect(screen.getByText(i18n.t('paywall.compare'))).toBeTruthy();
    expect(screen.getByText(i18n.t('paywall.reason_limit'))).toBeTruthy();
    expect(screen.getByRole('button', { name: i18n.t('paywall.privacy') })).toBeTruthy();
    expect(screen.getByText(i18n.t('paywall.maxPreparing'))).toBeTruthy();
  },
);
