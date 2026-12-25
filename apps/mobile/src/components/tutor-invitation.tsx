import type { TutorAnswer } from '@harmonia/content';
import { parseScore, scoreTimeline } from '@harmonia/notation';
import { SPACE } from '@harmonia/ui';
import type { IconName } from '@harmonia/ui/native';
import { AppText, Button, Card } from '@harmonia/ui/native';
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { useAuthState } from '@/auth';
import { EXAMPLE_BPM } from '@/exercises/play-example';
import { useLocale } from '@/i18n';
import { BannerStage, BannerTitle } from './banner-stage';
import { Columns } from './columns';
import { DetailRow } from './detail-row';
import { Section } from './section';
import { TutorExchange } from './tutor-exchange';
import { DIALOGUE } from './tutor-start';

/** Große Terz C–E, erst nacheinander, dann zusammen */
const SAMPLE_SOURCE = 'treble | 4/4 | C4/2 E4/2 | (C4 E4)/1';

function sampleExamples(): TutorAnswer['examples'] {
  const score = parseScore(SAMPLE_SOURCE);
  const timeline = scoreTimeline(score, { bpm: EXAMPLE_BPM });
  return [{ id: 'sample', example: { source: SAMPLE_SOURCE, bpm: EXAMPLE_BPM, score, timeline } }];
}

const comparePlans = () => {
  router.push({ pathname: '/paywall', params: { reason: 'tutor' } });
};

/** Für alle, die den Tutor noch nicht benutzen können: was er kann, ein Beispiel und der Weg dorthin */
export function TutorInvitation({
  guest,
  task,
  history,
}: {
  readonly guest: boolean;
  /** Die Aufgabe, zu der gefragt werden sollte; sie wartet, bis das geht. */
  readonly task: ReactNode;
  /** Frühere Gespräche bleiben auch ohne Abo lesbar. */
  readonly history: ReactNode;
}) {
  const { t } = useTranslation();
  const locale = useLocale();
  const ready = useAuthState((state) => state.ready);
  const examples = useMemo(sampleExamples, []);
  const abilities: readonly (readonly [IconName, string])[] = [
    ['note', t('tutor.abilityExamples')],
    ['book', t('tutor.abilitySources')],
    ['bulb', t('tutor.abilityTasks')],
    ['lock', t('tutor.abilityPrivate')],
  ];
  return (
    <>
      <BannerStage
        notes={DIALOGUE}
        action={
          guest ? (
            <Button
              variant="hero"
              label={t('tutor.signIn')}
              disabled={!ready}
              onPress={() => {
                router.push('/account');
              }}
            />
          ) : (
            <Button variant="hero" label={t('paywall.title')} onPress={comparePlans} />
          )
        }
      >
        <BannerTitle>{t('tutor.stageTitle')}</BannerTitle>
        {guest ? <AppText tone="onHeroMuted">{t('tutor.guest')}</AppText> : null}
        <AppText tone="onHeroMuted">{t('tutor.premium')}</AppText>
      </BannerStage>
      {task}
      <Columns
        first={
          <Section title={t('tutor.sampleTitle')}>
            <AppText tone="muted">{t('tutor.sampleNote')}</AppText>
            <TutorExchange
              sample
              question={t('tutor.suggestionIntervals')}
              answer={{ text: t('tutor.sampleAnswer'), examples, errors: [], status: 'complete' }}
              locale={locale}
            />
          </Section>
        }
        second={
          <>
            {history}
            <Section title={t('tutor.abilities')}>
              <Card style={styles.rows}>
                {abilities.map(([icon, text]) => (
                  <DetailRow key={icon} icon={icon} text={text} />
                ))}
              </Card>
              <View style={styles.actions}>
                {guest ? (
                  <Button
                    size="medium"
                    variant="secondary"
                    label={t('paywall.title')}
                    onPress={comparePlans}
                  />
                ) : null}
                <Button
                  size="medium"
                  variant={guest ? 'ghost' : 'secondary'}
                  label={t('tutor.practice')}
                  onPress={() => {
                    router.navigate('/practice');
                  }}
                />
              </View>
            </Section>
          </>
        }
      />
    </>
  );
}

/** Unter einem alten Gespräch: Lesen geht weiter, neue Antworten gehören zu Premium. */
export function TutorUpgrade() {
  const { t } = useTranslation();
  return (
    <Card style={styles.upgrade}>
      <AppText>{t('tutor.error_subscription')}</AppText>
      <Button size="medium" icon="crown" label={t('paywall.title')} onPress={comparePlans} />
    </Card>
  );
}

const styles = StyleSheet.create({
  upgrade: { gap: SPACE.m },
  rows: { gap: SPACE.l },
  actions: { gap: SPACE.xs },
});
