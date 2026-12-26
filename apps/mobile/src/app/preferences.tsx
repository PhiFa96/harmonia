import { AppText, Button } from '@harmonia/ui/native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { Columns } from '@/components/columns';
import { DeviceStatus } from '@/components/device-status';
import { OnboardingChoices } from '@/components/onboarding-choices';
import { PlacementEntry } from '@/components/placement-entry';
import { ReminderControls } from '@/components/reminder-controls';
import { Section } from '@/components/section';
import { SubPage } from '@/components/sub-page';
import { useSetupOptions } from '@/components/use-setup-options';
import { updateOnboarding, useDeviceState } from '@/state/device';
import { changeMotivationPreferences, useMotivation } from '@/state/motivation';

/** Lernziele nachträglich ändern: dieselben Fragen wie in der Einrichtung, jede Antwort gilt sofort. */
export default function PreferencesScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const data = useDeviceState((s) => s.data);
  const dailyGoal = useMotivation((s) => s.data?.preferences.dailyGoal);
  const options = useSetupOptions();
  if (!data) return null;
  return (
    <SubPage title={t('onboarding.editTitle')} intro={t('onboarding.editBody')} spread>
      <Columns
        first={
          <>
            <Section title={t('onboarding.goalTitle')}>
              <OnboardingChoices
                label={t('onboarding.goalTitle')}
                selected={data.goal}
                options={options.goal.map(({ value, label, visual }) => ({ value, label, visual }))}
                onSelect={(goal) => {
                  updateOnboarding((d) => ({ ...d, goal }));
                }}
              />
            </Section>
            <Section title={t('onboarding.experienceTitle')}>
              <OnboardingChoices
                label={t('onboarding.experienceTitle')}
                selected={data.experience}
                options={options.experience.map(({ value, label, visual }) => ({
                  value,
                  label,
                  visual,
                }))}
                onSelect={(experience) => {
                  updateOnboarding((d) => ({ ...d, experience }));
                }}
              />
            </Section>
            <Section title={t('onboarding.profilePlacement')}>
              <OnboardingChoices
                label={t('onboarding.profilePlacement')}
                selected={data.placement}
                options={options.placement}
                onSelect={(placement) => {
                  updateOnboarding((d) => ({ ...d, placement }));
                }}
              />
              <AppText variant="footnote" tone="muted">
                {t('onboarding.placementHint')}
              </AppText>
              <PlacementEntry />
            </Section>
          </>
        }
        second={
          <>
            <Section title={t('onboarding.profileDaily')}>
              <OnboardingChoices
                label={t('onboarding.profileDaily')}
                selected={dailyGoal ?? data.dailyGoal}
                options={options.dailyGoal}
                onSelect={(next) => {
                  updateOnboarding((d) => ({ ...d, dailyGoal: next }));
                  void changeMotivationPreferences({ dailyGoal: next }).catch(() => undefined);
                }}
              />
            </Section>
            <ReminderControls />
          </>
        }
      />
      <DeviceStatus />
      <Button
        variant="ghost"
        label={t('onboarding.done')}
        onPress={() => {
          router.replace('/profile');
        }}
      />
    </SubPage>
  );
}
