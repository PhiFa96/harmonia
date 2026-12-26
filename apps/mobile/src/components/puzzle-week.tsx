import type { PuzzleView } from '@harmonia/content';
import { addPuzzleDays, puzzleTarget, puzzleWeekday } from '@harmonia/content';
import { formatDate } from '@harmonia/i18n';
import { AppText, Icon, useUiTheme } from '@harmonia/ui/native';
import { StyleSheet, View } from 'react-native';

import { useLocale } from '@/i18n';
import type { BannerRibbons, BannerStageProps } from './banner-stage';
import { BAND } from './banner-stage';

/** Ruhiges Band, das unter den Noten Platz für die Wochentage lässt */
const RIBBONS: BannerRibbons = {
  narrow: {
    gap: 9,
    opacity: 0.34,
    wave: (width) => ({
      axis: 'x',
      center: BAND * 0.62,
      amplitude: BAND * 0.05,
      length: width * 1.6,
      phase: 2.6,
    }),
  },
  wide: {
    gap: 14,
    opacity: 0.36,
    fade: [0.46, 0.62],
    wave: (width, height) => ({
      axis: 'x',
      center: height * 0.42,
      amplitude: height * 0.05,
      length: width * 0.9,
      phase: 1.6,
    }),
  },
};

const DAYS = [0, 1, 2, 3, 4, 5, 6] as const;

/** Mittag in UTC, damit der Kalendertag in jeder Zeitzone derselbe bleibt */
export const puzzleDate = (day: string): Date => new Date(`${day}T12:00:00Z`);

/**
 * Die Rätselwoche als Notenbild: eine Note je Tag, jede der fünf Schwierigkeitsstufen auf einer
 * eigenen Linie. Gelb ist heute, hell sind die gelösten Tage der laufenden Serie.
 */
export function usePuzzleWeek(
  day: string,
  view: PuzzleView | null,
): Required<Pick<BannerStageProps, 'notes' | 'marks' | 'ribbons'>> {
  const locale = useLocale();
  const { colors } = useUiTheme();
  const today = puzzleWeekday(day);
  // Die Serie reicht bis heute; ist das heutige Rätsel noch offen, bis gestern.
  const last = view?.completed ? today : today - 1;
  const streak = view?.streak ?? 0;
  const solved = (weekday: number): boolean => weekday <= last && weekday > last - streak;
  return {
    ribbons: RIBBONS,
    notes: DAYS.map((weekday) => ({
      position: 2 * (puzzleTarget(weekday) - 1),
      accent: weekday === today,
      faint: weekday !== today && !solved(weekday),
    })),
    marks: DAYS.map((weekday) => (
      <View key={weekday} style={styles.mark}>
        <AppText variant="footnote" tone={weekday === today ? 'onHero' : 'onHeroMuted'}>
          {formatDate(puzzleDate(addPuzzleDays(day, weekday - today)), locale, {
            weekday: 'short',
            timeZone: 'UTC',
          })}
        </AppText>
        {solved(weekday) ? <Icon name="check" size={14} color={colors.onHero} /> : null}
      </View>
    )),
  };
}

const styles = StyleSheet.create({
  mark: { width: 36, height: 32, alignItems: 'center' },
});
