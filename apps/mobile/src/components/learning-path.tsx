import type { PathUnit } from '@harmonia/content';
import { PASS_PERCENT } from '@harmonia/content';
import { catalogue } from '@harmonia/content/catalogue';
import { SPACE } from '@harmonia/ui';
import { AppText, Button, Card, ProgressBar } from '@harmonia/ui/native';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { useContentText } from '@/content/use-content-text';
import { currentStep, lastLessonId } from '@/state/current-step';
import {
  initializeLearning,
  selectLearningArea,
  selectLearningLevel,
  startTemporaryLearning,
  syncLearning,
  toggleLearningUnit,
  useLearningState,
} from '@/state/learning';
import { PathFilter } from './path-filter';
import { PathUnits } from './path-units';
import { useWide } from './use-wide';

const areasOf = (path: readonly PathUnit[]) =>
  catalogue.areas.filter((area) => path.some((unit) => unit.areaId === area.id));

/** Auswahl von Bereich und Stufe; steht über dem Pfad oder auf breiten Bildschirmen daneben. */
export function LearningFilter() {
  const { phase, path, areaId, level } = useLearningState();
  const areas = areasOf(path);
  if (phase !== 'ready' || areas.length === 0) return null;
  return (
    <PathFilter
      areas={areas}
      selectedArea={areas.some((area) => area.id === areaId) ? areaId : null}
      levels={path.map((unit) => unit.level)}
      selectedLevel={level}
    />
  );
}

/** Lernpfad: Einheiten und Lektionen auf einem Notensystem, das sich bis zum Schlussstrich schlängelt. */
export function LearningPath() {
  const { t } = useTranslation();
  const text = useContentText();
  const state = useLearningState();
  const wide = useWide();
  const next = useMemo(
    () => currentStep(state.path, lastLessonId(state.rows)),
    [state.path, state.rows],
  );
  if (state.phase !== 'ready')
    return (
      <Card style={styles.stack}>
        <AppText role={state.phase === 'error' ? 'alert' : undefined}>
          {t(state.phase === 'error' ? 'path.loadError' : 'path.loading')}
        </AppText>
        {state.phase === 'error' ? (
          <>
            <Button
              label={t('onboarding.retry')}
              onPress={() => {
                void initializeLearning();
              }}
            />
            <Button
              variant="ghost"
              label={t('onboarding.temporary')}
              onPress={startTemporaryLearning}
            />
          </>
        ) : null}
      </Card>
    );

  const areas = areasOf(state.path);
  if (areas.length === 0)
    return (
      <Card>
        <AppText>{t('learn.unavailable')}</AppText>
      </Card>
    );

  const selected = areas.some((area) => area.id === state.areaId) ? state.areaId : null;
  const units = state.path.filter(
    (unit) =>
      (selected === null || unit.areaId === selected) &&
      (state.level === null || unit.level === state.level),
  );
  const lessons = state.path.reduce((sum, unit) => sum + unit.lessons.length, 0);
  const passed = state.path.reduce((sum, unit) => sum + unit.completed, 0);
  const tested = state.path.filter((unit) => unit.status === 'tested').length;
  const counts = {
    completed: state.path.filter((unit) => unit.status === 'completed').length,
    total: state.path.length,
  };
  // Nur was Aufmerksamkeit braucht, steht über dem Pfad; der Normalfall steht darunter.
  const problem = state.memory
    ? t('onboarding.temporaryHint')
    : state.sync === 'error'
      ? t('path.syncError')
      : state.sync === 'clock'
        ? t('path.syncClock')
        : null;
  const prerequisite = (id: string) => {
    const unit = state.path.find((candidate) => candidate.id === id);
    return unit ? (
      <Button
        key={id}
        variant="secondary"
        size="medium"
        label={t('path.prerequisite', { title: text(unit.titleKey) })}
        onPress={() => {
          selectLearningArea(unit.areaId);
          selectLearningLevel(
            unit.level === 4 ? 4 : unit.level === 3 ? 3 : unit.level === 2 ? 2 : 1,
          );
          if (!state.expanded.includes(id)) toggleLearningUnit(id);
        }}
      />
    ) : null;
  };
  return (
    <>
      <View style={styles.stack}>
        <AppText variant="title2">{t('path.title')}</AppText>
        <ProgressBar
          value={passed / lessons}
          label={t('path.progress')}
          valueText={t('path.lessonProgress', { completed: passed, total: lessons })}
        />
        <AppText variant="footnote" tone="muted">
          {tested > 0 ? t('path.overview', { ...counts, tested }) : t('path.overviewUnits', counts)}
        </AppText>
        <AppText
          aria-live="polite"
          tone={state.sync === 'error' ? 'danger' : 'default'}
          style={problem === null ? styles.silent : null}
        >
          {problem ?? ''}
        </AppText>
      </View>
      {wide ? null : <LearningFilter />}
      <PathUnits
        units={units}
        expanded={state.expanded}
        onToggle={toggleLearningUnit}
        next={next}
        prerequisite={prerequisite}
      />
      <Card style={styles.stack}>
        <AppText variant="footnote" tone="muted">
          {t('path.rule', { percent: PASS_PERCENT })}
        </AppText>
        <AppText variant="footnote" tone="muted">
          {t('path.areaHint')}
        </AppText>
        {state.outdated > 0 ? (
          <AppText variant="footnote" tone="muted">
            {t('path.outdated')}
          </AppText>
        ) : null}
        {problem === null ? (
          <AppText variant="footnote" tone="muted">
            {t(
              state.sync === 'guest'
                ? 'path.guest'
                : state.sync === 'syncing'
                  ? 'path.syncing'
                  : 'path.synced',
            )}
          </AppText>
        ) : null}
        {state.sync !== 'guest' ? (
          <Button
            variant="ghost"
            size="medium"
            disabled={state.sync === 'syncing'}
            label={t('path.syncNow')}
            onPress={() => {
              void syncLearning();
            }}
          />
        ) : null}
      </Card>
    </>
  );
}

const styles = StyleSheet.create({
  stack: { gap: SPACE.m },
  silent: { position: 'absolute' },
});
