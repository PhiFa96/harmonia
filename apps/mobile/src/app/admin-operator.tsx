import { useCallback, useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import type { ParseKeys } from 'i18next';
import { SPACE } from '@harmonia/ui';
import { AppText, Button, Card, TextField } from '@harmonia/ui/native';
import { useAuthState } from '@/auth';
import { fetchOperator, saveOperator, useOperatorAdmin } from '@/admin/operator';
import type { OperatorState } from '@/admin/operator';
import { DockBar, Docked } from '@/components/action-dock';
import { Section } from '@/components/section';
import { SubPage } from '@/components/sub-page';
import { OPERATOR_FIELDS, operatorReleaseMissing, validateOperatorConfig } from '@/legal/operator';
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
  const label = (id: string) => text(`operatorAdmin.field_${id.replace('.', '_')}`);
  const missingText = (missing: readonly string[]) =>
    missing.length
      ? t('operatorAdmin.missing', { fields: missing.map(label).join(', ') })
      : t('operatorAdmin.complete');
  /** Die Prüfung nennt das Feld als `section.key`; hier steht seine Beschriftung. */
  const invalidText = (message: string) =>
    t('operatorAdmin.invalid', {
      message: OPERATOR_FIELDS.map(fieldId).reduce(
        (result, id) => result.replace(id, label(id)),
        message,
      ),
    });
  const save = async () => {
    if (!state || busy) return;
    let config: OperatorConfig;
    try {
      config = validateOperatorConfig(toConfig(values));
    } catch (error) {
      setNotice(invalidText((error as Error).message));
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
      else if (result.kind === 'invalid') setNotice(invalidText(result.message));
      else setPhase('noAccess');
    } catch {
      setNotice(t('operatorAdmin.unavailable'));
    } finally {
      setBusy(false);
    }
  };
  return (
    <SubPage title={t('operatorAdmin.title')} intro={t('operatorAdmin.body')}>
      {phase === 'loading' ? (
        <AppText tone="muted" aria-live="polite">
          {t('operatorAdmin.loading')}
        </AppText>
      ) : null}
      {phase === 'signIn' ? (
        <Card style={styles.card}>
          <AppText>{t('operatorAdmin.signIn')}</AppText>
          <Button
            label={t('auth.title')}
            onPress={() => {
              router.push('/account');
            }}
          />
        </Card>
      ) : null}
      {phase === 'noAccess' ? (
        <Card>
          <AppText role="alert">{t('operatorAdmin.noAccess')}</AppText>
        </Card>
      ) : null}
      {phase === 'unavailable' ? (
        <Card style={styles.card}>
          <AppText role="alert">{t('operatorAdmin.unavailable')}</AppText>
          <Button
            variant="secondary"
            label={t('operatorAdmin.reload')}
            onPress={() => void load()}
          />
        </Card>
      ) : null}
      {phase === 'ready' && state ? (
        <>
          <Card style={styles.missing}>
            {/* Vor dem ersten Speichern kennt der Server keinen Stand, dann fehlt noch alles. */}
            <AppText>
              {missingText(state.missing ?? operatorReleaseMissing(state.config ?? emptyConfig()))}
            </AppText>
            <AppText variant="footnote" tone="muted">
              {t('operatorAdmin.buildHint')}
            </AppText>
          </Card>
          {SECTIONS.map((section) => (
            <Section key={section} title={t(`operatorAdmin.section_${section}`)}>
              <Card style={styles.card}>
                {OPERATOR_FIELDS.filter((field) => field.section === section).map((field) => {
                  const id = fieldId(field);
                  return (
                    <TextField
                      key={id}
                      label={text(`operatorAdmin.field_${field.section}_${field.key}`)}
                      {...(field.required ? { detail: t('operatorAdmin.required') } : {})}
                      {...(field.help
                        ? { hint: text(`operatorAdmin.help_${field.section}_${field.key}`) }
                        : {})}
                      value={values[id] ?? ''}
                      editable={!busy}
                      onChangeText={(value) => {
                        setValues((previous) => ({ ...previous, [id]: value }));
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
                    />
                  );
                })}
              </Card>
            </Section>
          ))}
          <Button
            variant="ghost"
            label={t('operatorAdmin.reload')}
            disabled={busy}
            onPress={() => void load()}
          />
          <Docked>
            <DockBar>
              {notice ? <AppText aria-live="polite">{notice}</AppText> : null}
              <Button label={t('operatorAdmin.save')} disabled={busy} onPress={() => void save()} />
            </DockBar>
          </Docked>
        </>
      ) : null}
    </SubPage>
  );
}
const styles = StyleSheet.create({
  card: { gap: SPACE.l },
  missing: { gap: SPACE.xs },
});
