import { reviewCardKey, scheduleReview } from '@harmonia/content';
import type { LearningEvent } from '@harmonia/content';
import { catalogue } from '@harmonia/content/catalogue';
import { SPACE } from '@harmonia/ui';
import type { RibbonNote } from '@harmonia/ui/native';
import { AppText, Button, Card } from '@harmonia/ui/native';
import { randomUUID } from 'expo-crypto';
import { router, useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ScrollViewInstance } from 'react-native';
import { StyleSheet, View } from 'react-native';

import { useAuthState } from '@/auth';
import { DockBar, Docked } from '@/components/action-dock';
import { BannerStage, BannerTitle } from '@/components/banner-stage';
import { IconTile } from '@/components/entry-card';
import { LessonIntroduction } from '@/components/lesson-introduction';
import { Page } from '@/components/page';
import { areaIcon } from '@/components/path-filter';
import { useDueReviews } from '@/components/review-entry';
import { useWide } from '@/components/use-wide';
import { useContentText } from '@/content/use-content-text';
import { useLocale } from '@/i18n';
import { recordLearningEvent, useLearningState } from '@/state/learning';
import { deviceTimeZone, recordPractice } from '@/state/motivation';
import { useReviews } from '@/storage/use-reviews';

type CardEvent = Extract<LearningEvent, { kind: 'card-review' }>;

const RATINGS = [
  [1, 'review.again'],
  [2, 'review.hard'],
  [3, 'review.good'],
  [4, 'review.easy'],
] as const;
/** Der gespeicherte Rückblick endet auf dem Ton, der als Nächstes dran ist. */
const SAVED_NOTES: readonly Omit<RibbonNote, 'at'>[] = [
  { position: 3 },
  { position: 5 },
  { position: 4 },
  { position: 6, accent: true },
];

export default function CardReviewScreen() {
  const { id } = useLocalSearchParams();
  const owner = useAuthState((s) => s.session?.user.id ?? 'guest');
  const due = useDueReviews();
  const { t } = useTranslation();
  if (!due.ready)
    return (
      <Page title={t('review.title')}>
        <AppText tone="muted">{t('path.loading')}</AppText>
      </Page>
    );
  return (
    <CardPlayer
      key={`${owner}:${String(id)}`}
      id={typeof id === 'string' ? id : ''}
      owner={owner}
    />
  );
}

