import type { TutorAccount } from '@harmonia/content';
import { formatDate } from '@harmonia/i18n';
import { KEY, LAYOUT, RADIUS, SPACE, TOUCH, TYPOGRAPHY } from '@harmonia/ui';
import { AppText, Button, Icon, IconButton, KeySurface, useUiTheme } from '@harmonia/ui/native';
import type { RefObject } from 'react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { TextInputInstance } from 'react-native';
import { StyleSheet, TextInput, View } from 'react-native';

import { useLocale } from '@/i18n';
import { DockBar, useDockAcross } from './action-dock';
import { tutorErrorKey } from './tutor-notice';
import { useFinePointer } from './use-fine-pointer';
import { useGrowingInput } from './use-growing-input';

export interface TutorQuotaProps {
  readonly account: TutorAccount | null;
  readonly loading: boolean;
  readonly failed: boolean;
  readonly onRefresh: () => void;
}

export interface TutorComposerProps {
  readonly input: RefObject<TextInputInstance | null>;
  readonly draft: string;
  readonly onDraft: (text: string) => void;
  /** Es gibt schon eine Frage in diesem Gespräch. */
  readonly followUp: boolean;
  /** Der Tutor nimmt gerade Fragen an. */
  readonly ready: boolean;
  readonly sending: boolean;
  /** Eine Antwort ist abgebrochen und lässt sich erneut abrufen. */
  readonly interrupted: boolean;
  readonly quota: TutorQuotaProps;
  readonly onSend: () => void;
  readonly onStop: () => void;
  readonly onRetry: () => void;
  readonly onNew: () => void;
}

/** Leiste unten: das Fragefeld mit Sendetaste und daneben oder darunter, was heute noch geht */
export function TutorComposer({
  interrupted,
  quota,
  onRetry,
  onNew,
  ...field
}: TutorComposerProps) {
  const { t } = useTranslation();
  const across = useDockAcross();
  if (interrupted && !field.sending)
    return (
      <DockBar across={across}>
        <AppText variant="footnote" tone="muted" style={across ? styles.fill : null}>
          {t('tutor.retryHint')}
        </AppText>
        <View style={across ? styles.actions : styles.stack}>
          <Button size="medium" variant="ghost" label={t('tutor.newChat')} onPress={onNew} />
          <Button size="medium" icon="refresh" label={t('tutor.retry')} onPress={onRetry} />
        </View>
      </DockBar>
    );
  return (
    <DockBar across={across}>
      <QuestionField {...field} />
      <View style={across ? styles.beside : null}>
        <Quota {...quota} />
      </View>
    </DockBar>
  );
}

function QuestionField({
  input,
  draft,
  onDraft,
  followUp,
  ready,
  sending,
  onSend,
  onStop,
}: Omit<TutorComposerProps, 'interrupted' | 'quota' | 'onRetry' | 'onNew'>) {
  const { t } = useTranslation();
  const { colors } = useUiTheme();
  const across = useDockAcross();
  const fine = useFinePointer();
  const [focused, setFocused] = useState(false);
  useGrowingInput(input, draft);
  const blocked = !sending && (!ready || draft.trim() === '');
  // Eine Taste für beides: So behält sie den Fokus, wenn aus „Senden“ „Stoppen“ wird.
  const face = blocked ? colors.sunken : sending ? colors.surface : colors.primary;
  return (
    <View style={[styles.field, across ? styles.fill : null]}>
      <TextInput
        ref={input}
        testID="tutor-question"
        aria-label={t('tutor.questionLabel')}
        placeholder={t(followUp ? 'tutor.placeholderNext' : 'tutor.placeholder')}
        placeholderTextColor={colors.textMuted}
        value={draft}
        onChangeText={onDraft}
        multiline
        rows={1}
        maxLength={4000}
        onFocus={() => {
          setFocused(true);
        }}
        onBlur={() => {
          setFocused(false);
        }}
        onKeyPress={(event) => {
          // Mit Tastatur und Maus sendet die Eingabetaste, am Handy beginnt sie eine neue Zeile.
          const key = event.nativeEvent as unknown as KeyboardEvent;
          if (!fine || key.key !== 'Enter' || key.shiftKey || key.isComposing) return;
          event.preventDefault();
          if (!sending && !blocked) onSend();
        }}
        style={[
          styles.input,
          {
            color: colors.text,
            backgroundColor: colors.background,
            borderColor: focused ? colors.primary : colors.borderStrong,
          },
          focused ? { boxShadow: `0px 0px 0px 4px ${colors.primarySoft}` } : null,
        ]}
      />
      <KeySurface
        role="button"
        aria-label={t(sending ? 'tutor.stop' : 'tutor.send')}
        aria-disabled={blocked}
        disabled={blocked}
        face={face}
        edge={blocked ? 'transparent' : sending ? colors.surfaceEdge : colors.primaryEdge}
        border={sending ? colors.surfaceEdge : undefined}
        onPress={sending ? onStop : onSend}
        style={styles.key}
      >
        <Icon
          name={sending ? 'stop' : 'arrowRight'}
          size={26}
          strokeWidth={2.6}
          color={blocked ? colors.textMuted : sending ? colors.primaryText : colors.onPrimary}
        />
      </KeySurface>
    </View>
  );
}

