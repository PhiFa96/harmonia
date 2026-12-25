import { SPACE } from '@harmonia/ui';
import { Button, Card } from '@harmonia/ui/native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { useAuthState } from '@/auth';
import { DeviceStatus } from '@/components/device-status';
import { EmailSignIn } from '@/components/email-sign-in';
import { SubPage } from '@/components/sub-page';
import { updateOnboarding, useDeviceState } from '@/state/device';

/** Konto: Anmeldung per E-Mail-Code; danach geht es dorthin zurück, wo man herkam. */
export default function AccountScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { paywall } = useLocalSearchParams<{ paywall?: string }>();
  const data = useDeviceState((s) => s.data);
  const signedIn = useAuthState((s) => s.session !== null);
  const fromPaywall = paywall === 'onboarding' || paywall === 'settings';
  const leaveAccount = () => {
    if (fromPaywall) router.replace({ pathname: '/paywall', params: { reason: paywall } });
    else router.replace('/profile');
  };
  return (
    <SubPage
      title={t(signedIn ? 'onboarding.profileAccount' : 'auth.title')}
      {...(signedIn ? {} : { intro: t('onboarding.localProgress') })}
    >
      <Card padding={SPACE.xl}>
        <EmailSignIn
          ageConfirmed={data?.ageConfirmed ?? false}
          onVerified={(accountId) => {
            updateOnboarding((d) => ({ ...d, account: 'email', accountId }));
            leaveAccount();
          }}
        />
      </Card>
      <DeviceStatus />
      {/* Angemeldet führt schon „Weiter“ auf der Karte dorthin zurück. */}
      {signedIn ? null : (
        <Button
          variant="ghost"
          label={t(fromPaywall ? 'paywall.title' : 'auth.back')}
          onPress={leaveAccount}
        />
      )}
    </SubPage>
  );
}
