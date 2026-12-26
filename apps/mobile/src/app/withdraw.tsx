import Constants from 'expo-constants';
import { useRef, useState } from 'react';
import { Linking, Platform, Share, StyleSheet } from 'react-native';
import { randomUUID } from 'expo-crypto';
import { useTranslation } from 'react-i18next';
import { SPACE } from '@harmonia/ui';
import { AppText, Button, Card, Segments, TextField } from '@harmonia/ui/native';
import { cancellationBodySchema, cancellationReceiptSchema } from '@harmonia/content';
import type { CancellationBody } from '@harmonia/content';
import { configuredAuth } from '@/auth/config';
import { Section } from '@/components/section';
import { SubPage } from '@/components/sub-page';
import { SummaryRows } from '@/components/summary-rows';
import { legalConfig } from '@/legal/config';
import { useLocale } from '@/i18n';

type Receipt = ReturnType<typeof cancellationReceiptSchema.parse>;

/**
 * Widerrufsfunktion nach § 356a BGB (ADR 0093): Schaltfläche „Vertrag widerrufen“,
 * Angaben zu Name, Vertrag und E-Mail, Bestätigung „Widerruf bestätigen“ und
 * Eingangsbestätigung mit Inhalt, Datum und Uhrzeit. Nutzt die Eingangsstelle der Kündigung.
 */
export default function WithdrawalScreen() {
  const { t } = useTranslation(),
    locale = useLocale();
  const core = Constants.expoConfig?.extra?.['releaseScope'] === 'kern-v1';
  const tiers = core ? (['premium'] as const) : (['premium', 'max'] as const);
  const [form, setForm] = useState<CancellationBody>({
    name: '',
    email: '',
    contract: '',
    tier: 'premium',
    kind: 'withdrawal',
    reason: '',
    date: 'earliest',
    locale,
  });
  const [review, setReview] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState<'schema' | 'send' | null>(null),
    [receipt, setReceipt] = useState<Receipt | null>(null);
  const request = useRef<{ id: string; body: CancellationBody } | null>(null),
    lock = useRef(false);
  const change = (key: 'name' | 'email' | 'contract' | 'tier', value: string) => {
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
      if (!config) throw new Error('Withdrawal unavailable');
      const response = await fetch(config.url + '/functions/v1/cancellation', {
        method: 'POST',
        headers: { apikey: config.key, 'Content-Type': 'application/json' },
        body: JSON.stringify(request.current),
        signal: AbortSignal.timeout(15000),
      });
      if (!response.ok) throw new Error('Withdrawal unavailable');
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
      t('withdrawal.declaration'),
      t('withdrawal.name') + ': ' + form.name,
      t('withdrawal.email') + ': ' + form.email,
      t('withdrawal.contract') + ' ' + form.contract,
      t('withdrawal.product') + ' ' + t(`billing.tier_${form.tier}`),
    ].join('\n');
  const receiptText = (value: Receipt) =>
    t('withdrawal.received') +
    '\n' +
    t('withdrawal.receipt', {
      id: value.id,
      time: new Date(value.receivedAt).toLocaleString(locale),
    }) +
    '\n\n' +
    summary() +
    '\n\n' +
    t('withdrawal.receivedBody');
  const download = () => {
    if (!receipt) return;
    const text = receiptText(receipt);
    if (Platform.OS === 'web') {
      const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = 'withdrawal-' + receipt.id + '.txt';
      a.click();
      setTimeout(() => {
        URL.revokeObjectURL(url);
      }, 1000);
    } else
      void Share.share({ message: text }).catch(() => {
        setError('send');
      });
  };
  const input = (key: 'name' | 'email' | 'contract') => (
    <TextField
      key={key}
      label={t(`withdrawal.${key}`)}
      {...(key === 'contract' ? { hint: t('withdrawal.contractHint') } : {})}
      value={form[key]}
      onChangeText={(value) => {
        change(key, value);
      }}
      maxLength={key === 'name' ? 200 : 256}
      keyboardType={key === 'email' ? 'email-address' : 'default'}
      autoCapitalize={key === 'email' ? 'none' : 'sentences'}
      autoComplete={key === 'email' ? 'email' : key === 'name' ? 'name' : 'off'}
    />
  );
  const details = (
    <>
      <AppText>{t('withdrawal.declaration')}</AppText>
      <SummaryRows
        rows={[
          [t('withdrawal.name'), form.name],
          [t('withdrawal.email'), form.email],
          [t('withdrawal.contract'), form.contract],
          [t('withdrawal.product'), t(`billing.tier_${form.tier}`)],
        ]}
      />
    </>
  );
  const config = legalConfig();
  const privacyUrl = locale === 'de' ? config.privacyDe : config.privacyEn;
  return (
    <SubPage title={t('withdrawal.title')} intro={t('withdrawal.body')}>
      {receipt ? (
        <Card style={styles.card}>
          <AppText variant="title2">{t('withdrawal.received')}</AppText>
          <AppText>
            {t('withdrawal.receipt', {
              id: receipt.id,
              time: new Date(receipt.receivedAt).toLocaleString(locale),
            })}
          </AppText>
          {details}
          <AppText>{t('withdrawal.receivedBody')}</AppText>
          <Button label={t('withdrawal.download')} onPress={download} />
        </Card>
      ) : review ? (
        <>
          <Card style={styles.card}>
            <AppText variant="title2">{t('withdrawal.review')}</AppText>
            {details}
            <AppText>{t('withdrawal.reviewBody')}</AppText>
          </Card>
          <Button label={t('withdrawal.submit')} disabled={busy} onPress={() => void submit()} />
          <Button
            variant="ghost"
            label={t('withdrawal.edit')}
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
              <Section title={t('withdrawal.product')}>
                <Segments
                  label={t('withdrawal.product')}
                  options={tiers.map((tier) => ({
                    value: tier,
                    label: t(`billing.tier_${tier}`),
                  }))}
                  selected={form.tier}
                  onSelect={(tier) => {
                    change('tier', tier);
                  }}
                />
              </Section>
            ) : null}
          </Card>
          <Button label={t('withdrawal.continue')} onPress={check} />
        </>
      )}
      {error ? (
        <AppText role="alert" tone="danger">
          {t(`withdrawal.error_${error}`)}
        </AppText>
      ) : null}
      {busy ? <AppText aria-live="polite">{t('withdrawal.sending')}</AppText> : null}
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
