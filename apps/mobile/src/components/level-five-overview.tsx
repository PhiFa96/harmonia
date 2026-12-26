import type { LevelFivePreviewState } from '@harmonia/content';
import { catalogue } from '@harmonia/content/catalogue';
import { activeLessonSession } from '@harmonia/exercises';
import { SPACE } from '@harmonia/ui';
import { AppText, Button, Card, ListGroup, ListItem } from '@harmonia/ui/native';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { levelFiveDraftLessons } from '@/content/draft-lessons';
import { useContentText } from '@/content/use-content-text';
import type { useLevelFivePreview } from '@/preview/use-level-five-preview';
import { Grid } from './grid';
import { ProblemCard } from './problem-card';
import { RestStage } from './rest-stage';
import { Section } from './section';
import { SubPage } from './sub-page';
import { useWide } from './use-wide';

export type LevelFiveFlow = ReturnType<typeof useLevelFivePreview>;

const PROBLEMS = {
  load: 'exercise.levelFiveLoadError',
  save: 'exercise.levelFiveSaveError',
  outdated: 'exercise.levelFiveOutdated',
  conflict: 'exercise.levelFiveConflict',
} as const;

/** Geschaffter Anteil des Durchgangs, 0 bis 1 */
function progressOf({ session }: LevelFivePreviewState): number {
  if (!session) return 0;
  const round = activeLessonSession(session);
  return round ? round.index / round.items.length : 1;
}

/** Alle Entwurfslektionen der Stufe 5 nach Einheiten; ein angefangener Durchgang steht oben. */
export function LevelFiveOverview({ flow }: { readonly flow: LevelFiveFlow }) {
  const { t } = useTranslation();
  const text = useContentText();
  const wide = useWide();
  const lessons = levelFiveDraftLessons();
  const title = t('exercise.levelFiveTitle');
  if (!lessons.length)
    return (
      <SubPage title={title}>
        <Card>
          <AppText>{t('learn.unavailable')}</AppText>
        </Card>
      </SubPage>
    );
  const { busy, problem, state, stored } = flow;
  const units = catalogue.units.flatMap((unit) => {
    const own = lessons.filter((lesson) => lesson.unitId === unit.id);
    return own.length ? [{ unit, lessons: own }] : [];
  });
  const started = units.find(({ lessons: own }) =>
    own.some((lesson) => lesson.id === state?.lesson.id),
  );
  const discard = (
    <Button
      variant="ghost"
      size="medium"
      icon="trash"
      label={t('exercise.levelFiveDiscard')}
      disabled={busy}
      onPress={() => {
        void flow.discard();
      }}
    />
  );
  return (
    <SubPage title={title} intro={t('exercise.levelFiveInternal')} spread>
      {problem ? (
        <View style={styles.group}>
          <ProblemCard
            text={t(PROBLEMS[problem])}
            action={{
              label: t('exercise.levelFiveReload'),
              disabled: busy,
              onPress: () => {
                void flow.load();
              },
            }}
          />
          {stored ? discard : null}
        </View>
      ) : stored && state ? (
        <View testID="level-five-resume" style={styles.group}>
          <RestStage
            title={text(state.lesson.titleKey)}
            text={started ? text(started.unit.titleKey) : ''}
            progress={progressOf(state)}
            action={
              <Button
                variant="hero"
                icon="play"
                label={t('exercise.levelFiveResume')}
                disabled={busy}
                onPress={flow.resume}
              />
            }
          />
          {discard}
        </View>
      ) : null}
      <LevelFiveStatus flow={flow} />
      <Grid columns={wide ? 2 : 1} loose>
        {units.map(({ unit, lessons: own }) => (
          <Section key={unit.id} title={text(unit.titleKey)}>
            <ListGroup>
              {own.map((lesson, index) => (
                <ListItem
                  key={lesson.id}
                  testID={`level-five-open-${lesson.id}`}
                  label={text(lesson.titleKey)}
                  // Es gibt immer nur einen gespeicherten Durchgang.
                  disabled={busy || stored || problem !== null}
                  onPress={() => {
                    void flow.start(lesson.id);
                  }}
                  last={index === own.length - 1}
                />
              ))}
            </ListGroup>
          </Section>
        ))}
      </Grid>
      <AppText role="note" variant="footnote" tone="muted">
        {t('exercise.levelFiveDraft')}
      </AppText>
    </SubPage>
  );
}

/** Ob der Durchgang gerade gespeichert wird, gespeichert ist oder nur im Arbeitsspeicher steht */
export function LevelFiveStatus({ flow }: { readonly flow: LevelFiveFlow }) {
  const { t } = useTranslation();
  const { busy, memory, stored } = flow;
  if (!busy && !memory && !stored) return null;
  return (
    <AppText role="status" variant="footnote" tone="muted" style={styles.status}>
      {t(
        busy
          ? 'exercise.levelFiveSaving'
          : memory
            ? 'exercise.levelFiveMemory'
            : 'exercise.levelFiveSaved',
      )}
    </AppText>
  );
}

const styles = StyleSheet.create({
  group: { gap: SPACE.s },
  status: { textAlign: 'center' },
});
