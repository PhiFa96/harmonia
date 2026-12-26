import { placementEstimates } from '@harmonia/exercises';
import type { PlacementSession } from '@harmonia/exercises';
import type { PlacementRecommendation } from '@harmonia/content';
import { placementRecommendations, placementFirstLesson } from '@harmonia/content';
import { catalogue } from '@harmonia/content/catalogue';
import type { ChipTone } from '@harmonia/ui/native';
import { AppText, Button, Card, Chip, ListItem, useUiTheme } from '@harmonia/ui/native';
import { SPACE } from '@harmonia/ui';
import type { RefObject } from 'react';
import { useTranslation } from 'react-i18next';
import { useRouter } from 'expo-router';
import type { ViewInstance } from 'react-native';
import { Platform, StyleSheet, View } from 'react-native';
import { bank } from '@/state/placement';
import { useContentText } from '@/content/use-content-text';
import { BannerStage, BannerTitle } from './banner-stage';
import { IconTile } from './entry-card';
import { Grid } from './grid';
import { areaIcon } from './path-filter';
import { useWide } from './use-wide';

export interface PlacementResultsProps {
  readonly state: PlacementSession;
  /** Ziel für den Fokus nach dem Wechsel auf das Ergebnis */
  readonly titleRef: RefObject<ViewInstance | null>;
}

