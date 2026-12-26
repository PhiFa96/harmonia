import type { AppLocale } from '@harmonia/i18n';
import { APP_LOCALES, LOCALE_NAMES } from '@harmonia/i18n';
import { ListGroup, ListItem } from '@harmonia/ui/native';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { AccountSection } from '@/components/account-section';
import { Columns } from '@/components/columns';
import { LearningProfile } from '@/components/learning-profile';
import { LicensesSheet } from '@/components/licenses';
import { MotivationOverview } from '@/components/motivation-card';
import type { Option } from '@/components/option-sheet';
import { OptionSheet } from '@/components/option-sheet';
import { Page } from '@/components/page';
import { ProfileHero } from '@/components/profile-hero';
import { ProfilePreferences } from '@/components/profile-preferences';
import { ReportStatus } from '@/components/report-status';
import { Section } from '@/components/section';
import type { Appearance } from '@/state/settings';
import { useSettings } from '@/state/settings';

type LanguageChoice = AppLocale | 'device';

export default function ProfileScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const settings = useSettings();
  const [sheet, setSheet] = useState<'language' | 'appearance' | 'licenses' | null>(null);
  const close = () => {
    setSheet(null);
  };

  const languages: readonly Option<LanguageChoice>[] = [
    { value: 'device', label: t('profile.languageDevice') },
    ...APP_LOCALES.map((locale) => ({ value: locale, label: LOCALE_NAMES[locale] })),
  ];
  const appearances: readonly Option<Appearance>[] = [
    { value: 'system', label: t('profile.appearanceSystem') },
    { value: 'light', label: t('profile.appearanceLight') },
    { value: 'dark', label: t('profile.appearanceDark') },
  ];
  const language = settings.locale ?? 'device';
  const labelOf = <T extends string>(options: readonly Option<T>[], value: T): string =>
    options.find((option) => option.value === value)?.label ?? '';

  return (
    <Page spread>
      <ProfileHero />
      <Columns
        first={
          <>
            <MotivationOverview />
            <ReportStatus />
            <LearningProfile />
          </>
        }
        second={
          <>
            <AccountSection />
            <Section title={t('profile.settings')}>
              <ListGroup>
                <ListItem
                  icon="globe"
                  label={t('profile.language')}
                  value={labelOf(languages, language)}
                  onPress={() => {
                    setSheet('language');
                  }}
                />
                <ListItem
                  icon="moon"
                  label={t('profile.appearance')}
                  value={labelOf(appearances, settings.appearance)}
                  onPress={() => {
                    setSheet('appearance');
                  }}
                />
                <ListItem
                  icon="vibration"
                  label={t('profile.haptics')}
                  toggle={{ value: settings.haptics, onValueChange: settings.setHaptics }}
                />
                <ListItem
                  icon="motion"
                  label={t('profile.reduceMotion')}
                  accessibilityHint={t('profile.reduceMotionHint')}
                  toggle={{ value: settings.reduceMotion, onValueChange: settings.setReduceMotion }}
                  last
                />
              </ListGroup>
            </Section>
            <ProfilePreferences />
            <Section title={t('profile.more')}>
              <ListGroup>
                <ListItem
                  icon="headphones"
                  label={t('profile.audioTest')}
                  onPress={() => {
                    router.push('/audio-test');
                  }}
                />
                {__DEV__ ? (
                  <ListItem
                    icon="sparkle"
                    label={t('profile.gallery')}
                    onPress={() => {
                      router.push('/gallery');
                    }}
                  />
                ) : null}
                <ListItem
                  icon="book"
                  label={t('profile.licenses')}
                  onPress={() => {
                    setSheet('licenses');
                  }}
                  last
                />
              </ListGroup>
            </Section>
          </>
        }
      />
      <OptionSheet
        visible={sheet === 'language'}
        onClose={close}
        title={t('profile.language')}
        options={languages}
        selected={language}
        onSelect={(value) => {
          settings.setLocale(value === 'device' ? null : value);
        }}
      />
      <OptionSheet
        visible={sheet === 'appearance'}
        onClose={close}
        title={t('profile.appearance')}
        options={appearances}
        selected={settings.appearance}
        onSelect={settings.setAppearance}
      />
      <LicensesSheet visible={sheet === 'licenses'} onClose={close} />
    </Page>
  );
}
