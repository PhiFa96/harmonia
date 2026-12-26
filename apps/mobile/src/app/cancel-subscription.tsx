import { useRef, useState } from 'react';
import { Linking, Platform, Share, StyleSheet } from 'react-native';
import Constants from 'expo-constants';
import { randomUUID } from 'expo-crypto';
import { useTranslation } from 'react-i18next';
import { SPACE } from '@harmonia/ui';
import { AppText, Button, Card, Segments, TextField } from '@harmonia/ui/native';
import { cancellationBodySchema, cancellationReceiptSchema } from '@harmonia/content';
import type { CancellationBody } from '@harmonia/content';
import { configuredAuth } from '@/auth/config';
import { OnboardingChoices } from '@/components/onboarding-choices';
import { Section } from '@/components/section';
import { SubPage } from '@/components/sub-page';
import { SummaryRows } from '@/components/summary-rows';
import { legalConfig } from '@/legal/config';
import { useLocale } from '@/i18n';

const KINDS = ['ordinary', 'extraordinary'] as const;

/** Kündigung nach § 312k BGB ohne Anmeldung: Angaben, Übersicht, „Jetzt kündigen“, Eingangsbeleg */
export default function CancellationScreen() {
  const { t } = useTranslation(),
    locale = useLocale();
  const core = Constants.expoConfig?.extra?.['releaseScope'] === 'kern-v1';
  const tiers = core ? (['premium'] as const) : (['premium', 'max'] as const);
  const [form, setForm] = useState<CancellationBody>({
    name: '',
    email: '',
    contract: '',
    tier: 'premium',
    kind: 'ordinary',
    reason: '',
    date: 'earliest',
    locale,
  });
  const [review, setReview] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState<'schema' | 'send' | null>(null),
    [receipt, setReceipt] = useState<ReturnType<typeof cancellationReceiptSchema.parse> | null>(
      null,
    );
  const request = useRef<{ id: string; body: CancellationBody } | null>(null),
    lock = useRef(false);
  const change = (key: keyof CancellationBody, value: string) => {
    setForm((previous) => ({ ...previous, [key]: value }));
    request.current = null;
    setError(null);
  };
  const check = () => {
    const parsed = cancellationBodySchema.safeParse(form);
    if (!parsed.success) {
      setError('schema');
      return;
    }
    setForm(parsed.data);
    setReview(true);
    setError(null);
  };
  const submit = async () => {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError(null);
    request.current ??= { id: randomUUID(), body: cancellationBodySchema.parse(form) };
    try {
      const config = configuredAuth();
      if (!config) throw new Error('Cancellation unavailable');
      const response = await fetch(config.url + '/functions/v1/cancellation', {
        method: 'POST',
        headers: { apikey: config.key, 'Content-Type': 'application/json' },
        body: JSON.stringify(request.current),
        signal: AbortSignal.timeout(15000),
      });
      if (!response.ok) throw new Error('Cancellation unavailable');
      setReceipt(cancellationReceiptSchema.parse(await response.json()));
    } catch {
      setError('send');
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };
  const summary = () =>
    [
      t('cancellation.title'),
      t('cancellation.name') + ': ' + form.name,
      t('cancellation.email') + ': ' + form.email,
      t('cancellation.contract') + ': ' + form.contract,
      t(`billing.tier_${form.tier}`),
      t(`cancellation.${form.kind}`),
      t('cancellation.date') +
        ': ' +
        (form.date === 'earliest' ? t('cancellation.earliest') : form.date),
      form.reason,
    ]
      .filter(Boolean)
      .join('\n');
  const download = () => {
    if (!receipt) return;
    const text =
      summary() +
      '\n' +
      t('cancellation.receipt', { id: receipt.id, time: receipt.receivedAt }) +
      '\n' +
      t('cancellation.receivedBody');
    if (Platform.OS === 'web') {
      const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = 'harmonia-cancellation-' + receipt.id + '.txt';
      a.click();
      setTimeout(() => {
        URL.revokeObjectURL(url);
      }, 1000);
    } else
      void Share.share({ message: text }).catch(() => {
        setError('send');
      });
  };
  const input = (key: 'name' | 'email' | 'contract' | 'reason' | 'date') => (
    <TextField
      key={key}
      label={t(`cancellation.${key}`)}
      value={key === 'date' && form.date === 'earliest' ? '' : form[key]}
      {...(key === 'date'
        ? { hint: t('cancellation.dateBody'), placeholder: t('cancellation.earliest') }
        : {})}
      onChangeText={(value) => {
        change(key, value);
      }}
      maxLength={key === 'reason' ? 2000 : key === 'name' ? 200 : 256}
      keyboardType={key === 'email' ? 'email-address' : 'default'}
      autoCapitalize={key === 'email' ? 'none' : 'sentences'}
      autoComplete={key === 'email' ? 'email' : key === 'name' ? 'name' : 'off'}
      multiline={key === 'reason'}
    />
  );
  const details = (
    <SummaryRows
      rows={[
        [t('cancellation.name'), form.name],
        [t('cancellation.email'), form.email],
        [t('cancellation.contract'), form.contract],
        [t('cancellation.product'), t(`billing.tier_${form.tier}`)],
        [t('cancellation.kind'), t(`cancellation.${form.kind}`)],
        [t('cancellation.reason'), form.reason],
        [t('cancellation.date'), form.date === 'earliest' ? t('cancellation.earliest') : form.date],
      ]}
    />
  );
  const config = legalConfig();
  const privacyUrl = locale === 'de' ? config.privacyDe : config.privacyEn;
  return (
    <SubPage title={t('cancellation.title')} intro={t('cancellation.body')}>
      {receipt ? (
        <Card style={styles.card}>
          <AppText variant="title2">{t('cancellation.received')}</AppText>
          <AppText>
            {t('cancellation.receipt', {
              id: receipt.id,
              time: new Date(receipt.receivedAt).toLocaleString(locale),
            })}
          </AppText>
          <AppText>{t('cancellation.receivedBody')}</AppText>
          {details}
          <Button label={t('cancellation.download')} onPress={download} />
        </Card>
      ) : review ? (
        <>
          <Card style={styles.card}>
            <AppText variant="title2">{t('cancellation.review')}</AppText>
            {details}
            <AppText>{t('cancellation.reviewBody')}</AppText>
          </Card>
          <Button label={t('cancellation.submit')} disabled={busy} onPress={() => void submit()} />
          <Button
            variant="ghost"
            label={t('cancellation.edit')}
            disabled={busy}
            onPress={() => {
              setReview(false);
            }}
          />
        </>
      ) : (
        <>
          <Card style={styles.card}>
            {input('name')}
            {input('email')}
            {input('contract')}
            {tiers.length > 1 ? (
              <Section title={t('cancellation.product')}>
                <Segments
                  label={t('cancellation.product')}
                  options={tiers.map((tier) => ({ value: tier, label: t(`billing.tier_${tier}`) }))}
                  selected={form.tier}
                  onSelect={(tier) => {
                    change('tier', tier);
                  }}
                />
              </Section>
            ) : null}
            <Section title={t('cancellation.kind')}>
              <OnboardingChoices
                label={t('cancellation.kind')}
                options={KINDS.map((kind) => ({ value: kind, label: t(`cancellation.${kind}`) }))}
                selected={form.kind === 'extraordinary' ? 'extraordinary' : 'ordinary'}
                onSelect={(kind) => {
                  change('kind', kind);
                }}
              />
            </Section>
            {form.kind === 'extraordinary' ? input('reason') : null}
            {input('date')}
            <Button
              variant="secondary"
              size="medium"
              label={t('cancellation.earliest')}
              selected={form.date === 'earliest'}
              onPress={() => {
                change('date', 'earliest');
              }}
            />
          </Card>
          <Button label={t('cancellation.continue')} onPress={check} />
        </>
      )}
      {error ? (
        <AppText role="alert" tone="danger">
          {t(`cancellation.error_${error}`)}
        </AppText>
      ) : null}
      {busy ? <AppText aria-live="polite">{t('cancellation.sending')}</AppText> : null}
      {privacyUrl ? (
        <Button
          variant="ghost"
          label={t('paywall.privacy')}
          onPress={() => {
            void Linking.openURL(privacyUrl).catch(() => {
              setError('send');
            });
          }}
        />
      ) : null}
    </SubPage>
  );
}
const styles = StyleSheet.create({ card: { gap: SPACE.l } });
