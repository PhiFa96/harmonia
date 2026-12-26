import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AppText, Button, Card } from '@harmonia/ui/native';
import { retryDeviceSave, useDeviceState } from '@/state/device';

/** Speichern dauert meist wenige Millisekunden. Eine sofortige Meldung würde nur kurz aufblitzen. */
const SAVING_HINT_MS = 1000;

export function DeviceStatus() {
  const { t } = useTranslation(),
    storage = useDeviceState((state) => state.storage);
  const saving = storage === 'saving';
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    if (!saving) return;
    const timer = setTimeout(() => {
      setSlow(true);
    }, SAVING_HINT_MS);
    return () => {
      clearTimeout(timer);
      setSlow(false);
    };
  }, [saving]);
  if (storage === 'saved' || (saving && !slow)) return null;
  return (
    <Card>
      <AppText
        variant="footnote"
        tone={storage === 'error' ? 'danger' : 'muted'}
        aria-live="polite"
      >
        {t(
          storage === 'error'
            ? 'onboarding.saveError'
            : storage === 'memory'
              ? 'onboarding.temporaryHint'
              : 'onboarding.saving',
        )}
      </AppText>
      {storage === 'error' ? (
        <Button
          size="medium"
          variant="ghost"
          label={t('onboarding.retry')}
          onPress={() => {
            void retryDeviceSave().catch(() => undefined);
          }}
        />
      ) : null}
    </Card>
  );
}
