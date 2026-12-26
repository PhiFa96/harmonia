import { useEffect, useState } from 'react';
import type { TFunction } from 'i18next';
import { useTranslation } from 'react-i18next';
import { router } from 'expo-router';
import { catalogue } from '@harmonia/content/catalogue';
import { dueReviews } from '@harmonia/content';
import { AppText } from '@harmonia/ui/native';
import { useAuthState } from '@/auth';
import { useLearningState } from '@/state/learning';
import { useReviews } from '@/storage/use-reviews';
import { EntryCard } from './entry-card';

/** Refresh while mounted: a short learning step can become due without restarting. */
export function useDueReviews() {
  const state = useReviews();
  const learning = useLearningState();
  const owner = useAuthState((s) => s.session?.user.id ?? 'guest');
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => {
      setNow(Date.now());
    }, 30000);
    return () => {
      clearInterval(timer);
    };
  }, []);
  const ready = learning.phase === 'ready' && learning.scope === owner;
  const reached = ready
    ? learning.path
        .flatMap((u) => u.lessons)
        .filter((l) => l.status !== 'locked')
        .map((l) => l.id)
    : [];
  return {
    ...dueReviews(catalogue, state, now, reached),
    ready,
    memory: learning.memory,
    learned: Object.keys(state.skills).length + Object.keys(state.cards).length > 0,
  };
}
/** Was fällig ist, als Satz; eine Sorte ohne fällige Einträge bleibt weg. */
export function dueText(
  t: TFunction,
  due: { readonly skills: readonly unknown[]; readonly cards: readonly unknown[] },
): string {
  const skills = due.skills.length;
  const cards = due.cards.length;
  if (cards === 0) return t('review.onlySkills', { count: skills });
  if (skills === 0) return t('review.onlyCards', { count: cards });
  return t('review.due', { skills, cards });
}

export function ReviewEntry() {
  const { t } = useTranslation();
  const due = useDueReviews();
  const count = due.skills.length + due.cards.length;
  return (
    <EntryCard
      icon="refresh"
      title={t('review.title')}
      text={count ? dueText(t, due) : t(due.learned ? 'review.empty' : 'review.new')}
      action={t('review.open')}
      inviting={count > 0}
      disabled={!due.ready}
      onPress={() => {
        router.push('/review');
      }}
    >
      {count >= 10 ? <AppText>{t('review.backlog')}</AppText> : null}
    </EntryCard>
  );
}
