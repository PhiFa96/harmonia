import { AppText, Button, ListGroup, ListItem } from '@harmonia/ui/native';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { refreshOperatorAdmin, useOperatorAdmin } from '@/admin/operator';
import { signOutDevice, useAuthState } from '@/auth';
import { updateOnboarding, useDeviceState } from '@/state/device';
import { Section } from './section';

/** Konto, Abonnement, Datenschutz und Recht im Profil */
export function AccountSection() {
  const { t } = useTranslation();
  const router = useRouter();
  const session = useAuthState((s) => s.session);
  const signedOut = useDeviceState((s) => s.data?.account === 'email');
  const user = session?.user.id ?? null;
  const operatorAdmin = useOperatorAdmin((s) => s.admin && s.owner === user);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    void refreshOperatorAdmin();
  }, [user]);
  const logout = async () => {
    setBusy(true);
    setFailed(false);
    try {
      await signOutDevice();
      updateOnboarding((d) => ({ ...d, account: 'guest', accountId: null }));
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };
  return (
    <Section title={t('profile.account')}>
      <ListGroup>
        <ListItem
          icon="person"
          label={t('onboarding.profileAccount')}
          value={
            session
              ? t('onboarding.signedIn', { email: session.user.email ?? '' })
              : t(signedOut ? 'onboarding.signedOut' : 'onboarding.guestLabel')
          }
          onPress={() => {
            router.push('/account');
          }}
        />
        <ListItem
          icon="crown"
          label={t('billing.title')}
          onPress={() => {
            router.push('/subscription');
          }}
        />
        <ListItem
          icon="lock"
          label={t('privacy.title')}
          onPress={() => {
            router.push('/privacy');
          }}
        />
        <ListItem
          icon="document"
          label={t('legal.title')}
          onPress={() => {
            router.push('/legal');
          }}
          last={!operatorAdmin}
        />
        {operatorAdmin ? (
          <ListItem
            icon="pencil"
            label={t('operatorAdmin.entry')}
            onPress={() => {
              router.push('/admin-operator');
            }}
            last
          />
        ) : null}
      </ListGroup>
      {session ? (
        <Button
          variant="ghost"
          size="medium"
          label={t('auth.signOut')}
          disabled={busy}
          onPress={() => {
            void logout();
          }}
        />
      ) : null}
      {failed ? (
        <AppText role="alert" tone="danger">
          {t('auth.signOutError')}
        </AppText>
      ) : null}
    </Section>
  );
}
