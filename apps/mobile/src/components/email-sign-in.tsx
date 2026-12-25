import { useEffect, useRef, useState } from 'react';
import type { TextInputInstance } from 'react-native';
import { Platform, StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import { SPACE, TYPOGRAPHY } from '@harmonia/ui';
import { AppText, Button, TextField } from '@harmonia/ui/native';
import { useLocale } from '@/i18n';
import { OAuthSignIn } from './oauth-sign-in';
import { captureGuestProfile } from '@/state/profile';
import {
  getAuthClient,
  sendEmailCode,
  validEmail,
  verifyEmailCode,
  useAuthState,
  initializeAuth,
  signOutDevice,
} from '@/auth';

/** Anmeldung per E-Mail-Code, ohne eigene Fläche: Seiten setzen sie auf eine Karte, der Dialog direkt. */
export function EmailSignIn({
  ageConfirmed,
  onVerified,
  reauthenticate = false,
}: {
  readonly ageConfirmed: boolean;
  readonly onVerified: (userId: string) => void;
  readonly reauthenticate?: boolean;
}) {
  const { t } = useTranslation(),
    locale = useLocale(),
    auth = useAuthState();
  const [email, setEmail] = useState(reauthenticate ? (auth.session?.user.email ?? '') : ''),
    [code, setCode] = useState(''),
    [sentTo, setSentTo] = useState<string | null>(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState<
      'invalidEmail' | 'invalidCode' | 'sendError' | 'verifyError' | null
    >(null),
    [availableAt, setAvailableAt] = useState(0),
    [remaining, setRemaining] = useState(0);
  const mounted = useRef(true),
    request = useRef(false),
    input = useRef<TextInputInstance>(null);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  useEffect(() => {
    if (!availableAt) return;
    const tick = () => {
      setRemaining(Math.max(0, Math.ceil((availableAt - Date.now()) / 1000)));
    };
    tick();
    const interval = setInterval(tick, 1000);
    return () => {
      clearInterval(interval);
    };
  }, [availableAt]);
  useEffect(() => {
    if (sentTo) input.current?.focus();
  }, [sentTo]);
  let configured = false;
  try {
    configured = getAuthClient() !== null;
  } catch {
    /* Ungültige Konfiguration wird ohne Geheimnisse als nicht verfügbar angezeigt. */
  }
  if (!configured) return <AppText>{t('auth.unavailable')}</AppText>;
  if (auth.error)
    return (
      <View style={styles.form}>
        <AppText tone="danger">{t('auth.sessionError')}</AppText>
        <Button
          label={t('onboarding.retry')}
          onPress={() => {
            void initializeAuth();
          }}
        />
      </View>
    );
  if (!auth.ready) return <AppText aria-live="polite">{t('onboarding.loading')}</AppText>;
  if (auth.session && !reauthenticate)
    return (
      <View style={styles.form}>
        <AppText>{t('auth.signedIn', { email: auth.session.user.email ?? '' })}</AppText>
        <Button
          label={t('onboarding.continue')}
          disabled={!ageConfirmed}
          onPress={() => {
            if (ageConfirmed && auth.session) onVerified(auth.session.user.id);
          }}
        />
      </View>
    );
  const send = async () => {
    if (request.current || !ageConfirmed || remaining > 0) return;
    const address = (sentTo ?? email).trim();
    if (!validEmail(address)) {
      setError('invalidEmail');
      return;
    }
    request.current = true;
    setBusy(true);
    setError(null);
    try {
      if (reauthenticate && address !== auth.session?.user.email)
        throw new Error('Reauthentication account mismatch');
      if (reauthenticate) await sendEmailCode(address, locale, true);
      else await sendEmailCode(address, locale);
      if (mounted.current) {
        setSentTo(address);
        setCode('');
        setAvailableAt(Date.now() + 60_000);
        setRemaining(60);
      }
    } catch {
      if (mounted.current) setError('sendError');
    } finally {
      request.current = false;
      if (mounted.current) setBusy(false);
    }
  };
  const verify = async () => {
    if (request.current || !ageConfirmed || !sentTo) return;
    if (!/^\d{6}$/.test(code)) {
      setError('invalidCode');
      return;
    }
    request.current = true;
    setBusy(true);
    setError(null);
    try {
      if (!reauthenticate) await captureGuestProfile();
      const session = await verifyEmailCode(sentTo, code);
      if (reauthenticate && session.user.id !== auth.session?.user.id) {
        await signOutDevice();
        throw new Error('Reauthentication account mismatch');
      }
      if (mounted.current) onVerified(session.user.id);
    } catch {
      if (mounted.current) setError('verifyError');
    } finally {
      request.current = false;
      if (mounted.current) setBusy(false);
    }
  };
  // Steht direkt unter dem Feld, um das es geht.
  const problem = error ? (
    <AppText role="alert" tone="danger">
      {t(`auth.${error}`)}
    </AppText>
  ) : null;
  return (
    <View style={styles.form}>
      {reauthenticate ? null : <OAuthSignIn ageConfirmed={ageConfirmed} onVerified={onVerified} />}
      {sentTo ? (
        <>
          <View style={styles.sent}>
            <AppText aria-live="polite">{t('auth.sent')}</AppText>
            <AppText variant="small">{sentTo}</AppText>
          </View>
          <TextField
            ref={input}
            testID="email-code"
            label={t('auth.code')}
            value={code}
            onChangeText={setCode}
            editable={!busy}
            keyboardType="number-pad"
            autoComplete="one-time-code"
            textContentType="oneTimeCode"
            maxLength={6}
            inputStyle={styles.code}
            onSubmitEditing={() => {
              void verify();
            }}
          />
          {problem}
          <Button
            label={t(busy ? 'auth.verifying' : 'auth.verify')}
            disabled={busy || !ageConfirmed}
            onPress={() => {
              void verify();
            }}
          />
          <Button
            variant="ghost"
            size="medium"
            label={remaining ? t('auth.resendWait', { seconds: remaining }) : t('auth.resend')}
            disabled={busy || !ageConfirmed || remaining > 0}
            onPress={() => {
              void send();
            }}
          />
          <Button
            variant="ghost"
            size="medium"
            label={t('auth.changeEmail')}
            disabled={busy}
            onPress={() => {
              setSentTo(null);
              setCode('');
              setError(null);
            }}
          />
        </>
      ) : (
        <>
          <TextField
            testID="email-address"
            label={t('auth.email')}
            placeholder={t('auth.emailPlaceholder')}
            value={email}
            onChangeText={setEmail}
            editable={!busy && !reauthenticate}
            keyboardType="email-address"
            autoComplete="email"
            textContentType="emailAddress"
            autoCapitalize="none"
            autoCorrect={false}
            maxLength={254}
            {...(Platform.OS === 'web' ? { inputMode: 'email' as const } : {})}
            onSubmitEditing={() => {
              void send();
            }}
          />
          {problem}
          <AppText variant="footnote" tone="muted">
            {t('auth.privacy')}
          </AppText>
          <Button
            label={t(busy ? 'auth.sending' : 'auth.send')}
            disabled={busy || !ageConfirmed || remaining > 0}
            onPress={() => {
              void send();
            }}
          />
        </>
      )}
      {!ageConfirmed ? (
        <AppText variant="footnote" tone="muted">
          {t('auth.ageHint')}
        </AppText>
      ) : null}
    </View>
  );
}
const styles = StyleSheet.create({
  form: { gap: SPACE.m },
  sent: { gap: SPACE.xs },
  // Sechs Ziffern stehen groß und weit wie auf einem Beleg, damit man sie leicht vergleicht.
  code: { ...TYPOGRAPHY.title1, letterSpacing: 8, textAlign: 'center' },
});
