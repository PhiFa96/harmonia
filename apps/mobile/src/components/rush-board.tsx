import type { RushLeaderboard, RushMode } from '@harmonia/content';
import { RUSH_SCOPES } from '@harmonia/content';
import { formatNumber } from '@harmonia/i18n';
import { SPACE } from '@harmonia/ui';
import { AppText, Card, Chip, Segments } from '@harmonia/ui/native';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { useLocale } from '@/i18n';
import { RankRow } from './rank-row';

export interface RushBoardProps {
  readonly mode: RushMode;
  readonly scope: RushLeaderboard['scope'];
  /** Fehlt, bis die Auswahl geladen ist. */
  readonly board: RushLeaderboard | null;
  readonly onScope: (scope: RushLeaderboard['scope']) => void;
}

/** Bestenliste zum gewählten Spielmodus: heute, diese Woche, Allzeit oder unter Freunden */
export function RushBoard({ mode, scope, board, onScope }: RushBoardProps) {
  const { t } = useTranslation();
  return (
    <View style={styles.section}>
      <View style={styles.heading}>
        <AppText variant="title3" style={styles.title}>
          {t('rush.leaderboard')}
        </AppText>
        <Chip
          icon={mode === 'survival' ? 'infinity' : 'clock'}
          tone="primary"
          label={t(`rush.mode_${mode}`)}
        />
      </View>
      <Segments
        label={t('rush.leaderboard')}
        options={RUSH_SCOPES.map((value) => ({ value, label: t(`rush.scope_${value}`) }))}
        selected={scope}
        onSelect={onScope}
      />
      <Card padding={SPACE.s} style={styles.board}>
        <Entries board={board} />
      </Card>
      {scope === 'friends' ? (
        <AppText variant="footnote" tone="muted">
          {t('rush.friendsIntro')}
        </AppText>
      ) : null}
      <AppText variant="footnote" tone="muted">
        {t('rush.boardRules')}
      </AppText>
    </View>
  );
}

function Entries({ board }: { readonly board: RushLeaderboard | null }) {
  const { t } = useTranslation();
  const locale = useLocale();
  if (!board?.available || !board.entries.length)
    return (
      <AppText tone="muted" aria-live="polite" style={styles.empty}>
        {t(!board ? 'rush.loading' : board.available ? 'rush.empty' : 'rush.friendsPending')}
      </AppText>
    );
  return (
    <View role="list">
      {board.entries.map((entry) => {
        const rank = formatNumber(entry.rank, locale);
        const score = formatNumber(entry.score, locale);
        return (
          <RankRow
            key={entry.rank}
            {...(entry.isYou ? { testID: 'rush-own-rank' } : {})}
            own={entry.isYou}
            rank={rank}
            name={t(entry.isYou ? 'leagues.you' : 'rush.learner')}
            value={t('rush.points', { score })}
            label={t(entry.isYou ? 'rush.ownRank' : 'rush.rank', { rank, score })}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: SPACE.m },
  heading: { flexDirection: 'row', alignItems: 'center', gap: SPACE.m },
  title: { flex: 1 },
  board: { minHeight: 68, justifyContent: 'center' },
  empty: { padding: SPACE.s },
});
