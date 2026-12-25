import type { RushMode } from '@harmonia/content';
import { RUSH_MODES } from '@harmonia/content';
import { useTranslation } from 'react-i18next';

import { TimeKeys } from './time-keys';

/** Große Aufschrift der Taste; ohne Zeitlimit steht das Zeichen für unendlich. */
const TIMES: Readonly<Record<RushMode, string | null>> = {
  three: '3:00',
  five: '5:00',
  survival: null,
};

/** Spielmodus als drei Tasten nebeneinander: 3 Minuten, 5 Minuten oder ohne Zeitlimit */
export function RushModes({
  selected,
  onSelect,
}: {
  readonly selected: RushMode;
  readonly onSelect: (mode: RushMode) => void;
}) {
  const { t } = useTranslation();
  return (
    <TimeKeys
      label={t('rush.modeTitle')}
      keys={RUSH_MODES.map((mode) => ({
        id: mode,
        time: TIMES[mode],
        name: t(`rush.mode_${mode}`),
      }))}
      selected={selected}
      onSelect={onSelect}
    />
  );
}