/** Wie viele Fragen heute noch gehen oder warum gerade keine */
function Quota({ account, loading, failed, onRefresh }: TutorQuotaProps) {
  const { t } = useTranslation();
  const locale = useLocale();
  const { colors } = useUiTheme();
  const across = useDockAcross();
  const problem = failed
    ? t('tutor.accountError')
    : account && account.availability !== 'available'
      ? t(tutorErrorKey(account.availability))
      : null;
  const used = account?.requestsRemaining === 0;
  return (
    <View style={styles.quota}>
      {problem === null ? null : (
        <View aria-hidden>
          <Icon name="alert" size={20} color={colors.danger} />
        </View>
      )}
      <View style={[styles.fill, styles.lines]}>
        {problem === null ? null : (
          <AppText variant="small" aria-live="polite">
            {problem}
          </AppText>
        )}
        {account ? (
          <AppText
            variant={across && problem === null ? 'small' : 'footnote'}
            tone={across && problem === null ? 'default' : 'muted'}
          >
            {t('tutor.remaining', {
              remaining: account.requestsRemaining,
              limit: account.requestsLimit,
            })}
          </AppText>
        ) : loading ? (
          <AppText variant="footnote" tone="muted">
            {t('tutor.accountLoading')}
          </AppText>
        ) : null}
        {account && (across || used) ? (
          <AppText variant="footnote" tone="muted">
            {t('tutor.reset', {
              date: formatDate(new Date(account.resetAt), locale, {
                day: 'numeric',
                month: 'long',
                hour: 'numeric',
                minute: '2-digit',
              }),
            })}
          </AppText>
        ) : null}
      </View>
      {problem === null ? null : (
        <IconButton
          icon="refresh"
          label={t('tutor.refresh')}
          disabled={loading}
          onPress={onRefresh}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { flexDirection: 'row', alignItems: 'flex-end', gap: SPACE.s },
  fill: { flex: 1 },
  input: {
    ...TYPOGRAPHY.body,
    flex: 1,
    // So hoch wie die Sendetaste mit ihrer Kante
    minHeight: TOUCH.buttonLarge + KEY.edge,
    // Fünf Zeilen, danach scrollt das Feld.
    maxHeight: TYPOGRAPHY.body.lineHeight * 5 + 2 * SPACE.l,
    paddingHorizontal: SPACE.l,
    paddingVertical: SPACE.l,
    borderRadius: RADIUS.input,
    borderWidth: 2,
    textAlignVertical: 'top',
  },
  key: {
    width: TOUCH.buttonLarge,
    height: TOUCH.buttonLarge,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // So breit wie die Randspalte darüber; das Feld steht damit genau unter dem Gespräch.
  beside: { width: LAYOUT.sideWidth + SPACE.xxl - SPACE.l, paddingLeft: SPACE.xxl - SPACE.l },
  quota: { flexDirection: 'row', alignItems: 'center', gap: SPACE.s },
  lines: { gap: 2 },
  actions: { flexDirection: 'row', gap: SPACE.m },
  stack: { flexDirection: 'column-reverse', gap: SPACE.xs },
});
