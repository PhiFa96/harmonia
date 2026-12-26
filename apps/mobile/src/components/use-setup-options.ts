import type { IconName } from '@harmonia/ui/native';
import { useTranslation } from 'react-i18next';

const GOALS = [
  ['hobby', 'note'],
  ['school', 'school'],
  ['exam', 'trophy'],
  ['ensemble', 'people'],
] as const satisfies readonly (readonly [string, IconName])[];
const EXPERIENCES = [
  ['new', 1],
  ['basics', 2],
  ['experienced', 3],
] as const;
const PLACEMENTS = [
  ['later', 'path'],
  ['requested', 'target'],
] as const satisfies readonly (readonly [string, IconName])[];
const DAILY_GOALS = [10, 20, 30, 50] as const;

/** Antworten der Einrichtung mit ihren Bildern; in den Lernzielen stehen später dieselben. */
export function useSetupOptions() {
  const { t } = useTranslation();
  return {
    goal: GOALS.map(([value, icon]) => ({
      value,
      label: t(`onboarding.goal_${value}`),
      description: t(`onboarding.goal_${value}Body`),
      visual: { icon },
    })),
    experience: EXPERIENCES.map(([value, level]) => ({
      value,
      label: t(`onboarding.experience_${value}`),
      description: t(`onboarding.experience_${value}Body`),
      visual: { level },
    })),
    placement: PLACEMENTS.map(([value, icon]) => ({
      value,
      label: t(`onboarding.placement_${value}`),
      visual: { icon },
    })),
    dailyGoal: DAILY_GOALS.map((value) => ({
      value,
      label: t('onboarding.dailyOption', { count: value }),
      visual: { share: value / 50 },
    })),
  };
}
