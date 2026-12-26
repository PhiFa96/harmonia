import { LOCALE_NAMES } from '@harmonia/i18n';
import { LAYOUT, SPACE, TOUCH } from '@harmonia/ui';
import { AppText, Button, IconButton } from '@harmonia/ui/native';
import { useFocusEffect } from 'expo-router';
import type { ReactNode } from 'react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ScrollViewInstance, TextInputInstance, ViewInstance } from 'react-native';
import { AppState, KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuthState } from '@/auth';
import { useLocale } from '@/i18n';
import { tutorActor } from '@/tutor/client';
import { tutorTask } from '@/tutor/context';
import { tutorExchanges } from '@/tutor/exchanges';
import {
  deleteTutorConversation,
  ensureTutorActor,
  loadTutorAccount,
  loadTutorConversations,
  newTutorConversation,
  olderTutorMessages,
  openTutorConversation,
  sendTutor,
  stopTutor,
  useTutor,
} from '@/tutor/state';
import { Docked } from './action-dock';
import { LiveText } from './game-hud';
import { Page } from './page';
import { SideColumn } from './side-column';
import { TutorComposer } from './tutor-composer';
import { TutorExchange } from './tutor-exchange';
import type { TutorHistoryView } from './tutor-history';
import { TutorHistorySheet, TutorRecent } from './tutor-history';
import { TutorInvitation, TutorUpgrade } from './tutor-invitation';
import { TutorNotice, isFinalTutorError } from './tutor-notice';
import { TutorReportSheet } from './tutor-report';
import { TutorStart, TutorTaskStart } from './tutor-start';
import { TutorTaskCard } from './tutor-task-card';
import { useFinePointer } from './use-fine-pointer';
import { useFollow } from './use-follow';
import { useWide } from './use-wide';

/** So viele Nachrichten zeigt ein Gespräch höchstens. */
const MOST_MESSAGES = 1000;

/** Tutor als Tab und, mit `task`, als Seite zu einer Aufgabe */
export function TutorScreen({ task = false }: { readonly task?: boolean }) {
  useAuthState();
  const actor = tutorActor();
  // Entwurf, offene Blätter und Meldungen gehören einem Konto; mit ihm wechselt die ganze Seite.
  return <TutorPage key={actor ?? 'guest'} actor={actor} standalone={task} />;
}

