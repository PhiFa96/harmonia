import type { TutorConversation, TutorScope } from '@harmonia/content';
import { LOCALE_NAMES, formatDate } from '@harmonia/i18n';
import { RADIUS, SPACE } from '@harmonia/ui';
import type { IconName } from '@harmonia/ui/native';
import {
  AppText,
  BottomSheet,
  Button,
  Icon,
  IconButton,
  MusicText,
  PressRow,
  useUiTheme,
} from '@harmonia/ui/native';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { useLocale } from '@/i18n';
import { tutorTask } from '@/tutor/context';
import { ProblemCard } from './problem-card';
import { Section } from './section';

const MODE_ICONS: Readonly<Record<TutorScope['mode'], IconName>> = {
  chat: 'sparkle',
  hint: 'bulb',
  explain: 'book',
  solution: 'check',
};

export interface TutorConversationsProps {
  readonly conversations: readonly TutorConversation[];
  /** Das Gespräch, das gerade zu sehen ist */
  readonly openId: string | null;
  /** Während eine Antwort ankommt, bleibt das Gespräch offen. */
  readonly disabled: boolean;
  readonly onOpen: (id: string) => void;
  readonly onRemove: (conversation: TutorConversation) => void;
}

/** Gespeicherte Gespräche, jedes mit einer Taste zum Löschen */
export function TutorConversations({
  conversations,
  openId,
  disabled,
  onOpen,
  onRemove,
}: TutorConversationsProps) {
  return (
    <View role="list" style={styles.list}>
      {conversations.map((conversation) => (
        <Row
          key={conversation.id}
          conversation={conversation}
          open={conversation.id === openId}
          disabled={disabled}
          onOpen={() => {
            onOpen(conversation.id);
          }}
          onRemove={() => {
            onRemove(conversation);
          }}
        />
      ))}
    </View>
  );
}

function Row({
  conversation,
  open,
  disabled,
  onOpen,
  onRemove,
}: {
  readonly conversation: TutorConversation;
  readonly open: boolean;
  readonly disabled: boolean;
  readonly onOpen: () => void;
  readonly onRemove: () => void;
}) {
  const { t } = useTranslation();
  const locale = useLocale();
  const { colors } = useUiTheme();
  const scope = conversation.context;
  const task = useMemo(() => tutorTask(scope), [scope]);
  const kind = t(`tutor.kind_${scope.mode}`);
  const title = task?.prompt ?? conversation.question ?? kind;
  const date = formatDate(new Date(conversation.created_at), locale, {
    day: 'numeric',
    month: 'long',
    hour: 'numeric',
    minute: '2-digit',
  });
  const details = [
    ...(scope.mode === 'chat' || title === kind ? [] : [kind]),
    open ? t('tutor.conversationOpen') : date,
    ...(scope.locale === locale ? [] : [LOCALE_NAMES[scope.locale]]),
  ].join(' · ');
  return (
    <View
      role="listitem"
      style={[styles.row, open ? { backgroundColor: colors.primarySoft } : null]}
    >
      <PressRow
        role="button"
        aria-disabled={disabled || open}
        disabled={disabled || open}
        onPress={onOpen}
        style={styles.open}
      >
        <Icon name={MODE_ICONS[scope.mode]} size={20} color={colors.primary} />
        <View style={styles.texts}>
          <MusicText variant="small" numberOfLines={2}>
            {title}
          </MusicText>
          <AppText variant="footnote" tone="muted">
            {details}
          </AppText>
        </View>
      </PressRow>
      <IconButton
        icon="trash"
        size={20}
        color={colors.textMuted}
        label={t('tutor.deleteNamed', { name: `${title}, ${date}` })}
        disabled={disabled}
        onPress={onRemove}
      />
    </View>
  );
}

/** So viele Gespräche stehen in der Randspalte, die übrigen im Blatt. */
const RECENT = 6;

