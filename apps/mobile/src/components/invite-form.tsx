import { SPACE } from '@harmonia/ui';
import { AppText, Button, Card, TextField } from '@harmonia/ui/native';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet } from 'react-native';

import { inviteCode } from '@/social/invite-code';
import type { Action } from './use-action';

export interface InviteFormProps {
  /** Kennung aus einem geöffneten Einladungslink, sonst leer */
  readonly initial: string;
  readonly action: Action;
  /** Nimmt die Einladung an; gibt den Grund zurück, wenn es nicht geht. */
  readonly onAccept: (code: string) => Promise<string | null>;
}

/** Feld für eine erhaltene Einladung: Link oder Code einfügen und annehmen. */
export function InviteForm({ initial, action, onAccept }: InviteFormProps) {
  const { t } = useTranslation();
  const [input, setInput] = useState(initial);
  const [problem, setProblem] = useState<string | null>(null);
  const code = inviteCode(input);
  return (
    <Card style={styles.card}>
      <TextField
        label={t('friends.code')}
        value={input}
        onChangeText={(value) => {
          setInput(value);
          setProblem(null);
        }}
        autoCapitalize="none"
        autoCorrect={false}
      />
      {problem === null ? null : (
        <AppText role="alert" tone="danger">
          {problem}
        </AppText>
      )}
      <Button
        size="medium"
        variant={initial ? 'primary' : 'secondary'}
        label={t('friends.accept')}
        disabled={code === null || action.busy}
        onPress={() => {
          if (code === null) return;
          action.run(async () => {
            const reason = await onAccept(code);
            setProblem(reason);
            if (reason === null) setInput('');
          });
        }}
      />
    </Card>
  );
}

const styles = StyleSheet.create({ card: { gap: SPACE.m } });
