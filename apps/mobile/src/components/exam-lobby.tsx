import type { ExamArea, ExamTemplate, ExamTemplateId } from '@harmonia/content';
import { SPACE } from '@harmonia/ui';
import type { IconName } from '@harmonia/ui/native';
import { AppText, Card, ListGroup, ListItem } from '@harmonia/ui/native';
import { useTranslation } from 'react-i18next';
import { StyleSheet } from 'react-native';

import type { BannerNote } from './banner-stage';
import { BannerStage, BannerTitle } from './banner-stage';
import { Columns } from './columns';
import { DetailRow } from './detail-row';
import { clockText } from './game-hud';
import { ProblemCard } from './problem-card';
import { Section } from './section';
import { StartDock } from './start-dock';
import { SubPage } from './sub-page';
import { TimeKeys } from './time-keys';

export const AREA_ICON: Readonly<Record<ExamArea, IconName>> = {
  theory: 'note',
  aural: 'headphones',
};

/** Höchste Stufe des Bogens über der untersten Linie */
const TOP = 7;
/** Pause zwischen den beiden Bereichen, in Notenabständen */
const BREATH = 0.9;

const areaCount = (template: ExamTemplate, area: ExamArea): number =>
  template.questions.filter((question) => question.area === area).length;

/** Eine Note je Aufgabe: Die Musiktheorie steigt an, nach einem Atemzug führt die Gehörbildung zurück. */
function motif(template: ExamTemplate): readonly BannerNote[] {
  const theory = areaCount(template, 'theory');
  const aural = areaCount(template, 'aural');
  const last = theory + aural - 1 + BREATH;
  const step = (index: number, count: number) => Math.round((TOP * index) / Math.max(1, count - 1));
  return [
    ...Array.from({ length: theory }, (_, index) => ({
      position: step(index, theory),
      at: index / last,
      accent: index === 0,
    })),
    ...Array.from({ length: aural }, (_, index) => ({
      position: TOP - step(index, aural),
      at: (theory + index + BREATH) / last,
    })),
  ];
}

export interface ExamLobbyProps {
  readonly templates: readonly ExamTemplate[];
  /** Gewählte Prüfung; fehlt, solange keine freigegeben ist. */
  readonly selected: ExamTemplate | undefined;
  readonly onSelect: (id: ExamTemplateId) => void;
  /** Die gewählte Prüfung ließ sich nicht zusammenstellen. */
  readonly failed: boolean;
  readonly onStart: () => void;
}

/** Startseite des Prüfungsmodus: Prüfung wählen, Programm und Regeln lesen, starten. */
export function ExamLobby({ templates, selected, onSelect, failed, onStart }: ExamLobbyProps) {
  const { t } = useTranslation();
  if (!selected)
    return (
      <SubPage title={t('exam.title')} intro={t('exam.entry')}>
        <Card>
          <AppText>{t('exam.unavailable')}</AppText>
        </Card>
      </SubPage>
    );
  const details = (template: ExamTemplate) =>
    t('exam.templateDetails', {
      count: template.questions.length,
      minutes: template.minutes,
      points: template.questions.length * template.pointsPerQuestion,
    });
  return (
    <SubPage title={t('exam.title')} intro={t('exam.entry')} spread>
      {failed ? <ProblemCard text={t('exam.unavailable')} /> : null}
      <BannerStage notes={motif(selected)}>
        <BannerTitle>{t('exam.stageTitle')}</BannerTitle>
        <AppText tone="onHeroMuted">{t('exam.stageText')}</AppText>
      </BannerStage>
      <Columns
        first={
          <>
            <Section title={t('exam.chooseTitle')}>
              <TimeKeys
                label={t('exam.chooseTitle')}
                names="long"
                keys={templates.map((template) => {
                  const name = t(`exam.template_${template.id}`);
                  return {
                    id: template.id,
                    time: clockText(template.minutes * 60),
                    name,
                    spoken: `${name}, ${details(template)}`,
                  };
                })}
                selected={selected.id}
                onSelect={onSelect}
              />
            </Section>
            <Section title={t('exam.programTitle')}>
              <ListGroup>
                <ListItem
                  icon={AREA_ICON.theory}
                  label={t('exam.area_theory')}
                  value={t('exam.areaQuestions', { count: areaCount(selected, 'theory') })}
                />
                <ListItem
                  icon={AREA_ICON.aural}
                  label={t('exam.area_aural')}
                  description={t('exam.auralNeeds')}
                  value={t('exam.areaQuestions', { count: areaCount(selected, 'aural') })}
                  last
                />
              </ListGroup>
            </Section>
          </>
        }
        second={
          <Section title={t('exam.rulesTitle')}>
            <Card style={styles.rules}>
              <DetailRow icon="clock" text={t('exam.ruleClock')} />
              <DetailRow icon="lock" text={t('exam.ruleAnswers')} />
              <DetailRow
                icon="star"
                text={t('exam.rulePoints', { count: selected.pointsPerQuestion })}
              />
              <DetailRow icon="school" text={t('exam.ruleSimulation')} />
            </Card>
          </Section>
        }
      />
      <StartDock
        note={details(selected)}
        action={{ icon: 'play', label: t('exam.start'), onPress: onStart }}
      />
    </SubPage>
  );
}

const styles = StyleSheet.create({ rules: { gap: SPACE.l } });
