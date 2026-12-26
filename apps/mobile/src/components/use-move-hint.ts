import { useTranslation } from 'react-i18next';
import { Platform } from 'react-native';
import { useWide } from './use-wide';

/** Wie sich eine gesetzte Note verschieben lässt; am Rechner auch mit den Pfeiltasten. */
export function useMoveHint(): string {
  const { t } = useTranslation();
  const keys = useWide() && Platform.OS === 'web';
  return t(keys ? 'exercise.staffMoveKeysHint' : 'exercise.staffMoveHint');
}
