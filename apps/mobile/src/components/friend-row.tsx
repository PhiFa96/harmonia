import type { FriendsView } from '@harmonia/content';
import { LEAGUE_LEVELS } from '@harmonia/content';
import { SPACE } from '@harmonia/ui';
import { AppText, Icon, PressRow, useUiTheme } from '@harmonia/ui/native';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { useMusicLocale } from '@/i18n';
import { FriendMotif, motifNames } from './friend-motif';

type Friend = FriendsView['friends'][number];

/** Wie eine befreundete Person heißt und was von ihr zu sehen ist */
export function useFriendTexts(): (
  friend: Friend,
  index: number,
) => { readonly name: string; readonly motif: string; readonly stats: string } {
  const { t } = useTranslation();
  const locale = useMusicLocale();
  return (friend, index) => ({
    name: t('friends.friend', { count: index + 1 }),
    motif: t('friends.motif', { notes: motifNames(friend.id, locale) }),
    stats: t('friends.stats', {
      count: friend.streak,
      league: LEAGUE_LEVELS[friend.leagueTier] ?? '',
    }),
  });
}

export interface FriendRowProps {
  readonly id: string;
  readonly name: string;
  readonly text: string;
  /** Die eigene Zeile ist hinterlegt. */
  readonly own?: boolean;
  readonly press?: {
    /** Genauer Name für den Screenreader */
    readonly label: string;
    readonly disabled?: boolean;
    readonly onPress: () => void;
  };
}

/** Zeile zu einer Person: links ihr Motiv, daneben Name und Angaben */
export function FriendRow({ id, name, text, own = false, press }: FriendRowProps) {
  const { colors } = useUiTheme();
  const content = (
    <>
      <FriendMotif id={id} own={own} />
      <View style={styles.texts}>
        <AppText variant="title3" role="none">
          {/* Mit Leerzeichen am Ende, sonst liest axe „1Lernserie“ als ein Wort. */}
          {`${name} `}
        </AppText>
        <AppText variant="footnote" tone="muted">
          {text}
        </AppText>
      </View>
      {press ? <Icon name="chevronRight" size={18} color={colors.borderStrong} /> : null}
    </>
  );
  return press ? (
    <PressRow
      role="button"
      aria-label={press.label}
      aria-disabled={press.disabled ?? false}
      disabled={press.disabled ?? false}
      onPress={press.onPress}
      style={styles.row}
    >
      {content}
    </PressRow>
  ) : (
    <View style={[styles.row, own ? { backgroundColor: colors.primarySoft } : null]}>
      {content}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.m,
    paddingHorizontal: SPACE.l,
    paddingVertical: SPACE.m,
  },
  texts: { flex: 1, gap: 2 },
});