/** Wissenskarte: erst selbst erinnern, dann aufdecken und einschätzen, wie gut es ging. */
function CardPlayer({ id, owner }: { readonly id: string; readonly owner: string }) {
  const { t } = useTranslation();
  const text = useContentText();
  const locale = useLocale();
  const wide = useWide();
  const due = useDueReviews();
  const reviews = useReviews();
  const memory = useLearningState((s) => s.memory);
  const scroll = useRef<ScrollViewInstance>(null);
  const [card] = useState(() => due.cards.find((c) => c.id === id));
  const [revealed, setRevealed] = useState(false);
  const [event, setEvent] = useState<CardEvent | null>(null);
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const pending = useRef(false);
  const startedAt = useRef(Date.now());
  const snapshot = useRef(
    card ? reviews.cards[reviewCardKey(card.id, card.contentVersion)] : undefined,
  );
  const persist = async (next: CardEvent) => {
    if (pending.current || owner !== (useAuthState.getState().session?.user.id ?? 'guest')) return;
    pending.current = true;
    setStatus('saving');
    setEvent(next);
    try {
      await recordLearningEvent(next, memory, owner);
      if (owner !== (useAuthState.getState().session?.user.id ?? 'guest')) return;
      await recordPractice().catch(() => undefined);
      setStatus('saved');
      scroll.current?.scrollTo({ y: 0, animated: false });
    } catch {
      setStatus('error');
    } finally {
      pending.current = false;
    }
  };
  const rate = (rating: (typeof RATINGS)[number][0]) => {
    if (!card) return;
    void persist({
      kind: 'card-review',
      id: randomUUID(),
      cardId: card.id,
      contentVersion: card.contentVersion,
      rating,
      startedAt: startedAt.current,
      finishedAt: Math.max(startedAt.current, Date.now()),
      timeZone: deviceTimeZone(),
    });
  };
  const nextDue = event
    ? scheduleReview(snapshot.current, event.rating, event.finishedAt).due
    : null;
  const following = due.cards.find((c) => c.id !== id);
  const saved = card !== undefined && status === 'saved';
  const toReviews = () => {
    router.dismissTo('/review');
  };
  return (
    <Page ref={scroll} title={t('review.title')}>
      {!card ? (
        <Card>
          <AppText>{t('review.empty')}</AppText>
        </Card>
      ) : saved ? (
        <BannerStage
          notes={SAVED_NOTES}
          wide={false}
          action={
            following ? (
              <Button
                variant="hero"
                label={t('review.nextCard')}
                onPress={() => {
                  router.replace({ pathname: '/card-review', params: { id: following.id } });
                }}
              />
            ) : (
              <Button variant="hero" label={t('review.back')} onPress={toReviews} />
            )
          }
        >
          <BannerTitle live>{t('review.saved')}</BannerTitle>
          <AppText tone="onHeroMuted">{text(card.titleKey)}</AppText>
          {nextDue === null ? null : (
            <AppText tone="onHeroMuted">
              {t('review.scheduled', {
                date: new Intl.DateTimeFormat(locale, {
                  dateStyle: 'medium',
                  timeStyle: 'short',
                }).format(nextDue),
              })}
            </AppText>
          )}
        </BannerStage>
      ) : revealed ? (
        <>
          <LessonIntroduction
            hideProgress
            hideContinue
            lesson={{
              id: card.id,
              contentVersion: card.contentVersion,
              status: card.status,
              titleKey: card.titleKey,
              introduction: [card],
              exercises: [],
            }}
            onStart={() => undefined}
            onCardChange={() => undefined}
          />
          <AppText variant="footnote" tone="muted">
            {t('review.ratingHelp')}
          </AppText>
        </>
      ) : (
        <Card padding={SPACE.xl} style={styles.front}>
          <IconTile
            icon={areaIcon(
              catalogue.skills.find((skill) => skill.id === card.skillIds[0])?.areaId ?? '',
            )}
          />
          <AppText variant={wide ? 'display' : 'title1'} style={styles.center}>
            {text(card.titleKey)}
          </AppText>
          <AppText tone="muted" style={styles.center}>
            {t('review.recall')}
          </AppText>
        </Card>
      )}
      {card ? (
        <AppText variant="footnote" tone="muted">
          {t('review.noRewards')}
        </AppText>
      ) : null}
      {saved && !following ? null : (
        <Button
          variant="ghost"
          disabled={status === 'saving'}
          label={t('review.back')}
          onPress={toReviews}
        />
      )}
      {!card || saved ? null : (
        <Docked>
          <DockBar>
            {!revealed ? (
              <Button
                label={t('review.reveal')}
                onPress={() => {
                  setRevealed(true);
                }}
              />
            ) : (
              <>
                <AppText variant="title3">{t('review.rate')}</AppText>
                {status === 'idle' ? (
                  <View style={styles.ratings}>
                    {RATINGS.map(([rating, label]) => (
                      <Button
                        key={rating}
                        size="medium"
                        variant="secondary"
                        label={t(label)}
                        onPress={() => {
                          rate(rating);
                        }}
                        style={[styles.rating, wide ? styles.quarter : styles.half]}
                      />
                    ))}
                  </View>
                ) : null}
                {status === 'saving' ? (
                  <AppText tone="muted" aria-live="polite">
                    {t('review.saving')}
                  </AppText>
                ) : null}
                {status === 'error' && event ? (
                  <>
                    <AppText role="alert" tone="danger">
                      {t('review.error')}
                    </AppText>
                    <Button
                      label={t('review.retry')}
                      onPress={() => {
                        void persist(event);
                      }}
                    />
                  </>
                ) : null}
              </>
            )}
          </DockBar>
        </Docked>
      )}
    </Page>
  );
}

const styles = StyleSheet.create({
  front: { alignItems: 'center', gap: SPACE.m, paddingVertical: SPACE.xxxl },
  center: { textAlign: 'center' },
  ratings: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACE.s },
  // Zwei Wörter brauchen auf schmalen Handys fast die ganze Taste.
  rating: { paddingHorizontal: SPACE.xs },
  half: { flexBasis: '45%', flexGrow: 1 },
  quarter: { flex: 1 },
});