/** Die letzten Gespräche am Rand breiter Bildschirme */
export function TutorRecent({
  loading,
  failed,
  more,
  onReload,
  onAll,
  ...list
}: TutorConversationsProps & {
  readonly loading: boolean;
  readonly failed: boolean;
  /** Es gibt ältere Gespräche, die noch nicht geladen sind. */
  readonly more: boolean;
  readonly onReload: () => void;
  readonly onAll: () => void;
}) {
  const { t } = useTranslation();
  const { conversations } = list;
  return (
    <Section title={t('tutor.historyTitle')}>
      {conversations.length > 0 ? (
        <TutorConversations {...list} conversations={conversations.slice(0, RECENT)} />
      ) : (
        <AppText tone="muted">
          {t(
            failed ? 'tutor.historyError' : loading ? 'tutor.historyLoading' : 'tutor.emptyHistory',
          )}
        </AppText>
      )}
      {failed || more || conversations.length > RECENT ? (
        <Button
          size="medium"
          variant="ghost"
          label={t(failed ? 'report.retry' : 'tutor.historyAll')}
          onPress={failed ? onReload : onAll}
        />
      ) : null}
    </Section>
  );
}

/** Was das Blatt zeigt: alle Gespräche oder die Rückfrage vor dem Löschen; `back` führt zur Liste zurück. */
export type TutorHistoryView =
  | { readonly kind: 'list' }
  | { readonly kind: 'remove'; readonly conversation: TutorConversation; readonly back: boolean };

export interface TutorHistorySheetProps extends TutorConversationsProps {
  /** `null`: geschlossen */
  readonly view: TutorHistoryView | null;
  readonly onView: (view: TutorHistoryView | null) => void;
  readonly loading: boolean;
  readonly failed: boolean;
  /** Es gibt ältere Gespräche, die noch nicht geladen sind. */
  readonly more: boolean;
  readonly onLoad: (more: boolean) => void;
  readonly onDelete: (id: string) => Promise<void>;
}

export function TutorHistorySheet({
  view,
  onView,
  loading,
  failed,
  more,
  onLoad,
  onDelete,
  ...list
}: TutorHistorySheetProps) {
  const { t } = useTranslation();
  const removing = view?.kind === 'remove';
  const close = () => {
    onView(null);
  };
  return (
    <BottomSheet
      visible={view !== null}
      title={t(removing ? 'tutor.deleteTitle' : 'tutor.historyTitle')}
      closeLabel={t('common.close')}
      onClose={close}
    >
      {removing ? (
        <Removal
          key={view.conversation.id}
          onCancel={() => {
            onView(view.back ? { kind: 'list' } : null);
          }}
          onConfirm={() => onDelete(view.conversation.id)}
        />
      ) : (
        <>
          {list.conversations.length > 0 ? (
            <TutorConversations {...list} />
          ) : failed ? null : (
            <AppText tone="muted" aria-live="polite">
              {t(loading ? 'tutor.historyLoading' : 'tutor.emptyHistory')}
            </AppText>
          )}
          {failed ? (
            <ProblemCard
              text={t('tutor.historyError')}
              action={{
                label: t('report.retry'),
                disabled: loading,
                onPress: () => {
                  onLoad(false);
                },
              }}
            />
          ) : more ? (
            <Button
              size="medium"
              variant="secondary"
              label={t('tutor.moreConversations')}
              disabled={loading}
              onPress={() => {
                onLoad(true);
              }}
            />
          ) : null}
        </>
      )}
    </BottomSheet>
  );
}

function Removal({
  onCancel,
  onConfirm,
}: {
  readonly onCancel: () => void;
  readonly onConfirm: () => Promise<void>;
}) {
  const { t } = useTranslation();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  return (
    <>
      <AppText>{t('tutor.deleteBody')}</AppText>
      {failed ? (
        <AppText role="alert" tone="danger">
          {t('tutor.deleteError')}
        </AppText>
      ) : null}
      <Button
        variant="danger"
        icon="trash"
        label={t('tutor.confirmDelete')}
        disabled={busy}
        onPress={() => {
          setBusy(true);
          setFailed(false);
          onConfirm().catch(() => {
            setBusy(false);
            setFailed(true);
          });
        }}
      />
      <Button variant="ghost" label={t('tutor.cancel')} disabled={busy} onPress={onCancel} />
    </>
  );
}

const styles = StyleSheet.create({
  list: { gap: SPACE.xs },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: RADIUS.input,
  },
  open: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.m,
    minHeight: 56,
    paddingLeft: SPACE.m,
    paddingRight: SPACE.xs,
    paddingVertical: SPACE.s,
    borderRadius: RADIUS.input,
  },
  texts: { flex: 1, gap: 2 },
});
