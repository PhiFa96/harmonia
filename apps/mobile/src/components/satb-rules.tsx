import type { VoiceLeadingItem } from '@harmonia/exercises';
import { SATB_VOICES, pitchInputLabel, satbOptions } from '@harmonia/exercises';
import { AppText, BottomSheet, Button } from '@harmonia/ui/native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useMusicLocale } from '@/i18n';
import { DetailRow } from './detail-row';
import { SummaryRows } from './summary-rows';

/** Regeln und Stimmumfänge dieser Aufgabe zum Nachschlagen */
export function SatbRules({ item }: { readonly item: VoiceLeadingItem }) {
  const { t } = useTranslation();
  const locale = useMusicLocale();
  const [visible, setVisible] = useState(false);
  const { ranges } = satbOptions(item);
  return (
    <>
      <Button
        variant="ghost"
        icon="book"
        label={t('exercise.satbRules')}
        onPress={() => {
          setVisible(true);
        }}
      />
      <BottomSheet
        visible={visible}
        title={t('exercise.satbRules')}
        closeLabel={t('common.close')}
        onClose={() => {
          setVisible(false);
        }}
      >
        <DetailRow icon="chord" text={t('exercise.satbRulesChords')} />
        <DetailRow icon="steps" text={t('exercise.satbRulesMotion')} />
        <DetailRow icon="people" text={t('exercise.satbRulesSpacing')} />
        <DetailRow icon="alert" text={t('exercise.satbRulesSeverity')} />
        {ranges ? (
          <>
            <AppText variant="title3">{t('exercise.satbRulesRanges')}</AppText>
            <SummaryRows
              rows={SATB_VOICES.map((voice) => [
                t(`exercise.satb_${voice}`),
                t('exercise.satbRange', {
                  low: pitchInputLabel(ranges[voice].min, locale),
                  high: pitchInputLabel(ranges[voice].max, locale),
                }),
              ])}
            />
          </>
        ) : null}
      </BottomSheet>
    </>
  );
}
