import { SPACE } from '@harmonia/ui';
import { AppText, Card, ListGroup, ListItem } from '@harmonia/ui/native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Linking, StyleSheet } from 'react-native';

import { Columns } from '@/components/columns';
import { LicenseTexts } from '@/components/licenses';
import { Section } from '@/components/section';
import { SubPage } from '@/components/sub-page';
import { enabledInRelease } from '@/content/release-scope';
import { useLocale } from '@/i18n';
import { legalConfig, legalReady } from '@/legal/config';
import { FSRS_LICENSE } from '@/legal/ts-fsrs-license';

/** Rechtliche Informationen: Rechtstexte, Kündigung und Widerruf ohne Anmeldung, Lizenzen */
export default function LegalScreen() {
  const { t } = useTranslation();
  const locale = useLocale();
  const router = useRouter();
  const config = legalConfig();
  const [error, setError] = useState(false);
  const links = [
    ['terms', locale === 'de' ? config.termsDe : config.termsEn],
    ['privacy', locale === 'de' ? config.privacyDe : config.privacyEn],
    ['imprint', config.imprint],
    ['withdrawal', locale === 'de' ? config.withdrawalDe : config.withdrawalEn],
  ] as const;
  return (
    <SubPage title={t('legal.title')} spread>
      <Columns
        first={
          <>
            {!legalReady() ? (
              <Card>
                <AppText>{t('legal.preparation')}</AppText>
              </Card>
            ) : null}
            <ListGroup>
              {links.map(([key, url], index) => (
                <ListItem
                  key={key}
                  icon="document"
                  label={t(key === 'withdrawal' ? 'legal.withdrawal' : `paywall.${key}`)}
                  {...(url ? {} : { description: t('legal.pending') })}
                  disabled={!url}
                  onPress={() => {
                    if (url)
                      void Linking.openURL(url).catch(() => {
                        setError(true);
                      });
                  }}
                  last={index === links.length - 1}
                />
              ))}
            </ListGroup>
            {error ? (
              <AppText role="alert" tone="danger">
                {t('billing.linkError')}
              </AppText>
            ) : null}
            {/* Kündigung und Widerruf tragen nur die gesetzlich üblichen Worte, ohne Zusatz (ADR 0093). */}
            <ListGroup>
              <ListItem
                icon="lock"
                label={t('privacy.title')}
                onPress={() => {
                  router.push('/privacy');
                }}
              />
              <ListItem
                icon="crown"
                label={t('cancellation.title')}
                onPress={() => {
                  router.push('/cancel-subscription');
                }}
              />
              <ListItem
                icon="refresh"
                label={t('withdrawal.title')}
                onPress={() => {
                  router.push('/withdraw');
                }}
                last
              />
            </ListGroup>
          </>
        }
        second={
          <>
            {enabledInRelease('tutor') ? (
              <Section title={t('legal.aiTitle')}>
                <AppText tone="muted">{t('legal.aiBody')}</AppText>
              </Section>
            ) : null}
            <Section title={t('profile.licenses')}>
              <Card style={styles.licenses}>
                <LicenseTexts variant="footnote" tone="muted" />
                {/* Die festen Zeilenumbrüche der Datei passen nicht zur Breite der Spalte. */}
                {FSRS_LICENSE.split('\n\n').map((paragraph) => (
                  <AppText key={paragraph} variant="footnote" tone="muted">
                    {paragraph.replaceAll('\n', ' ')}
                  </AppText>
                ))}
              </Card>
            </Section>
          </>
        }
      />
    </SubPage>
  );
}

const styles = StyleSheet.create({ licenses: { gap: SPACE.m } });
