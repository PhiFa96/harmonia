import type { ExamRun } from '@harmonia/content';
import { PASS_PERCENT, examEndKey, examResult } from '@harmonia/content';
import { catalogue } from '@harmonia/content/catalogue';
import { SPACE } from '@harmonia/ui';
import {
  AppText,
  Card,
  Icon,
  ListGroup,
  ListItem,
  ProgressBar,
  useUiTheme,
} from '@harmonia/ui/native';
import { router } from 'expo-router';
import type { RefObject } from 'react';
import { useTranslation } from 'react-i18next';
import type { ViewInstance } from 'react-native';
import { StyleSheet, View } from 'react-native';

import { useContentText } from '@/content/use-content-text';
import { useLearningState } from '@/state/learning';
import { Columns } from './columns';
import { DetailRow } from './detail-row';
import { AREA_ICON } from './exam-lobby';
import { ResultStage } from './result-stage';
import { Section } from './section';
import { StepDock } from './step-dock';
import { RoundRecap } from './task-progress';

export interface ExamResultProps {
  readonly run: ExamRun;
  /** Ziel für den Fokus nach dem Wechsel auf die Auswertung */
  readonly titleRef: RefObject<ViewInstance | null>;
  readonly onAgain: () => void;
}

/** Auswertung einer Prüfung: Punkte, jede Aufgabe als Note, die beiden Bereiche und passende Lektionen */
export function ExamResult({ run, titleRef, onAgain }: ExamResultProps) {
  const { t } = useTranslation();
  const result = examResult(run);
  return (
    <>
      <Columns
        first={
          <>
            <ResultStage
              title={t('exam.result')}
              titleRef={titleRef}
              score={{ correct: result.points, total: result.maxPoints }}
              summary={t('exam.resultSummary', {
                points: result.points,
                maximum: result.maxPoints,
                reason: t(`exam.end_${examEndKey(run, result)}`),
              })}
              // Dieselbe Marke wie in den Lektionen, nur für die Noten im Bild: Eine Bestehensgrenze
              // hat die Prüfung nicht.
              celebrate={result.points * 100 >= result.maxPoints * PASS_PERCENT}
            >
              {result.unanswered > 0 ? (
                <AppText tone="onHeroMuted" style={styles.center}>
                  {t('exam.unanswered', { count: result.unanswered })}
                </AppText>
              ) : null}
            </ResultStage>
            <Card>
              <RoundRecap
                session={run.session}
                label={t('exercise.progressLabel')}
                text={t('exam.correctQuestions', {
                  correct: result.areas.reduce((sum, area) => sum + area.correct, 0),
                  count: run.session.items.length,
                })}
              />
            </Card>
          </>
        }
        second={
          <>
            <Section title={t('exam.areasTitle')}>
              <Card style={styles.areas}>
                {result.areas.map((area) => (
                  <AreaRow key={area.area} {...area} />
                ))}
              </Card>
            </Section>
            <Section title={t('exam.recommendations')}>
              {result.recommendations.length ? (
                <Recommendations lessons={result.recommendations} />
              ) : (
                <Card>
                  <DetailRow icon="check" text={t('exam.noRecommendations')} />
                </Card>
              )}
            </Section>
          </>
        }
      />
      <StepDock label={t('exam.newExam')} onNext={onAgain} />
    </>
  );
}

function AreaRow({
  area,
  points,
  maxPoints,
  correct,
  total,
}: ReturnType<typeof examResult>['areas'][number]) {
  const { t } = useTranslation();
  const { colors } = useUiTheme();
  const score = t('exam.areaPoints', { points, maximum: maxPoints, correct, count: total });
  return (
    <View style={styles.area}>
      <View style={styles.areaTitle}>
        <View aria-hidden>
          <Icon name={AREA_ICON[area]} color={colors.primary} />
        </View>
        <AppText variant="title3" role="none" style={styles.areaName}>
          {t(`exam.area_${area}`)}
        </AppText>
        <AppText variant="small" tone="muted">
          {score}
        </AppText>
      </View>
      <ProgressBar
        value={maxPoints > 0 ? points / maxPoints : 0}
        label={t(`exam.area_${area}`)}
        valueText={score}
      />
    </View>
  );
}

/** Lektionen zu den Aufgaben, die noch nicht saßen; gesperrte führen zum Lernpfad. */
function Recommendations({ lessons }: { readonly lessons: readonly string[] }) {
  const { t } = useTranslation();
  const text = useContentText();
  const path = useLearningState((state) => state.path);
  return (
    <ListGroup>
      {lessons.map((id, index) => {
        const lesson = catalogue.lessons.find((entry) => entry.id === id);
        const status = path
          .flatMap((unit) => unit.lessons)
          .find((entry) => entry.id === id)?.status;
        const open = status !== undefined && status !== 'locked';
        return (
          <ListItem
            key={id}
            icon={open ? 'play' : 'lock'}
            label={lesson ? text(lesson.titleKey) : id}
            {...(open ? {} : { description: t('exam.lockedLesson') })}
            onPress={() => {
              if (open) router.push({ pathname: '/lesson', params: { id } });
              else router.dismissTo('/');
            }}
            last={index === lessons.length - 1}
          />
        );
      })}
    </ListGroup>
  );
}

const styles = StyleSheet.create({
  center: { textAlign: 'center' },
  areas: { gap: SPACE.l },
  area: { gap: SPACE.s },
  areaTitle: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: SPACE.s },
  areaName: { flexGrow: 1 },
});
