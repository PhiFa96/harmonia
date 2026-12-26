import { AppText, Card } from '@harmonia/ui/native';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { ProblemCard } from './problem-card';

const TEXTS = {
  auth: 'tutor.error_auth',
  unconfigured: 'tutor.error_unconfigured',
  unavailable: 'tutor.error_unavailable',
  configuration: 'tutor.error_unavailable',
  subscription: 'tutor.error_subscription',
  quota: 'tutor.error_quota',
  rate: 'tutor.error_rate',
  budget: 'tutor.error_budget',
  busy: 'tutor.error_busy',
  context: 'tutor.error_context',
  conflict: 'tutor.error_context',
  deleted: 'tutor.error_deleted',
  content: 'tutor.error_content',
  network: 'tutor.error_network',
  interrupted: 'tutor.error_network',
  cancelled: 'tutor.error_cancelled',
  protocol: 'tutor.error_protocol',
  history: 'tutor.error_history',
  storage: 'tutor.error_storage',
  attempt_required: 'tutor.error_attempt_required',
  attempt_invalid: 'tutor.error_attempt_invalid',
  attempt_expired: 'tutor.error_attempt_expired',
} as const;

/** Text zu einer Meldung des Servers; Unbekanntes gilt als unterbrochene Verbindung. */
export function tutorErrorKey(code: string): (typeof TEXTS)[keyof typeof TEXTS] {
  return code in TEXTS ? TEXTS[code as keyof typeof TEXTS] : 'tutor.error_network';
}

/** Danach geht es nur mit einem neuen Gespräch weiter. */
export function isFinalTutorError(code: string): boolean {
  return ['context', 'conflict', 'deleted', 'content'].includes(code);
}

/** Warum die letzte Frage nicht oder nur halb beantwortet wurde, am Ende des Gesprächs */
export function TutorNotice({
  error,
  onNew,
  onReload,
}: {
  readonly error: string;
  readonly onNew: () => void;
  /** Gesetzt, wenn schon das Öffnen des Gesprächs gescheitert ist */
  readonly onReload?: (() => void) | undefined;
}) {
  const { t } = useTranslation();
  const text = t(tutorErrorKey(error));
  // Selbst gestoppt ist kein Fehler.
  if (error === 'cancelled')
    return (
      <Card>
        <AppText variant="small" tone="muted">
          {text}
        </AppText>
      </Card>
    );
  const action =
    error === 'auth'
      ? {
          icon: 'person' as const,
          label: t('tutor.signIn'),
          onPress: () => {
            router.push('/account');
          },
        }
      : isFinalTutorError(error)
        ? { icon: 'plus' as const, label: t('tutor.newChat'), onPress: onNew }
        : onReload
          ? { icon: 'refresh' as const, label: t('report.retry'), onPress: onReload }
          : undefined;
  return (
    <ProblemCard text={text} {...(action ? { action: { ...action, disabled: false } } : {})} />
  );
}
