import { AppText, Button, Card, ListGroup, ListItem } from '@harmonia/ui/native';
import { SPACE } from '@harmonia/ui';
import { useTranslation } from 'react-i18next';
import { Linking, StyleSheet } from 'react-native';

import { useAuthState } from '@/auth';
import { setPrivacyConsent, usePrivacy } from '@/privacy/state';
import { optInReminders, reconcileReminders } from '@/reminders';
import { updateOnboarding } from '@/state/device';
import { changeMotivationPreferences, useMotivation } from '@/state/motivation';
import { OnboardingChoices } from './onboarding-choices';
import { Section } from './section';

const TIMES = ['17:00', '18:00', '19:00', '20:00'] as const;

/** Lernerinnerungen: ein Schalter, danach die Uhrzeit und der Stand der Systemberechtigung */
export function ReminderControls() {
  const { t } = useTranslation();
  const state = useMotivation();
  const auth = useAuthState();
  const privacy = usePrivacy();
  if (state.phase !== 'ready' || state.scope !== (auth.session?.user.id ?? 'guest') || !state.data)
    return null;
  const p = state.data.preferences;
  const retireFailed =
    (state.retirePending || (!p.reminderConsent && state.data.server?.remoteReminders)) &&
    state.sync === 'error';
  return (
    <Section title={t('motivation.remindersTitle')}>
      {state.writeError ? (
        <AppText role="alert" tone="danger">
          {t('motivation.writeError')}
        </AppText>
      ) : null}
      <AppText tone="muted">{t('motivation.remindersBody')}</AppText>
      <ListGroup>
        <ListItem
          icon="bell"
          label={t('motivation.remindersEnabled')}
          toggle={{
            value: p.reminderConsent && privacy.choices.push,
            onValueChange: (value) => {
              if (!value || state.permission === 'unsupported' || state.memory) {
                updateOnboarding((d) => ({ ...d, reminderConsent: value }));
                void (!value ? Promise.resolve() : setPrivacyConsent('push', true))
                  .then(() => changeMotivationPreferences({ reminderConsent: value }))
                  .then(() => reconcileReminders())
                  .catch(() => undefined);
              } else void optInReminders();
            },
          }}
          last
        />
      </ListGroup>
      {state.permission === 'unsupported' ? (
        <AppText variant="footnote" tone="muted">
          {t('motivation.webReminders')}
        </AppText>
      ) : state.memory ? (
        <AppText variant="footnote" tone="muted">
          {t('motivation.memoryReminders')}
        </AppText>
      ) : (
        <>
          {state.permission === 'denied' ? (
            <Card style={styles.denied}>
              <AppText>{t('motivation.permissionDenied')}</AppText>
              <Button
                size="medium"
                label={t('motivation.openSettings')}
                variant="secondary"
                onPress={() => {
                  void Linking.openSettings().catch(() => undefined);
                }}
              />
            </Card>
          ) : null}
          {p.reminderConsent && state.permission !== 'granted' ? (
            <Button
              label={t('motivation.allowNotifications')}
              onPress={() => {
                void optInReminders();
              }}
            />
          ) : null}
          {p.reminderConsent && state.permission === 'granted' ? (
            <AppText variant="footnote" tone="muted">
              {t(
                state.data.server?.remoteReminders
                  ? 'motivation.remoteReminder'
                  : 'motivation.localReminder',
              )}
            </AppText>
          ) : null}
        </>
      )}
      {p.reminderConsent ? (
        <OnboardingChoices
          label={t('onboarding.reminderTime')}
          selected={p.reminderTime}
          columns={2}
          options={TIMES.map((value) => ({
            value,
            label: t('onboarding.timeOption', { time: value }),
          }))}
          onSelect={(value) => {
            const reminderTime = TIMES.find((time) => time === value) ?? '18:00';
            updateOnboarding((d) => ({ ...d, reminderTime }));
            void changeMotivationPreferences({ reminderTime }).catch(() => undefined);
          }}
        />
      ) : null}
      {state.notificationError ? (
        <AppText tone="danger">{t('motivation.notificationError')}</AppText>
      ) : null}
      {retireFailed ? <AppText tone="danger">{t('motivation.retirePending')}</AppText> : null}
    </Section>
  );
}

const styles = StyleSheet.create({ denied: { gap: SPACE.m } });
