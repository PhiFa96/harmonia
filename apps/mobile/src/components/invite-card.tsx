import { RADIUS, SPACE } from '@harmonia/ui';
import { AppText, BottomSheet, Button, Card, Icon, useUiTheme } from '@harmonia/ui/native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import type { Action } from './use-action';
import { useShare } from './use-share';

export interface InviteCardProps {
  readonly link: string;
  /** Nachricht mit Link und Code, die geteilt wird */
  readonly message: string;
  /** Wie lange sie gilt, als fertiger Satz */
  readonly expiry: string;
  readonly action: Action;
  readonly onRevoke: () => Promise<void>;
}

/** Offene Einladung als Eintrittskarte: oben der Link, unter der Perforation Teilen und Zurückziehen. */
export function InviteCard({ link, message, expiry, action, onRevoke }: InviteCardProps) {
  const { t } = useTranslation();
  const { colors } = useUiTheme();
  const { outcome, share } = useShare();
  const [confirm, setConfirm] = useState(false);
  const close = () => {
    setConfirm(false);
  };
  const notch = { backgroundColor: colors.background };
  return (
    <Card padding={0}>
      <View style={styles.link}>
        <View aria-hidden style={[styles.icon, { backgroundColor: colors.accentSoft }]}>
          <Icon name="mail" size={24} color={colors.accentText} />
        </View>
        <View style={styles.texts}>
          <AppText selectable variant="small">
            {link}
          </AppText>
          <AppText variant="footnote" tone="muted">
            {expiry}
          </AppText>
        </View>
      </View>
      <View aria-hidden style={[styles.edge, { borderTopColor: colors.surfaceEdge }]}>
        <View style={[styles.notch, styles.notchLeft, notch]} />
        <View style={[styles.notch, styles.notchRight, notch]} />
      </View>
      <View style={styles.actions}>
        <Button
          label={t('friends.share')}
          onPress={() => {
            share(message);
          }}
        />
        {outcome === null ? null : (
          <AppText
            role={outcome === 'done' ? 'status' : 'alert'}
            variant="small"
            tone={outcome === 'done' ? 'success' : 'danger'}
            style={styles.outcome}
          >
            {t(outcome === 'done' ? 'friends.shared' : 'friends.shareFailed')}
          </AppText>
        )}
        <Button
          size="medium"
          variant="ghost"
          label={t('friends.revoke')}
          disabled={action.busy}
          onPress={() => {
            setConfirm(true);
          }}
        />
      </View>
      <BottomSheet
        visible={confirm}
        title={t('friends.confirmRevoke')}
        closeLabel={t('common.close')}
        onClose={close}
      >
        <Button
          label={t('friends.confirm')}
          disabled={action.busy}
          onPress={() => {
            close();
            action.run(onRevoke);
          }}
        />
        <Button variant="ghost" label={t('friends.cancel')} onPress={close} />
      </BottomSheet>
    </Card>
  );
}

const NOTCH = 20;

const styles = StyleSheet.create({
  link: { flexDirection: 'row', gap: SPACE.m, padding: SPACE.l },
  icon: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: { flex: 1, gap: SPACE.xs },
  edge: { marginHorizontal: SPACE.l, borderTopWidth: 2, borderStyle: 'dashed' },
  // Zwei Kerben in der Farbe der Seite, wie an einer abreißbaren Eintrittskarte
  notch: {
    position: 'absolute',
    top: -NOTCH / 2 - 1,
    width: NOTCH,
    height: NOTCH,
    borderRadius: RADIUS.full,
  },
  notchLeft: { left: -SPACE.l - NOTCH / 2 },
  notchRight: { right: -SPACE.l - NOTCH / 2 },
  actions: { gap: SPACE.s, padding: SPACE.l },
  outcome: { textAlign: 'center' },
});
