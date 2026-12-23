import { useCallback, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import type { ParseKeys } from 'i18next';
import { LAYOUT, RADIUS, SPACE } from '@harmonia/ui';
import { AppText, Button, Card, useUiTheme } from '@harmonia/ui/native';
import { useAuthState } from '@/auth';
import { fetchOperator, saveOperator, useOperatorAdmin } from '@/admin/operator';
import type { OperatorState } from '@/admin/operator';
import { OPERATOR_FIELDS, validateOperatorConfig } from '@/legal/operator';
import type { OperatorConfig, OperatorField } from '@/legal/operator';

type Phase = 'loading' | 'ready' | 'noAccess' | 'signIn' | 'unavailable';
type Values = Record<string, string>;
const SECTIONS = ['brand', 'operator', 'contact', 'dataProtectionOfficer', 'web'] as const;
const fieldId = (field: OperatorField) => field.section + '.' + field.key;

function emptyConfig(): OperatorConfig {
  return validateOperatorConfig({
    version: 1,
    brand: { appName: 'Harmonia' },
    operator: Object.fromEntries(
      OPERATOR_FIELDS.filter((f) => f.section === 'operator').map((f) => [f.key, null]),
    ),
    contact: { supportEmail: null, privacyEmail: null },
    dataProtectionOfficer: { name: null, email: null },
    web: { publicOrigin: null },
  });
}
function toValues(config: OperatorConfig): Values {
  return Object.fromEntries(
    OPERATOR_FIELDS.map((field) => [
      fieldId(field),
      (config[field.section] as Record<string, string | null>)[field.key] ?? '',
    ]),
  );
}
function toConfig(values: Values): unknown {
  const config: Record<string, unknown> = { version: 1 };
  for (const section of SECTIONS) config[section] = {};
  for (const field of OPERATOR_FIELDS) {
    const value = (values[fieldId(field)] ?? '').trim();
    (config[field.section] as Record<string, string | null>)[field.key] = value || null;
  }
  return config;
}

/** Firmendaten bearbeiten, nur für Admin-Konten (ADR 0093). */
export default function AdminOperatorScreen() {
  const { t } = useTranslation(),
    // Feldschlüssel entstehen aus OPERATOR_FIELDS; check:i18n und der Test prüfen, dass es sie gibt.
    text = (key: string): string => t(key as unknown as ParseKeys),
    router = useRouter(),
    { colors } = useUiTheme(),
    session = useAuthState((s) => s.session);
  const [phase, setPhase] = useState<Phase>('loading'),
    [state, setState] = useState<OperatorState | null>(null),
    [values, setValues] = useState<Values>({}),
    [busy, setBusy] = useState(false),
    [notice, setNotice] = useState<string | null>(null);
  const load = useCallback(async () => {
    if (!session || session.user.is_anonymous) {
      setPhase('signIn');
      return;
    }
    setPhase('loading');
    setNotice(null);
    try {
      const next = await fetchOperator();
      useOperatorAdmin.setState({ owner: session.user.id, admin: next.admin });
      setState(next);
      setValues(toValues(next.config ?? emptyConfig()));
      setPhase(next.admin ? 'ready' : 'noAccess');
    } catch {
      setPhase('unavailable');
    }
  }, [session]);
  useEffect(() => {
    void load();
  }, [load]);
  const missingText = (missing: readonly string[]) =>
    missing.length
      ? t('operatorAdmin.missing', {
          fields: missing
            .map((id) => text(`operatorAdmin.field_${id.replace('.', '_')}`))
            .join(', '),
        })
      : t('operatorAdmin.complete');
  const save = async () => {
    if (!state || busy) return;
    let config: OperatorConfig;
    try {
      config = validateOperatorConfig(toConfig(values));
    } catch (error) {
      setNotice(t('operatorAdmin.invalid', { message: (error as Error).message }));
      return;
    }
    setBusy(true);
    setNotice(t('operatorAdmin.saving'));
    try {
      const result = await saveOperator(config, state.revision);
      if (result.kind === 'saved') {
        setState({ ...state, config, revision: result.revision, missing: result.missing });
        setNotice(t('operatorAdmin.saved', { revision: result.revision }));
      } else if (result.kind === 'conflict') setNotice(t('operatorAdmin.conflict'));
      else if (result.kind === 'invalid')
        setNotice(t('operatorAdmin.invalid', { message: result.message }));
      else setPhase('noAccess');
    } catch {
      setNotice(t('operatorAdmin.unavailable'));
    } finally {
      setBusy(false);
    }
  };
  return (
    <>
      <Stack.Screen options={{ headerShown: true, title: t('operatorAdmin.title') }} />
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.content}>
          <AppText variant="title1">{t('operatorAdmin.title')}</AppText>
          <AppText>{t('operatorAdmin.body')}</AppText>
          {phase === 'loading' ? (
            <AppText aria-live="polite">{t('operatorAdmin.loading')}</AppText>
          ) : null}
          {phase === 'signIn' ? (
            <>
              <AppText>{t('operatorAdmin.signIn')}</AppText>
              <Button
                label={t('auth.title')}
                onPress={() => {
                  router.push('/account');
                }}
              />
            </>
          ) : null}
          {phase === 'noAccess' ? (
            <AppText role="alert">{t('operatorAdmin.noAccess')}</AppText>
          ) : null}
          {phase === 'unavailable' ? (
            <>
              <AppText role="alert">{t('operatorAdmin.unavailable')}</AppText>
              <Button
                variant="secondary"
                label={t('operatorAdmin.reload')}
                onPress={() => void load()}
              />
            </>
          ) : null}
          {phase === 'ready' && state ? (
            <>
              <Card>
                <AppText>{missingText(state.missing ?? [])}</AppText>
                <AppText variant="footnote" tone="muted">
                  {t('operatorAdmin.buildHint')}
                </AppText>
              </Card>
              {SECTIONS.map((section) => (
                <Card key={section}>
                  <AppText variant="title3">{t(`operatorAdmin.section_${section}`)}</AppText>
                  {OPERATOR_FIELDS.filter((field) => field.section === section).map((field) => {
                    const id = fieldId(field),
                      label = text(`operatorAdmin.field_${field.section}_${field.key}`);
                    return (
                      <View key={id} style={styles.field}>
                        <AppText>
                          {label}
                          {field.required ? ' · ' + t('operatorAdmin.required') : ''}
                        </AppText>
                        {field.help ? (
                          <AppText variant="footnote" tone="muted">
                            {text(`operatorAdmin.help_${field.section}_${field.key}`)}
                          </AppText>
                        ) : null}
                        <TextInput
                          accessibilityLabel={label}
                          value={values[id] ?? ''}
                          editable={!busy}
                          onChangeText={(text) => {
                            setValues((previous) => ({ ...previous, [id]: text }));
                          }}
                          maxLength={200}
                          autoCapitalize={field.kind === 'text' ? 'sentences' : 'none'}
                          keyboardType={
                            field.kind === 'email'
                              ? 'email-address'
                              : field.kind === 'origin'
                                ? 'url'
                                : 'default'
                          }
                          style={[
                            styles.input,
                            {
                              borderColor: colors.borderStrong,
                              color: colors.text,
                              backgroundColor: colors.surface,
                            },
                          ]}
                        />
                      </View>
                    );
                  })}
                </Card>
              ))}
              <Button label={t('operatorAdmin.save')} disabled={busy} onPress={() => void save()} />
              <Button
                variant="ghost"
                label={t('operatorAdmin.reload')}
                disabled={busy}
                onPress={() => void load()}
              />
            </>
          ) : null}
          {notice ? <AppText aria-live="polite">{notice}</AppText> : null}
        </View>
      </ScrollView>
    </>
  );
}
const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: LAYOUT.screenPadding },
  content: { width: '100%', maxWidth: LAYOUT.maxContentWidth, alignSelf: 'center', gap: SPACE.m },
  field: { gap: SPACE.s, marginTop: SPACE.s },
  input: { borderWidth: 1, borderRadius: RADIUS.input, padding: SPACE.m },
});
