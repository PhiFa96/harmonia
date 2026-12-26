import { Redirect, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AppState } from 'react-native';

import { useAuthState } from '@/auth';
import { FriendsGuest, FriendsLobby } from '@/components/friends-lobby';
import { ProblemCard } from '@/components/problem-card';
import { releaseRoute } from '@/components/release-route';
import { useAction } from '@/components/use-action';
import { changeFriends, refreshFriends, useFriends } from '@/state/friends';

/** Abstand der Abfragen (ms), damit Annahmen und XP der anderen erscheinen */
const POLL = 30000;
const KNOWN = ['auth', 'missing', 'retry', 'limit', 'rate', 'quest_active'] as const;

function FriendsScreen() {
  const { t } = useTranslation();
  const { invite, kind } = useLocalSearchParams<{ invite?: string; kind?: string }>();
  const actor = useAuthState((s) => s.session?.user.id ?? null);
  const state = useFriends();
  const action = useAction(useFriends);
  const view = actor && state.owner === actor ? state.view : null;
  const code = typeof invite === 'string' ? invite : '';
  // Eine Meldung bleibt stehen, bis die nächste Abfrage beantwortet ist. Sonst blinkt sie.
  const [error, setError] = useState(state.error);
  if (!state.loading && error !== state.error) setError(state.error);
  // Warum eine Einladung nicht angenommen wurde, steht schon am Feld.
  const [atField, setAtField] = useState<string | null>(null);
  const load = useCallback(() => {
    if (actor && kind !== 'duel') void refreshFriends();
  }, [actor, kind]);
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );
  useEffect(() => {
    if (!actor) return;
    const timer = setInterval(load, POLL);
    const listener = AppState.addEventListener('change', (next) => {
      if (next === 'active') load();
    });
    return () => {
      clearInterval(timer);
      listener.remove();
    };
  }, [actor, load]);
  if (kind === 'duel' && code)
    return <Redirect href={{ pathname: '/duel', params: { invite: code } }} />;
  if (!actor) return <FriendsGuest />;
  const reason = (value: string) =>
    t(`friends.error_${KNOWN.find((known) => known === value) ?? 'unavailable'}`);
  return (
    <FriendsLobby
      key={`${actor}:${code}`}
      actor={actor}
      view={view}
      invited={code}
      problem={
        error === null || error === atField ? null : (
          <ProblemCard
            text={reason(error)}
            action={{ label: t('friends.refresh'), disabled: state.loading, onPress: load }}
          />
        )
      }
      action={action}
      onAccept={async (token) => {
        await changeFriends({ action: 'accept', token });
        const next = useFriends.getState().error;
        setAtField(next);
        return next === null ? null : reason(next);
      }}
    />
  );
}

export default releaseRoute('friends', FriendsScreen);
