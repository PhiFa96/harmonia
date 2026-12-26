import type { PathUnit } from '@harmonia/content';
import { catalogue } from '@harmonia/content/catalogue';
import type { ReactNode } from 'react';
import { Fragment } from 'react';
import { View } from 'react-native';

import { useContentText } from '@/content/use-content-text';
import type { CurrentStep } from '@/state/current-step';
import { opposite, PathEnd, rowSide } from './path-ribbon';
import { PathGap, PathLevel, PathUnitCard } from './path-unit';

const reached = (unit: PathUnit): boolean =>
  unit.status === 'completed' || unit.status === 'tested';

export interface PathUnitsProps {
  readonly units: readonly PathUnit[];
  readonly expanded: readonly string[];
  readonly onToggle: (unitId: string) => void;
  /** Hervorgehobene Lektion; sie fehlt, wenn ihr Bereich gerade ausgeblendet ist */
  readonly next: CurrentStep | null;
  /** Knopf zu einer fehlenden Voraussetzung */
  readonly prerequisite?: (unitId: string) => ReactNode;
}

/** Einheiten nach Stufen auf einem durchgehenden Notensystem, mit Schlussstrich am Ende. */
export function PathUnits({
  units,
  expanded,
  onToggle,
  next,
  prerequisite = () => null,
}: PathUnitsProps) {
  const text = useContentText();
  return (
    <View>
      {units.map((unit, index) => {
        const area = catalogue.areas.find((candidate) => candidate.id === unit.areaId);
        const before = units[index - 1];
        const open = expanded.includes(unit.id);
        const level = units.filter((candidate) => candidate.level === unit.level);
        const current = unit.lessons.findIndex((lesson) => lesson.id === next?.lessonId);
        const last = rowSide(unit.lessons.length - 1, current);
        return (
          <Fragment key={unit.id}>
            {before?.level === unit.level ? null : (
              <PathLevel
                level={unit.level}
                completed={level.filter((candidate) => candidate.status === 'completed').length}
                total={level.length}
                passed={before === undefined || reached(before)}
              />
            )}
            <PathUnitCard
              unit={unit}
              areaTitle={area ? text(area.titleKey) : ''}
              expanded={open}
              onToggle={() => {
                onToggle(unit.id);
              }}
              currentLessonId={next?.unitId === unit.id ? next.lessonId : null}
              prerequisite={prerequisite}
            />
            {index === units.length - 1 ? (
              <PathEnd passed={reached(unit)} />
            ) : (
              <PathGap passed={reached(unit)} side={open ? opposite(last) : 0} />
            )}
          </Fragment>
        );
      })}
    </View>
  );
}
