import { REPORT_CATEGORIES } from '@harmonia/content';
import type { ContentReport } from '@harmonia/content';
import type { RibbonNote } from '@harmonia/ui/native';
import { AppText, Button, Card, MusicText, TextField } from '@harmonia/ui/native';
import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useAuthState } from '@/auth';
import { BannerStage, BannerTitle } from '@/components/banner-stage';
import { OnboardingChoices } from '@/components/onboarding-choices';
import { ReportStatus } from '@/components/report-status';
import { Section } from '@/components/section';
import { SubPage } from '@/components/sub-page';
import { useWide } from '@/components/use-wide';
import { initializeReports, saveReport, useReports } from '@/state/reports';

const SAVED_NOTES: readonly Omit<RibbonNote, 'at'>[] = [
  { position: 3 },
  { position: 5 },
  { position: 6, accent: true },
];

/** Fehler zu einer Aufgabe melden: worum es ging, welcher Bereich, eigene Worte. */
export default function ReportScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const wide = useWide();
  const state = useReports();
  const auth = useAuthState();
  const [category, setCategory] = useState<ContentReport['category']>('question');
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState(false);
  const inFlight = useRef(false);
  const submission = useRef<ContentReport | null>(null);
  const owner = auth.session?.user.id ?? 'guest';
  const draft = state.draft?.owner === owner ? state.draft : null;
  const locked = saving || submission.current !== null;
  const back = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };
  const submit = () => {
    if (inFlight.current || !draft) return;
    inFlight.current = true;
    submission.current ??= { ...draft.report, category, message };
    setSaving(true);
    setError(false);
    void saveReport(submission.current, draft.owner)
      .then(() => {
        setSaved(true);
      })
      .catch(() => {
        setError(true);
      })
      .finally(() => {
        inFlight.current = false;
        setSaving(false);
      });
  };
  const form = draft && !saved ? draft : null;
  return (
    <SubPage title={t('report.title')} {...(form ? { intro: t('report.intro') } : {})}>
      {!draft ? (
        <Card>
          <AppText>{t('report.noDraft')}</AppText>
        </Card>
      ) : saved ? (
        <>
          <BannerStage
            notes={SAVED_NOTES}
            wide={false}
            action={<Button variant="hero" label={t('report.back')} onPress={back} />}
          >
            <BannerTitle live>{t('report.saved')}</BannerTitle>
          </BannerStage>
          <ReportStatus />
        </>
      ) : null}
      {form ? (
        <>
          <Card>
            <MusicText variant="title3">{form.prompt}</MusicText>
          </Card>
          <Section title={t('report.category')}>
            <OnboardingChoices
              label={t('report.category')}
              columns={wide ? 2 : 1}
              selected={category}
              disabled={locked}
              options={REPORT_CATEGORIES.map((value) => ({
                value,
                label: t(`report.category-${value}`),
              }))}
              onSelect={setCategory}
            />
          </Section>
          <TextField
            label={t('report.message')}
            multiline
            maxLength={2000}
            editable={!locked}
            value={message}
            onChangeText={setMessage}
            placeholder={t('report.placeholder')}
          />
          <AppText variant="footnote" tone="muted">
            {t(
              state.memory
                ? 'report.memory'
                : owner === 'guest'
                  ? 'report.guest'
                  : 'report.account',
            )}
          </AppText>
          <AppText variant="footnote" tone="muted">
            {t('report.privacy')}
          </AppText>
          {error ? (
            <AppText tone="danger" aria-live="polite">
              {t('report.saveError')}
            </AppText>
          ) : null}
          {state.phase === 'error' ? (
            <>
              <AppText tone="danger">{t('report.loadError')}</AppText>
              <Button
                variant="secondary"
                label={t('report.retry')}
                onPress={() => {
                  void initializeReports();
                }}
              />
            </>
          ) : null}
          <Button
            label={t(saving ? 'report.saving' : 'report.submit')}
            disabled={saving || state.phase !== 'ready' || state.scope !== owner}
            onPress={submit}
          />
        </>
      ) : null}
      {saved ? null : (
        <Button variant="ghost" label={t('report.cancel')} disabled={saving} onPress={back} />
      )}
    </SubPage>
  );
}
