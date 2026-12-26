import type { FriendsView } from '@harmonia/content';
import { formatDate, formatNumber } from '@harmonia/i18n';
import { SPACE } from '@harmonia/ui';
import { AppText, BottomSheet, Button, Chip, ListGroup, ProgressBar } from '@harmonia/ui/native';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { useLocale } from '@/i18n';
import { changeFriends } from '@/state/friends';
import type { BannerNote } from './banner-stage';
import { BannerStage, BannerTitle } from './banner-stage';
import { FriendRow, useFriendTexts } from './friend-row';
import type { Action } from './use-action';

const DAY = 86400000;
/** Eine Tonleiter bis zur Oktave steht für das ganze Ziel. */
const SCALE = 8;

/** Zwei Stimmen in parallelen Terzen; `alone` lässt die zweite verblassen. */
export function thirds(alone: boolean): readonly BannerNote[] {
  const own = [0, 2, 4, 3, 5];
  return own.flatMap((position, index) => {
    const at = index / (own.length - 1);
    return [
      { position: position + 2, at, stem: 'up' as const, faint: alone },
      { position, at, stem: 'down' as const, accent: index === own.length - 1 },
    ];
  });
}

const climb = (share: number): readonly BannerNote[] => {
  const reached = Math.floor(share * SCALE);
  return Array.from({ length: SCALE }, (_, index) => ({
    position: index,
    accent: index === reached,
    faint: index > reached,
  }));
};

/** Wochenquest auf der Bühne: läuft, ist geschafft, kann beginnen oder ist für diese Woche vorbei. */
export function QuestStage({
  view,
  action,
}: {
  readonly view: FriendsView;
  readonly action: Action;
}) {
  const { t } = useTranslation();
  const [choosing, setChoosing] = useState(false);
  if (view.quest) return <RunningQuest quest={view.quest} view={view} />;
  if (view.questUsed)
    return (
      <Stage badges={view.badges} title={t('friends.questTitle')} notes={climb(0)}>
        <AppText tone="onHeroMuted">{t('friends.questUsed')}</AppText>
      </Stage>
    );
  return (
    <>
      <Stage
        badges={view.badges}
        title={t('friends.questTitle')}
        notes={climb(0)}
        action={
          <Button
            variant="hero"
            icon="people"
            label={t('friends.questChoose')}
            disabled={action.busy}
            onPress={() => {
              setChoosing(true);
            }}
          />
        }
      >
        <AppText tone="onHeroMuted">{t('friends.questEmpty')}</AppText>
      </Stage>
      <PartnerSheet
        friends={view.friends}
        visible={choosing}
        action={action}
        onClose={() => {
          setChoosing(false);
        }}
      />
    </>
  );
}

function RunningQuest({
  quest,
  view,
}: {
  readonly quest: NonNullable<FriendsView['quest']>;
  readonly view: FriendsView;
}) {
  const { t } = useTranslation();
  const locale = useLocale();
  // Gefeiert wird nur, wenn das Ziel fällt, während die Seite offen ist.
  const [open] = useState(!quest.completed);
  const partner = view.friends.findIndex(({ id }) => id === quest.friendId);
  const xp = (value: number) => formatNumber(value, locale);
  const sum = quest.ownXp + quest.friendXp;
  const share = quest.completed ? 1 : Math.min(1, sum / quest.target);
  const together = t('friends.questTogether', { sum: xp(sum), target: xp(quest.target) });
  return (
    <Stage
      badges={view.badges}
      partner={partner < 0 ? null : t('friends.questPartner', { number: partner + 1 })}
      title={quest.completed ? t('friends.questCompleted') : together}
      notes={climb(share)}
      done={quest.completed}
      celebrate={open && quest.completed}
    >
      <ProgressBar
        tone="hero"
        value={share}
        label={t('friends.questTitle')}
        valueText={together}
        style={styles.bar}
      />
      <AppText tone="onHeroMuted">
        {t('friends.questProgress', { own: xp(quest.ownXp), friend: xp(quest.friendXp) })}
      </AppText>
      <AppText tone="onHeroMuted">
        {quest.completed
          ? t('friends.questBadge')
          : t('friends.questEnds', {
              date: formatDate(new Date(Date.parse(quest.week) + 7 * DAY), locale, {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                hour: '2-digit',
                minute: '2-digit',
              }),
            })}
      </AppText>
    </Stage>
  );
}

function Stage({
  badges,
  partner = null,
  title,
  notes,
  done = false,
  celebrate = false,
  action,
  children,
}: {
  readonly badges: number;
  readonly partner?: string | null;
  readonly title: string;
  readonly notes: readonly BannerNote[];
  readonly done?: boolean;
  readonly celebrate?: boolean;
  readonly action?: ReactNode;
  readonly children: ReactNode;
}) {
  const { t } = useTranslation();
  return (
    <BannerStage
      notes={notes}
      celebrate={celebrate}
      {...(done ? { medal: 'trophy' as const } : {})}
      {...(action === undefined ? {} : { action })}
    >
      {partner !== null || badges > 0 ? (
        <View style={styles.chips}>
          {partner === null ? null : <Chip tone="hero" icon="people" label={partner} />}
          {badges > 0 ? (
            <Chip tone="hero" icon="trophy" label={t('friends.badges', { count: badges })} />
          ) : null}
        </View>
      ) : null}
      <BannerTitle>{title}</BannerTitle>
      {children}
    </BannerStage>
  );
}

/** Auswahl, mit wem die Quest dieser Woche beginnt */
function PartnerSheet({
  friends,
  visible,
  action,
  onClose,
}: {
  readonly friends: FriendsView['friends'];
  readonly visible: boolean;
  readonly action: Action;
  readonly onClose: () => void;
}) {
  const { t } = useTranslation();
  const texts = useFriendTexts();
  return (
    <BottomSheet
      visible={visible}
      title={t('friends.startQuest')}
      closeLabel={t('common.close')}
      onClose={onClose}
    >
      <AppText tone="muted">{t('friends.questOnce')}</AppText>
      <ListGroup>
        {friends.map((friend, index) => {
          const { name, stats } = texts(friend, index);
          return (
            <FriendRow
              key={friend.id}
              id={friend.id}
              name={name}
              text={stats}
              press={{
                label: `${t('friends.startQuestWith', { count: index + 1 })}, ${stats}`,
                disabled: action.busy,
                onPress: () => {
                  onClose();
                  action.run(() => changeFriends({ action: 'quest', friendId: friend.id }));
                },
              }}
            />
          );
        })}
      </ListGroup>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.s, paddingBottom: SPACE.s },
  bar: { marginVertical: SPACE.s },
});
