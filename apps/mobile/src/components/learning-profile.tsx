import { ListGroup, ListItem } from '@harmonia/ui/native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { useAuthState } from '@/auth';
import { useDeviceState } from '@/state/device';
import { useLearningState } from '@/state/learning';
import { useMotivation } from '@/state/motivation';
import { usePlacementState } from '@/state/placement';
import { DeviceStatus } from './device-status';
import { Section } from './section';

/** Lernziele im Profil: Tagesziel, Erinnerung und Einstufung */
export function LearningProfile() {
  const { t } = useTranslation();
  const router = useRouter();
  const data = useDeviceState((s) => s.data);
  const owner = useAuthState((s) => s.session?.user.id ?? 'guest');
  const preferences = useMotivation((s) => (s.scope === owner ? s.data?.preferences : null));
  const learningReady = useLearningState((s) => s.phase === 'ready' && s.scope === owner);
  const placement = usePlacementState((s) => (learningReady ? s.data : null));
  if (!data) return null;
  const openPreferences = () => {
    router.push('/preferences');
  };
  return (
    <Section title={t('profile.learning')}>
      <ListGroup>
        <ListItem
          icon="target"
          label={t('onboarding.profileDaily')}
          value={t('onboarding.dailyOption', { count: preferences?.dailyGoal ?? 20 })}
          onPress={openPreferences}
        />
        <ListItem
          icon="bell"
          label={t('onboarding.profileReminder')}
          value={
            preferences?.reminderConsent
              ? t('onboarding.reminderOn', { time: preferences.reminderTime })
              : t('onboarding.reminderOff')
          }
          onPress={openPreferences}
        />
        <ListItem
          icon="path"
          label={t('onboarding.profilePlacement')}
          value={t(
            placement?.active
              ? 'placement.resume'
              : placement?.last
                ? 'placement.viewResult'
                : data.placement === 'requested'
                  ? 'onboarding.placementRequested'
                  : 'onboarding.placementLater',
          )}
          onPress={() => {
            router.push('/placement');
          }}
        />
        <ListItem
          icon="sliders"
          label={t('onboarding.profileEdit')}
          onPress={openPreferences}
          last
        />
      </ListGroup>
      <DeviceStatus />
    </Section>
  );
}
