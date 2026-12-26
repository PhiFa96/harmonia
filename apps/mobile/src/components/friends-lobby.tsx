import type { FriendsView } from '@harmonia/content';
import { formatDate } from '@harmonia/i18n';
import { SPACE } from '@harmonia/ui';
import type { IconName } from '@harmonia/ui/native';
import { AppText, Button, Card, Icon, useUiTheme } from '@harmonia/ui/native';
import { randomUUID } from 'expo-crypto';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { useLocale } from '@/i18n';
import { currentOrigin } from '@/social/invite-code';
import { inviteLink } from '@/social/invite-link';
import { changeFriends, useFriends } from '@/state/friends';
import { AccountStage } from './account-stage';
import { BannerStage, BannerTitle } from './banner-stage';
import { Columns } from './columns';
import { DetailRow } from './detail-row';
import { BlockedList, FriendList } from './friend-list';
import { QuestStage, thirds } from './friends-stage';
import { InviteCard } from './invite-card';
import { InviteForm } from './invite-form';
import { Section } from './section';
import { SubPage } from './sub-page';
import type { Action } from './use-action';

export interface FriendsLobbyProps {
  readonly actor: string;
  /** `null`, bis der Server zum ersten Mal geantwortet hat */
  readonly view: FriendsView | null;
  /** Kennung aus einem geöffneten Einladungslink, sonst leer */
  readonly invited: string;
  /** Meldung, wenn etwas nicht geladen werden konnte */
  readonly problem: ReactNode;
  readonly action: Action;
  /** Nimmt eine Einladung an; gibt den Grund zurück, wenn es nicht geht. */
  readonly onAccept: (code: string) => Promise<string | null>;
}

/** Freunde: Wochenquest oder Einladung auf der Bühne, darunter Personen, Einladungen und Regeln */
export function FriendsLobby({
  actor,
  view,
  invited,
  problem,
  action,
  onAccept,
}: FriendsLobbyProps) {
  const { t } = useTranslation();
  const [accepted, setAccepted] = useState(false);
  const [revoked, setRevoked] = useState(false);
  const create = () => {
    setRevoked(false);
    action.run(() => changeFriends({ action: 'invite', token: randomUUID() }));
  };
  // Wer über einen Einladungslink kommt, will zuerst annehmen. Danach ist der Code verbraucht.
  const first = invited !== '' && !accepted;
  const form = (
    <InviteForm
      initial={first ? invited : ''}
      action={action}
      onAccept={async (code) => {
        const reason = await onAccept(code);
        setAccepted(reason === null);
        return reason;
      }}
    />
  );
  const alone = view !== null && view.friends.length === 0;
  const invitation = (
    <Section title={t('friends.inviteTitle')}>
      {view?.invite ? (
        <OpenInvite
          invite={view.invite}
          action={action}
          onRevoke={async () => {
            await changeFriends({ action: 'revoke' });
            const next = useFriends.getState();
            setRevoked(next.error === null && next.view?.invite === null);
          }}
        />
      ) : alone ? null : (
        <Card style={styles.card}>
          <AppText>{t('friends.inviteText')}</AppText>
          <Button
            size="medium"
            variant="secondary"
            icon="mail"
            label={t('friends.createInvite')}
            disabled={action.busy || view === null}
            onPress={create}
          />
        </Card>
      )}
      {revoked && !view?.invite ? (
        <AppText role="status" tone="muted">
          {t('friends.revoked')}
        </AppText>
      ) : null}
      {first ? null : form}
    </Section>
  );
  return (
    <SubPage title={t('friends.title')} intro={t('friends.entry')} spread>
      {problem}
      {first ? <Section title={t('friends.invited')}>{form}</Section> : null}
      {accepted ? <Accepted /> : null}
      {view && !alone ? (
        <QuestStage view={view} action={action} />
      ) : (
        <BannerStage
          notes={thirds(true)}
          {...(alone && !view.invite
            ? {
                action: (
                  <Button
                    variant="hero"
                    icon="mail"
                    label={t('friends.createInvite')}
                    disabled={action.busy}
                    onPress={create}
                  />
                ),
              }
            : {})}
        >
          <BannerTitle>{t(alone ? 'friends.aloneTitle' : 'friends.guestTitle')}</BannerTitle>
          <AppText tone="onHeroMuted">
            {t(
              !alone ? 'friends.loading' : view.invite ? 'friends.inviteWait' : 'friends.aloneText',
            )}
          </AppText>
        </BannerStage>
      )}
      {view && !alone ? (
        <Columns
          first={
            <>
              <FriendList actor={actor} friends={view.friends} action={action} />
              {view.blocked.length ? <BlockedList blocked={view.blocked} action={action} /> : null}
              <Button
                size="medium"
                variant="ghost"
                icon="refresh"
                label={t('friends.refresh')}
                disabled={action.busy}
                onPress={() => {
                  action.run(() => changeFriends({ action: 'refresh' }));
                }}
              />
            </>
          }
          second={
            <>
              {invitation}
              <FriendsRules />
            </>
          }
        />
      ) : (
        <Columns
          first={
            <>
              {invitation}
              {view?.blocked.length ? <BlockedList blocked={view.blocked} action={action} /> : null}
            </>
          }
          second={<FriendsRules />}
        />
      )}
    </SubPage>
  );
}

/** Dieselbe Seite ohne Konto: worum es geht und der Weg zum Konto */
export function FriendsGuest() {
  const { t } = useTranslation();
  return (
    <SubPage title={t('friends.title')} intro={t('friends.entry')} spread>
      <AccountStage
        notes={thirds(false)}
        title={t('friends.guestTitle')}
        text={t('friends.guest')}
      />
      <FriendsRules />
    </SubPage>
  );
}

function OpenInvite({
  invite,
  action,
  onRevoke,
}: {
  readonly invite: NonNullable<FriendsView['invite']>;
  readonly action: Action;
  readonly onRevoke: () => Promise<void>;
}) {
  const { t } = useTranslation();
  const locale = useLocale();
  const link = inviteLink('friends', invite.token, currentOrigin());
  return (
    <InviteCard
      link={link}
      message={t('friends.shareMessage', { link, code: invite.token })}
      expiry={t('friends.inviteExpiry', {
        date: formatDate(new Date(invite.expiresAt), locale, {
          weekday: 'long',
          day: 'numeric',
          month: 'long',
        }),
      })}
      action={action}
      onRevoke={onRevoke}
    />
  );
}

function Accepted() {
  const { t } = useTranslation();
  const { colors } = useUiTheme();
  return (
    <Card padding={SPACE.m} style={[styles.accepted, { backgroundColor: colors.successSoft }]}>
      <View aria-hidden>
        <Icon name="check" size={24} color={colors.success} />
      </View>
      <AppText role="status" style={styles.text}>
        {t('friends.accepted')}
      </AppText>
    </Card>
  );
}

function FriendsRules() {
  const { t } = useTranslation();
  const rules: readonly (readonly [IconName, string])[] = [
    ['mail', t('friends.ruleInvite')],
    ['eye', t('friends.ruleVisible')],
    ['bolt', t('friends.ruleXp')],
    ['calendar', t('friends.ruleWeek')],
  ];
  return (
    <Section title={t('rush.howTitle')}>
      <Card style={styles.rows}>
        {rules.map(([icon, text]) => (
          <DetailRow key={icon} icon={icon} text={text} />
        ))}
      </Card>
    </Section>
  );
}

const styles = StyleSheet.create({
  card: { gap: SPACE.m },
  rows: { gap: SPACE.l },
  accepted: { flexDirection: 'row', gap: SPACE.m },
  text: { flex: 1 },
});
