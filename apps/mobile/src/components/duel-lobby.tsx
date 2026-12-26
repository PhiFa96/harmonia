import type { DuelView } from '@harmonia/content';
import { formatDate, formatNumber } from '@harmonia/i18n';
import { SPACE } from '@harmonia/ui';
import type { IconName } from '@harmonia/ui/native';
import { AppText, Button, Card } from '@harmonia/ui/native';
import { randomUUID } from 'expo-crypto';
import type { ReactNode, RefObject } from 'react';
import { useTranslation } from 'react-i18next';
import type { ScrollViewInstance, ViewInstance } from 'react-native';
import { StyleSheet } from 'react-native';

import { useLocale } from '@/i18n';
import { currentOrigin } from '@/social/invite-code';
import { inviteLink } from '@/social/invite-link';
import { acceptDuel, cancelDuel, findDuel, inviteDuel, useDuel } from '@/state/duel';
import { AccountStage } from './account-stage';
import { BannerStage, BannerTitle } from './banner-stage';
import { Columns } from './columns';
import { DetailRow } from './detail-row';
import type { DuelGame } from './duel-hud';
import { DUET, DuelResult, DuelWait, KIND_ICONS } from './duel-stages';
import { InviteCard } from './invite-card';
import { InviteForm } from './invite-form';
import { Section } from './section';
import { SubPage } from './sub-page';
import type { Action } from './use-action';

export interface DuelLobbyProps {
  readonly scroll: RefObject<ScrollViewInstance | null>;
  /** `null`, bis der Server zum ersten Mal geantwortet hat */
  readonly view: DuelView | null;
  /** Das beendete Duell wurde eben gerade gespielt. */
  readonly justPlayed: boolean;
  readonly titleRef: RefObject<ViewInstance | null>;
  /** Kennung aus einem geöffneten Einladungslink, sonst leer */
  readonly invited: string;
  /** Meldung, wenn etwas nicht geladen werden konnte */
  readonly problem: ReactNode;
  readonly action: Action;
}

/** Startseite der Duelle: suchen, einladen, warten und nach dem Spiel das Ergebnis. */
export function DuelLobby(props: DuelLobbyProps) {
  const { t } = useTranslation();
  const { scroll, view, problem } = props;
  const waiting = view?.phase === 'queue' || view?.phase === 'invite';
  return (
    <SubPage ref={scroll} title={t('duel.title')} intro={t('duel.entry')} spread>
      {problem}
      {waiting ? <Waiting {...props} view={view} /> : <Ready {...props} />}
    </SubPage>
  );
}

/** Dieselbe Seite ohne Konto: worum es geht und der Weg zum Konto */
export function DuelGuest() {
  const { t } = useTranslation();
  return (
    <SubPage title={t('duel.title')} intro={t('duel.entry')} spread>
      <AccountStage notes={DUET} title={t('duel.stageTitle')} text={t('duel.guest')} />
      <DuelRules />
    </SubPage>
  );
}

function Waiting({
  view,
  action,
}: {
  readonly view: Extract<DuelView, { readonly phase: 'queue' | 'invite' }>;
  readonly action: Action;
}) {
  const { t } = useTranslation();
  const locale = useLocale();
  if (view.phase === 'queue')
    return (
      <DuelWait
        title={t('duel.searching')}
        text={t('duel.ghostWait')}
        action={
          <Button
            variant="hero"
            label={t('duel.cancel')}
            disabled={action.busy}
            onPress={() => {
              action.run(cancelDuel);
            }}
          />
        }
      />
    );
  const link = inviteLink('duel', view.token, currentOrigin());
  return (
    <>
      <DuelWait title={t('duel.inviteReady')} text={t('duel.inviteWait')} />
      <InviteCard
        link={link}
        message={t('duel.shareMessage', { link, code: view.token })}
        expiry={t('friends.inviteExpiry', {
          date: formatDate(new Date(view.expiresAt), locale, { timeStyle: 'short' }),
        })}
        action={action}
        onRevoke={cancelDuel}
      />
    </>
  );
}

function Ready({ view, justPlayed, titleRef, invited, action }: DuelLobbyProps) {
  const { t } = useTranslation();
  const finished = view?.phase === 'game' && view.state === 'finished' ? view : null;
  const find = (
    <Button
      variant="hero"
      icon="bolt"
      label={t('duel.find')}
      disabled={action.busy}
      onPress={() => {
        action.run(findDuel);
      }}
    />
  );
  const stage = finished ? (
    <>
      <DuelResult game={finished} justPlayed={justPlayed} titleRef={titleRef} action={find} />
      <ResultDetails game={finished} />
    </>
  ) : (
    <BannerStage notes={DUET} action={find}>
      <BannerTitle>{t('duel.stageTitle')}</BannerTitle>
      <AppText tone="onHeroMuted">{t('duel.stageText')}</AppText>
    </BannerStage>
  );
  const form = (
    <InviteForm
      key={invited}
      initial={invited}
      action={action}
      onAccept={async (code) => {
        await acceptDuel(code);
        const { error } = useDuel.getState();
        return error === null
          ? null
          : t(
              error === 'missing'
                ? 'duel.inviteMissing'
                : error === 'conflict'
                  ? 'duel.inviteTaken'
                  : error === 'active'
                    ? 'duel.inviteBusy'
                    : error === 'source'
                      ? 'rush.source'
                      : 'duel.error',
            );
      }}
    />
  );
  return (
    <>
      {/* Wer über einen Einladungslink kommt, will zuerst annehmen. */}
      {invited ? <Section title={t('duel.invited')}>{form}</Section> : null}
      {stage}
      <Columns
        first={
          <Section title={t('duel.friendTitle')}>
            <Card style={styles.card}>
              <AppText>{t('duel.friendText')}</AppText>
              <Button
                size="medium"
                variant="secondary"
                icon="mail"
                label={t('duel.invite')}
                disabled={action.busy}
                onPress={() => {
                  action.run(() => inviteDuel(randomUUID()));
                }}
              />
            </Card>
            {invited ? null : form}
          </Section>
        }
        second={<DuelRules />}
      />
    </>
  );
}

/** Was das Duell gebracht hat und gegen wen es ging */
function ResultDetails({ game }: { readonly game: DuelGame }) {
  const { t } = useTranslation();
  const locale = useLocale();
  const { kind, ratingBefore, ratingAfter } = game;
  const rounded = (rating: number) => formatNumber(Math.round(rating), locale);
  return (
    <Card style={styles.rows}>
      {kind === 'live' ? null : (
        <DetailRow
          icon={KIND_ICONS[kind]}
          text={t(kind === 'ghost' ? 'duel.ghostDisclosure' : 'duel.friendDisclosure')}
        />
      )}
      <DetailRow
        icon="target"
        text={
          kind === 'live' && ratingBefore !== null && ratingAfter !== null
            ? t('duel.rating', { before: rounded(ratingBefore), after: rounded(ratingAfter) })
            : t('duel.unrated')
        }
      />
    </Card>
  );
}

function DuelRules() {
  const { t } = useTranslation();
  const rules: readonly (readonly [IconName, string])[] = [
    ['clock', t('duel.ruleTime')],
    ['note', t('duel.ruleMistakes')],
    ['people', t('duel.rulePairing')],
    ['bolt', t('duel.reward')],
    ['mail', t('duel.ruleUnrated')],
    ['globe', t('duel.running')],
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
});
