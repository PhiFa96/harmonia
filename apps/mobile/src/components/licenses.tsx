import type { AppTextProps } from '@harmonia/ui/native';
import { AppText, BottomSheet } from '@harmonia/ui/native';
import { useTranslation } from 'react-i18next';

const LICENSES = [
  'bravuraLicense',
  'figtreeLicense',
  'accidentalsLicense',
  'pianoLicense',
  'stringsLicense',
  'fsrsLicense',
] as const;

/** Schriften, Klänge und Programmteile anderer mit ihren Lizenzen */
export function LicenseTexts(props: Pick<AppTextProps, 'variant' | 'tone'>) {
  const { t } = useTranslation();
  return LICENSES.map((license) => (
    <AppText key={license} {...props}>
      {t(`profile.${license}`)}
    </AppText>
  ));
}

export function LicensesSheet({
  visible,
  onClose,
}: {
  readonly visible: boolean;
  readonly onClose: () => void;
}) {
  const { t } = useTranslation();
  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title={t('profile.licenses')}
      closeLabel={t('common.close')}
    >
      <LicenseTexts variant="small" tone="muted" />
    </BottomSheet>
  );
}