function TutorPage({
  actor,
  standalone,
}: {
  readonly actor: string | null;
  readonly standalone: boolean;
}) {
  const { t } = useTranslation();
  const locale = useLocale();
  const insets = useSafeAreaInsets();
  const wide = useWide();
  const fine = useFinePointer();
  const stored = useTutor();
  const state = stored.actor === actor ? stored : null;
  const scope = state?.scope ?? null;
  const conversationId = state?.conversationId ?? null;
  const current = state?.current ?? null;
  const account = state?.account ?? null;
  const error = state?.error ?? null;
  const sending = state?.sending ?? false;
  const loading = state?.loading ?? false;
  const free = account?.tier === 'free';

  const scroll = useRef<ScrollViewInstance>(null);
  const latest = useRef<ViewInstance>(null);
  const [draft, setDraft] = useState<{
    readonly conversation: string | null;
    readonly text: string;
  }>({ conversation: null, text: '' });
  const question = draft.conversation === conversationId ? draft.text : '';
  const input = useRef<TextInputInstance>(null);
  const [history, setHistory] = useState<TutorHistoryView | null>(null);
  const [report, setReport] = useState<number | null>(null);
  /** Gespräch, in dem auf dieser Seite schon gefragt wurde; nur dann wird der Stand vorgelesen. */
  const [asked, setAsked] = useState<string | null>(null);

  const messages = state?.messages;
  const pairs = useMemo(() => {
    const saved = tutorExchanges(messages ?? []);
    if (!current) return saved;
    const { answer, request } = current;
    const silent = !sending && answer.text === '' && answer.examples.length === 0;
    return [
      ...saved,
      { question: request.message, answer: silent ? null : answer, answerId: null },
    ];
  }, [current, messages, sending]);
  const started = pairs.length > 0;
  // Ältere Nachrichten kommen oben dazu und dürfen die Seite nicht ans Ende ziehen.
  const { onOffset, resume } = useFollow(
    scroll,
    latest,
    [
      conversationId,
      messages?.at(-1)?.id,
      current?.answer.text.length,
      current?.answer.examples.length,
      current?.answer.citations?.length,
      sending,
      error,
    ].join('|'),
  );

  useFocusEffect(
    useCallback(() => {
      ensureTutorActor();
      const now = useTutor.getState();
      const untouched =
        now.scope?.mode === 'chat' &&
        now.scope.context === null &&
        now.scope.locale !== locale &&
        now.messages.length === 0 &&
        now.current === null;
      if (!now.loading && (!now.scope || untouched)) newTutorConversation(locale);
      void loadTutorAccount();
      // Im Hintergrund reißt die Verbindung am Handy ab; ein verdeckter Browser-Tab empfängt weiter.
      const listener =
        Platform.OS === 'web'
          ? null
          : AppState.addEventListener('change', (value) => {
              if (value !== 'active') stopTutor();
            });
      return () => {
        listener?.remove();
        stopTutor();
      };
    }, [locale]),
  );
  const listing = wide && !standalone && actor !== null;
  useFocusEffect(
    useCallback(() => {
      if (listing) void loadTutorConversations();
    }, [listing]),
  );
  // Nach der ersten Antwort ist ein neues Gespräch gespeichert und fehlt noch in der Liste.
  const requested = useRef<string | null>(null);
  const missing =
    listing &&
    !state?.listLoading &&
    messages !== undefined &&
    messages.length > 0 &&
    !state?.conversations.some(({ id }) => id === conversationId);
  useEffect(() => {
    if (!missing || requested.current === conversationId) return;
    requested.current = conversationId;
    void loadTutorConversations();
  }, [conversationId, missing]);

  const type = (text: string) => {
    setDraft({ conversation: conversationId, text });
  };
  const send = (text: string) => {
    resume();
    setAsked(conversationId);
    return sendTutor(text);
  };
  const ask = () => {
    const text = question.trim();
    type('');
    void send(text).then(() => {
      const after = useTutor.getState();
      // Abgewiesen, bevor der Tutor sie bekam: Die Frage steht wieder im Feld.
      if (after.error !== null && after.current === null && after.conversationId === conversationId)
        setDraft((now) =>
          now.conversation === conversationId && now.text === ''
            ? { conversation: conversationId, text }
            : now,
        );
    });
  };
  const startNew = () => {
    newTutorConversation(locale);
    void loadTutorAccount();
    if (fine) input.current?.focus();
  };
  const open = (id: string) => {
    setHistory(null);
    resume();
    void openTutorConversation(id);
  };
  const remove = async (id: string) => {
    await deleteTutorConversation(id);
    if (!useTutor.getState().scope) startNew();
    setHistory((view) => (view?.kind === 'remove' && view.back ? { kind: 'list' } : null));
  };

  const entry = state?.entry;
  const task = useMemo(() => {
    if (!scope?.context) return null;
    return (
      tutorTask(scope) ?? {
        prompt: entry?.prompt ?? t('tutor.error_content'),
        score: entry?.score,
        answer: null,
      }
    );
  }, [entry, scope, t]);
  const taskCard = task ? <TutorTaskCard {...task} locale={scope?.locale ?? locale} /> : null;

  const ready =
    scope !== null &&
    !loading &&
    !state?.retry &&
    !state?.accountError &&
    account?.availability === 'available';
  const notice =
    error === null ? null : (
      <TutorNotice
        error={error}
        onNew={startNew}
        onReload={
          scope === null && conversationId !== null
            ? () => {
                open(conversationId);
              }
            : undefined
        }
      />
    );
  const conversation = (
    <>
      {state?.older && pairs.length > 0 && state.messages.length < MOST_MESSAGES ? (
        <Button
          size="medium"
          variant="secondary"
          label={t('tutor.older')}
          disabled={loading}
          onPress={() => {
            void olderTutorMessages();
          }}
        />
      ) : null}
      {state && state.messages.length >= MOST_MESSAGES ? (
        <AppText tone="muted">{t('tutor.historyLimit')}</AppText>
      ) : null}
      {pairs.map(({ question: asking, answer, answerId }, index) => {
        const last = index === pairs.length - 1;
        const live = last && current !== null;
        return (
          <TutorExchange
            key={index}
            ref={last ? latest : undefined}
            question={asking}
            answer={answer}
            locale={scope?.locale ?? locale}
            streaming={live && sending}
            arriving={live}
            onReport={
              answerId === null
                ? undefined
                : () => {
                    setReport(answerId);
                  }
            }
          >
            {last ? notice : null}
          </TutorExchange>
        );
      })}
      {started ? null : loading ? (
        <AppText tone="muted" aria-live="polite">
          {t('tutor.conversationLoading')}
        </AppText>
      ) : (
        <>
          {notice}
          {scope?.mode === 'chat' ? (
            <TutorStart
              onPick={(text) => {
                type(text);
                if (fine) input.current?.focus();
              }}
            />
          ) : scope ? (
            <TutorTaskStart
              mode={scope.mode}
              disabled={!ready}
              onSend={(message) => {
                void send(message);
              }}
            />
          ) : null}
        </>
      )}
      {free && started ? <TutorUpgrade /> : null}
    </>
  );

  const conversations = state?.conversations ?? [];
  const list = {
    openId: scope ? conversationId : null,
    disabled: sending || loading,
    onOpen: open,
  };
  const recent = listing ? (
    <TutorRecent
      {...list}
      conversations={conversations}
      onRemove={(entry) => {
        setHistory({ kind: 'remove', conversation: entry, back: false });
      }}
      loading={state?.listLoading ?? false}
      failed={state?.listError ?? false}
      more={Boolean(state?.listNext)}
      onReload={() => {
        void loadTutorConversations();
      }}
      onAll={() => {
        setHistory({ kind: 'list' });
      }}
    />
  ) : null;

  let content: ReactNode;
  if (actor === null || (free && scope !== null && !started))
    content = (
      <TutorInvitation
        guest={actor === null}
        task={taskCard}
        history={conversations.length > 0 ? recent : null}
      />
    );
  else if (account === null && !state?.accountError)
    content = (
      <AppText tone="muted" aria-live="polite">
        {t('tutor.accountLoading')}
      </AppText>
    );
  else if (wide)
    content = (
      <View style={styles.columns}>
        <View style={styles.conversation}>{conversation}</View>
        <SideColumn>
          {taskCard}
          {started && !standalone ? (
            <Button
              size="medium"
              variant="secondary"
              icon="plus"
              label={t('tutor.newChat')}
              onPress={startNew}
            />
          ) : null}
          {recent}
        </SideColumn>
      </View>
    );
  else
    content = (
      <>
        {taskCard}
        {conversation}
      </>
    );
  const known = account !== null || (state?.accountError ?? false);
  const status = pairs.at(-1)?.answer?.status;
  const title = (
    <View style={styles.title}>
      <AppText variant={wide ? 'display' : 'title1'} style={styles.fill}>
        {t('tutor.title')}
      </AppText>
      {actor === null || wide ? null : (
        <>
          <IconButton
            icon="clock"
            label={t('tutor.history')}
            onPress={() => {
              setHistory({ kind: 'list' });
              void loadTutorConversations();
            }}
          />
          {started ? (
            <IconButton icon="plus" label={t('tutor.newChat')} onPress={startNew} />
          ) : null}
        </>
      )}
    </View>
  );
  return (
    <KeyboardAvoidingView
      style={styles.fill}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={standalone ? insets.top + SPACE.xxxl : 0}
    >
      <Page
        ref={scroll}
        spread
        dockFixed
        onOffset={onOffset}
        {...(standalone ? { title: t('tutor.title') } : wide ? {} : { pinned: title })}
      >
        <View style={styles.heading}>
          {wide && !standalone ? title : null}
          <AppText tone="muted" style={styles.disclosure}>
            {t('tutor.disclosure')}
          </AppText>
          {scope && scope.locale !== locale ? (
            <AppText variant="footnote" tone="muted">
              {t('tutor.language', { language: LOCALE_NAMES[scope.locale] })}
            </AppText>
          ) : null}
        </View>
        {content}
        {actor && scope && known && !free ? (
          <Docked>
            <TutorComposer
              input={input}
              draft={question}
              onDraft={type}
              followUp={started}
              ready={ready}
              sending={sending}
              interrupted={error !== null && Boolean(state?.retry) && !isFinalTutorError(error)}
              quota={{
                account,
                loading: state?.accountLoading ?? false,
                failed: state?.accountError ?? false,
                onRefresh: () => {
                  void loadTutorAccount();
                },
              }}
              onSend={ask}
              onStop={stopTutor}
              onRetry={() => {
                resume();
                void sendTutor('', true);
              }}
              onNew={startNew}
            />
          </Docked>
        ) : null}
        <LiveText>
          {asked === null || asked !== conversationId
            ? ''
            : sending
              ? t('tutor.sending')
              : status
                ? t(`tutor.status_${status}`)
                : ''}
        </LiveText>
      </Page>
      {report === null || conversationId === null ? null : (
        <TutorReportSheet
          key={`${conversationId}:${String(report)}`}
          conversationId={conversationId}
          messageId={report}
          onClose={() => {
            setReport(null);
          }}
        />
      )}
      <TutorHistorySheet
        {...list}
        view={history}
        onView={setHistory}
        conversations={conversations}
        onRemove={(entry) => {
          setHistory({ kind: 'remove', conversation: entry, back: true });
        }}
        loading={state?.listLoading ?? false}
        failed={state?.listError ?? false}
        more={Boolean(state?.listNext)}
        onLoad={(more) => {
          void loadTutorConversations(more);
        }}
        onDelete={remove}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  title: { flexDirection: 'row', alignItems: 'center', minHeight: TOUCH.min },
  heading: { gap: SPACE.xs },
  disclosure: { maxWidth: LAYOUT.maxContentWidth },
  columns: { flexDirection: 'row', alignItems: 'flex-start', gap: SPACE.xxl },
  conversation: { flex: 1, gap: SPACE.l },
});
