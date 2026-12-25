import { RADIUS, SPACE, TOUCH } from '@harmonia/ui';
import type { FeedbackKind } from '@harmonia/ui/native';
import { AppText, Button, FeedbackBanner, Icon, MusicText, useUiTheme } from '@harmonia/ui/native';
import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ViewInstance } from 'react-native';
import { Platform, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';

import {
  DockBar,
  Docked,
  dockAcross,
  dockAction,
  dockInner,
  useDockAcross,
  useDockPlace,
} from './action-dock';

export interface CheckDockProps {
  /** Der zuletzt geholte Hinweis; steht über den Knöpfen, damit er beim Lösen sichtbar bleibt. */
  readonly hint?: string | undefined;
  /** Überschrift über dem Hinweis. Standard: „Hinweis“ */
  readonly hintTitle?: string | undefined;
  /** Fehlt, wenn Hinweise nicht erlaubt sind, z. B. in einer Prüfung */
  readonly nextHint?: {
    readonly label: string;
    readonly disabled: boolean;
    readonly onPress: () => void;
  };
  /** Aufschrift der Taste. Standard: „Prüfen“ */
  readonly label?: string | undefined;
  readonly disabled: boolean;
  readonly onCheck: () => void;
}

/** Leiste vor dem Prüfen: Hinweis und „Prüfen“. */
export function CheckDock(props: CheckDockProps) {
  return (
    <Docked>
      <CheckPanel {...props} />
    </Docked>
  );
}

/** Darunter (pt bei normaler Schriftgröße) stehen die beiden Tasten untereinander. */
const SIDE_BY_SIDE = 260;

function CheckPanel({ hint, hintTitle, nextHint, label, disabled, onCheck }: CheckDockProps) {
  const { t } = useTranslation();
  const across = useDockAcross();
  const { width, fontScale } = useWindowDimensions();
  const note = hint === undefined ? null : <HintNote title={hintTitle} text={hint} />;
  const help = nextHint ? (
    <Button
      variant="secondary"
      icon="bulb"
      label={nextHint.label}
      disabled={nextHint.disabled}
      onPress={nextHint.onPress}
      style={styles.hintButton}
    />
  ) : null;
  const check = (
    <Button
      label={label ?? t('practice.check')}
      disabled={disabled}
      onPress={onCheck}
      style={across ? dockAction : styles.check}
    />
  );
  return (
    <DockBar across={across}>
      {across ? (
        <>
          {help}
          <View style={styles.beside}>{note}</View>
          {check}
        </>
      ) : (
        <>
          {note}
          <View style={width / fontScale < SIDE_BY_SIDE ? styles.stack : styles.row}>
            {help}
            {check}
          </View>
        </>
      )}
    </DockBar>
  );
}

/** Höchstens dieser Anteil des Fensters; ein längerer Hinweis scrollt für sich. */
const HINT_SHARE = 0.22;

function HintNote({ title, text }: { readonly title: string | undefined; readonly text: string }) {
  const { t } = useTranslation();
  const { colors } = useUiTheme();
  const place = useDockPlace();
  const { height } = useWindowDimensions();
  const [textHeight, setTextHeight] = useState(0);
  const limit = Math.round(height * HINT_SHARE);
  return (
    <View style={[styles.hint, { backgroundColor: colors.accentSoft }]}>
      <Icon name="bulb" color={colors.accentText} />
      <View style={styles.hintText}>
        <AppText variant="title3">{title ?? t('exercise.hintHeading')}</AppText>
        <ScrollView
          style={[styles.hintScroll, place ? { maxHeight: limit } : null]}
          onContentSizeChange={(_, contentHeight) => {
            setTextHeight(contentHeight);
          }}
          {...(Platform.OS === 'web' && place && textHeight > limit + 1 ? { tabIndex: 0 } : {})}
        >
          <MusicText aria-live="polite">{text}</MusicText>
        </ScrollView>
      </View>
    </View>
  );
}

export interface FeedbackDockProps {
  readonly kind: FeedbackKind;
  readonly title: string;
  readonly message: string;
  /** Nur Überschrift und „Weiter“, siehe FeedbackBanner */
  readonly brief?: boolean;
  readonly replay?: { readonly label: string; readonly onPress: () => void } | undefined;
  /** Zusatz unter der Begründung, z. B. „Mit Hinweis beantwortet“ */
  readonly note?: string | undefined;
  readonly continueLabel: string;
  readonly onContinue: () => void;
}

/** Leiste nach dem Prüfen: Rückmeldung und „Weiter“. */
export function FeedbackDock(props: FeedbackDockProps) {
  return (
    <Docked>
      <FeedbackPanel {...props} />
    </Docked>
  );
}

const MESSAGE_SHARE = 0.3;
const NEXT = { correct: 'success', wrong: 'danger', shown: 'primary' } as const;

function FeedbackPanel({
  kind,
  title,
  message,
  brief = false,
  replay,
  note,
  continueLabel,
  onContinue,
}: FeedbackDockProps) {
  const place = useDockPlace();
  const across = useDockAcross();
  const { height } = useWindowDimensions();
  const next = useRef<ViewInstance>(null);
  useFocusEffect(
    useCallback(() => {
      if (Platform.OS === 'web')
        (next.current as unknown as HTMLElement | null)?.focus({ preventScroll: true });
    }, []),
  );
  return (
    <FeedbackBanner
      kind={kind}
      title={title}
      message={message}
      brief={brief}
      {...(replay ? { onReplay: replay.onPress, replayLabel: replay.label } : {})}
      {...(place
        ? {
            maxMessageHeight: Math.round(height * MESSAGE_SHARE),
            style: [styles.band, { paddingBottom: SPACE.m + place.inset }],
            contentStyle: across ? dockAcross : dockInner,
            across,
          }
        : {})}
    >
      <View style={[styles.next, across ? dockAction : null]}>
        {note === undefined || brief ? null : (
          <AppText variant="footnote" style={across ? styles.center : null}>
            {note}
          </AppText>
        )}
        <Button
          ref={next}
          testID="exercise-next"
          variant={NEXT[kind]}
          label={continueLabel}
          onPress={onContinue}
        />
      </View>
    </FeedbackBanner>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: SPACE.m },
  stack: { gap: SPACE.m },
  // Bei wenig Platz bricht die Beschriftung des Hinweises um, „Prüfen“ bleibt breit genug.
  hintButton: { flexShrink: 1, paddingHorizontal: SPACE.m },
  check: { flexGrow: 1, flexShrink: 0, minWidth: 2.5 * TOUCH.min },
  beside: { flex: 1 },
  next: { gap: SPACE.s },
  center: { textAlign: 'center' },
  hint: {
    flexDirection: 'row',
    gap: SPACE.m,
    padding: SPACE.m,
    borderRadius: RADIUS.control,
  },
  hintText: { flex: 1, gap: SPACE.xs },
  hintScroll: { flexGrow: 0 },
  band: {
    borderRadius: 0,
    borderTopLeftRadius: RADIUS.sheet,
    borderTopRightRadius: RADIUS.sheet,
  },
});
