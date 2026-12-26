import type { FriendsView } from '@harmonia/content';
import { AppText, BottomSheet, Button, ListGroup, ListItem } from '@harmonia/ui/native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useMusicLocale } from '@/i18n';
import { changeFriends } from '@/state/friends';
import { motifNames } from './friend-motif';
import { FriendRow, useFriendTexts } from './friend-row';
import { Section } from './section';
import type { Action } from './use-action';

/** Alle Personen: zuerst man selbst, dann die Freunde. Antippen öffnet, was man mit ihnen tun kann. */
export function FriendList({
  actor,
  friends,
  action,
}: {
  readonly actor: string;
  readonly friends: FriendsView['friends'];
  readonly action: Action;
}) {
  const { t } = useTranslation();
  const locale = useMusicLocale();
  const texts = useFriendTexts();
  const [selected, setSelected] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const index = friends.findIndex(({ id }) => id === selected);
  const friend = friends[index];
  return (
    <Section title={t('friends.listTitle')}>
      <ListGroup>
        <FriendRow
          own
          id={actor}
          name={t('duel.you')}
          text={t('friends.ownMotif', { notes: motifNames(actor, locale) })}
        />
        {friends.map((entry, position) => {
          const { name, motif, stats } = texts(entry, position);
          return (
            <FriendRow
              key={entry.id}
              id={entry.id}
              name={name}
              text={stats}
              press={{
                label: `${name}, ${stats}, ${motif}`,
                onPress: () => {
                  setSelected(entry.id);
                  setOpen(true);
                },
              }}
            />
          );
        })}
      </ListGroup>
      {friend ? (
        <PersonSheet
          key={friend.id}
          friend={friend}
          index={index}
          visible={open}
          action={action}
          onClose={() => {
            setOpen(false);
          }}
        />
      ) : null}
    </Section>
  );
}

/** Angaben zu einer Person; Entfernen und Blockieren fragen noch einmal nach. */
function PersonSheet({
  friend,
  index,
  visible,
  action,
  onClose,
}: {
  readonly friend: FriendsView['friends'][number];
  readonly index: number;
  readonly visible: boolean;
  readonly action: Action;
  readonly onClose: () => void;
}) {
  const { t } = useTranslation();
  const { name, motif, stats } = useFriendTexts()(friend, index);
  const [confirm, setConfirm] = useState<'remove' | 'block' | null>(null);
  const close = () => {
    setConfirm(null);
    onClose();
  };
  return (
    <BottomSheet visible={visible} title={name} closeLabel={t('common.close')} onClose={close}>
      <FriendRow id={friend.id} name={motif} text={stats} />
      {confirm === null ? (
        <>
          <Button
            variant="secondary"
            label={t('friends.remove')}
            accessibilityLabel={t('friends.removeFriend', { count: index + 1 })}
            onPress={() => {
              setConfirm('remove');
            }}
          />
          <Button
            variant="ghost"
            label={t('friends.block')}
            accessibilityLabel={t('friends.blockFriend', { count: index + 1 })}
            onPress={() => {
              setConfirm('block');
            }}
          />
        </>
      ) : (
        <>
          <AppText role="status">
            {t(confirm === 'block' ? 'friends.confirmBlock' : 'friends.confirmRemove')}
          </AppText>
          <Button
            label={t(confirm === 'block' ? 'friends.block' : 'friends.remove')}
            disabled={action.busy}
            onPress={() => {
              close();
              action.run(() => changeFriends({ action: confirm, friendId: friend.id }));
            }}
          />
          <Button
            variant="ghost"
            label={t('friends.cancel')}
            onPress={() => {
              setConfirm(null);
            }}
          />
        </>
      )}
    </BottomSheet>
  );
}

/** Blockierte Personen; sie haben kein Motiv, damit man sie nicht wiedererkennt. */
export function BlockedList({
  blocked,
  action,
}: {
  readonly blocked: FriendsView['blocked'];
  readonly action: Action;
}) {
  const { t } = useTranslation();
  return (
    <Section title={t('friends.blockedTitle')}>
      <ListGroup>
        {blocked.map((id, index) => (
          <ListItem
            key={id}
            last={index === blocked.length - 1}
            label={t('friends.blocked', { count: index + 1 })}
            value={t('friends.unblock')}
            accessibilityLabel={t('friends.unblockPerson', { count: index + 1 })}
            disabled={action.busy}
            onPress={() => {
              action.run(() => changeFriends({ action: 'unblock', friendId: id }));
            }}
          />
        ))}
      </ListGroup>
    </Section>
  );
}