/** Ergebnis der Einstufung: der empfohlene erste Schritt und darunter jeder Bereich für sich. */
export function PlacementResults({ state, titleRef }: PlacementResultsProps) {
  const { t } = useTranslation(),
    text = useContentText(),
    router = useRouter(),
    wide = useWide(),
    { colors } = useUiTheme();
  const estimates = placementEstimates(bank, state),
    complete = state.ended === 'complete';
  const recommendations = placementRecommendations(catalogue, bank, estimates, complete);
  const firstId = placementFirstLesson(catalogue, recommendations),
    first = catalogue.lessons.find((l) => l.id === firstId);
  const summary = estimates.reduce(
    (sum, e) => ({
      answered: sum.answered + e.answered,
      correct: sum.correct + e.correct,
      assisted: sum.assisted + e.assisted,
      skipped: sum.skipped + e.skipped,
    }),
    { answered: 0, correct: 0, assisted: 0, skipped: 0 },
  );
  const open = (id: string) => {
    router.push({ pathname: '/lesson', params: { id } });
  };
  const level = (areaId: string, recommendation: PlacementRecommendation) => {
    const tier = estimates.find((e) => e.areaId === areaId)?.confirmedTier ?? null;
    if (tier === null) return { label: t('placement.notRated'), tone: 'neutral' as ChipTone };
    if (tier < 0) return { label: t('placement.foundation'), tone: 'neutral' as ChipTone };
    return {
      label: t('placement.level', {
        level:
          recommendation.level ??
          bank.areas.find((a) => a.id === areaId)?.checkpoints[tier]?.level ??
          1,
      }),
      tone: 'success' as ChipTone,
    };
  };
  // Jede Note steht für einen Bereich, je höher das geschätzte Niveau, desto höher die Note.
  const notes = bank.areas.map((area) => {
    const tier = estimates.find((e) => e.areaId === area.id)?.confirmedTier ?? null;
    return {
      position: tier === null ? 0 : 2 * (tier + 1),
      faint: tier === null,
      accent: recommendations.find((r) => r.areaId === area.id)?.lessonId === firstId,
    };
  });
  return (
    <>
      <BannerStage
        notes={notes}
        action={
          first ? (
            <Button
              variant="hero"
              label={t('placement.startLearning')}
              accessibilityLabel={t('placement.startNamed', { title: text(first.titleKey) })}
              onPress={() => {
                open(first.id);
              }}
            />
          ) : undefined
        }
      >
        <View ref={titleRef} {...(Platform.OS === 'web' ? { tabIndex: -1 } : {})}>
          <BannerTitle>
            {t(complete ? 'placement.resultTitle' : 'placement.partialTitle')}
          </BannerTitle>
        </View>
        <AppText tone="onHeroMuted">
          {t(complete ? 'placement.resultBody' : 'placement.partialBody')}
        </AppText>
        {first ? (
          <View style={styles.first}>
            <AppText variant="overline" tone="onHeroMuted">
              {t('placement.overallStart')}
            </AppText>
            <AppText variant="title3" tone="onHero">
              {text(first.titleKey)}
            </AppText>
          </View>
        ) : null}
      </BannerStage>
      <View style={styles.evidence}>
        <AppText>{t('placement.summary', summary)}</AppText>
        <AppText variant="footnote" tone="muted">
          {t('placement.estimateHint')}
        </AppText>
        {recommendations.some((r) => r.testedUnitIds.length) ? (
          <AppText variant="footnote" tone="muted">
            {t('placement.testedHint')}
          </AppText>
        ) : null}
      </View>
      <Grid columns={wide ? 2 : 1}>
        {bank.areas.flatMap((area) => {
          const estimate = estimates.find((e) => e.areaId === area.id),
            recommendation = recommendations.find((r) => r.areaId === area.id);
          const unit = catalogue.units.find((u) => u.id === recommendation?.unitId),
            lesson = catalogue.lessons.find((l) => l.id === recommendation?.lessonId);
          if (!estimate || !recommendation || !unit || !lesson) return [];
          const links = [
            ...recommendation.prerequisiteUnitIds.map((id) => ({ id, tested: false })),
            ...recommendation.testedUnitIds.map((id) => ({ id, tested: true })),
          ];
          return [
            <Card key={area.id} testID={`placement-result-${area.id}`} style={styles.card}>
              <View style={styles.head}>
                <IconTile icon={areaIcon(area.id)} />
                <View style={styles.texts}>
                  <AppText variant="title3">{text(area.titleKey)}</AppText>
                  <Chip {...level(area.id, recommendation)} />
                </View>
              </View>
              <View style={styles.evidence}>
                <AppText variant="small" tone="muted">
                  {t('placement.areaEvidence', { ...estimate })}
                </AppText>
                {estimate.uncertain ? (
                  <AppText variant="small" tone="muted">
                    {t('placement.uncertain')}
                  </AppText>
                ) : null}
              </View>
              <View style={styles.evidence}>
                <AppText>{t('placement.startPoint', { title: text(unit.titleKey) })}</AppText>
                <AppText variant="small">{text(lesson.titleKey)}</AppText>
              </View>
              <Button
                variant="secondary"
                size="medium"
                label={t('placement.startLearning')}
                accessibilityLabel={t('placement.startNamed', { title: text(lesson.titleKey) })}
                onPress={() => {
                  open(lesson.id);
                }}
              />
              {links.length ? (
                <View style={[styles.links, { borderTopColor: colors.border }]}>
                  {links.map(({ id, tested }, index) => {
                    const linked = catalogue.units.find((u) => u.id === id),
                      opening = catalogue.lessons.find((l) => l.unitId === id);
                    return linked && opening ? (
                      <ListItem
                        key={id}
                        icon={tested ? 'check' : 'target'}
                        label={text(linked.titleKey)}
                        value={t(tested ? 'placement.testedUnit' : 'placement.prerequisite')}
                        last={index === links.length - 1}
                        onPress={() => {
                          open(opening.id);
                        }}
                      />
                    ) : null;
                  })}
                </View>
              ) : null}
            </Card>,
          ];
        })}
      </Grid>
    </>
  );
}

const styles = StyleSheet.create({
  first: { gap: 2, paddingTop: SPACE.m },
  evidence: { gap: SPACE.xs },
  card: { flexGrow: 1, gap: SPACE.l },
  head: { flexDirection: 'row', gap: SPACE.m },
  texts: { flex: 1, gap: SPACE.xs },
  // Zeilen bis an den Kartenrand
  links: { borderTopWidth: 1, marginHorizontal: -SPACE.l, marginBottom: -SPACE.l },
});
